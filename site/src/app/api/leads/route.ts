import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/supabase/server";
import { db } from "@/server/db";

const getQuerySchema = z.object({
  sort: z.enum(["asc", "desc"]).catch("desc"),
});

// TO : DO Make this API paginated for large requests
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { sort } = getQuerySchema.parse(
    Object.fromEntries(new URL(req.url).searchParams),
  );

  try {
    const rows = await db.lead.findMany({
      where: { userId: user.id, archivedAt: null },
      orderBy: { createdAt: sort },
      select: {
        id: true,
        name: true,
        status: true,
        totalCents: true,
        currency: true,
        createdAt: true,
        primaryClient: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ leads: rows });
  } catch (err) {
    console.error("GET /api/leads failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

const bodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  clientName: z.string().trim().min(1).max(120),
  clientEmail: z.string().trim().min(1).max(254).email(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const input = parsed.data;

  try {
    // Upsert the primary client and create the lead in one transaction so a
    // failed lead create can't leave a half-touched client behind. The primary
    // is also added to lead_clients so a future "manage clients" view sees a
    // uniform set across primary + additional.
    const created = await db.$transaction(async (tx) => {
      const client = await tx.client.upsert({
        where: { userId_name: { userId: user.id, name: input.clientName } },
        update: { email: input.clientEmail },
        create: {
          userId: user.id,
          name: input.clientName,
          email: input.clientEmail,
        },
        select: { id: true },
      });

      return tx.lead.create({
        data: {
          userId: user.id,
          name: input.name,
          primaryClientId: client.id,
          clients: { create: [{ clientId: client.id }] },
        },
        select: {
          id: true,
          name: true,
          status: true,
          totalCents: true,
          currency: true,
          createdAt: true,
          primaryClient: { select: { id: true, name: true, email: true } },
        },
      });
    });

    return NextResponse.json({ lead: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/leads failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
