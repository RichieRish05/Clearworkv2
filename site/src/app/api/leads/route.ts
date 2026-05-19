import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { db } from "@/server/db";

// Lead name + ids of clients that must already exist
const bodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  clientIds: z.array(z.string().uuid()).min(1).max(20),
});

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const rows = await db.lead.findMany({
      where: { userId: user.id, archivedAt: null },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        status: true,
        totalCents: true,
        currency: true,
        createdAt: true,
        clients: {
          select: {
            client: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    const leads = rows.map((row) => ({
      id: row.id,
      name: row.name,
      status: row.status,
      totalCents: row.totalCents,
      currency: row.currency,
      createdAt: row.createdAt,
      clients: row.clients.map(({ client }) => client),
    }));

    return NextResponse.json({ leads });
  } catch (err) {
    console.error("GET /api/leads failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // Enforce Auth.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // Parse JSON to validate format of request
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  // safeParse returns the field-level Zod issues instead of throwing, so the
  // client can highlight which field broke.
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const input = parsed.data;

  // Dedup client ids as a sanity check
  const uniqueIds = Array.from(new Set(input.clientIds));

  // Ownership check: every id must exist AND belong to this user.
  const ownedCount = await db.client.count({
    where: { id: { in: uniqueIds }, userId: user.id },
  });
  if (ownedCount !== uniqueIds.length) {
    return NextResponse.json({ error: "client_not_found" }, { status: 404 });
  }

  try {
    const created = await db.lead.create({
      data: {
        userId: user.id,
        name: input.name,
        clients: { create: uniqueIds.map((clientId) => ({ clientId })) },
      },
      select: {
        id: true,
        name: true,
        status: true,
        totalCents: true,
        currency: true,
        createdAt: true,
        // Nested select gives us `{ client: {...} }[]` — we flatten it
        // below so the API consumer never sees the join structure.
        clients: {
          select: {
            client: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    const lead = {
      id: created.id,
      name: created.name,
      status: created.status,
      totalCents: created.totalCents,
      currency: created.currency,
      createdAt: created.createdAt,
      clients: created.clients.map(({ client }) => client),
    };

    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    console.error("POST /api/leads failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
