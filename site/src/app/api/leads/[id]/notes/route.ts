import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/supabase/server";
import { db } from "@/server/db";

type NoteRow = { id: string; body: string; created_at: Date };

function serializeNote(row: NoteRow) {
  return {
    id: row.id,
    body: row.body,
    createdAt: row.created_at.toISOString(),
  };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const rows = await db.notes.findMany({
      where: { lead_id: id, leads: { userId: user.id } },
      orderBy: { created_at: "desc" },
      select: { id: true, body: true, created_at: true },
    });

    return NextResponse.json({ notes: rows.map(serializeNote) });
  } catch (err) {
    console.error("GET /api/leads/[id]/notes failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

const postBodySchema = z.object({
  body: z.string().trim().min(1).max(5000),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = postBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const owned = await db.lead.count({ where: { id, userId: user.id } });
    if (owned === 0) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    const noteCount = await db.notes.count({ where: { lead_id: id } });
    if (noteCount >= 20) {
      return NextResponse.json(
        { error: "note_limit_reached" },
        { status: 409 },
      );
    }

    const created = await db.notes.create({
      data: {
        lead_id: id,
        user_id: user.id,
        body: parsed.data.body,
      },
      select: { id: true, body: true, created_at: true },
    });

    return NextResponse.json({ note: serializeNote(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/leads/[id]/notes failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
