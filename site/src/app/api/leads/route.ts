import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { db } from "@/server/db";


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
        primaryClient: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ leads: rows });
  } catch (err) {
    console.error("GET /api/leads failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

// Lead name + the primary client (required) and any additional clients that
// should also be attached via the lead_clients join.
const bodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  primaryClientId: z.string().uuid(),
  additionalClientIds: z.array(z.string().uuid()).max(19).default([]),
});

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

  // Primary + additional ids, deduped. Primary is always in the join table too
  // so the future "manage clients" view can render the full set uniformly.
  const allIds = Array.from(
    new Set([input.primaryClientId, ...input.additionalClientIds]),
  );

  // Ownership check: every id must exist AND belong to this user.
  const ownedCount = await db.client.count({
    where: { id: { in: allIds }, userId: user.id },
  });
  if (ownedCount !== allIds.length) {
    return NextResponse.json({ error: "client_not_found" }, { status: 404 });
  }

  try {
    const created = await db.lead.create({
      data: {
        userId: user.id,
        name: input.name,
        primaryClientId: input.primaryClientId,
        clients: { create: allIds.map((clientId) => ({ clientId })) },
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

    return NextResponse.json({ lead: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/leads failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
