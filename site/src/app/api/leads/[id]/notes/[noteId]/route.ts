import { type NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/supabase/server";
import { db } from "@/server/db";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; noteId: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id, noteId } = await params;

  try {
    const owned = await db.lead.count({ where: { id, userId: user.id } });
    if (owned === 0) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const result = await db.notes.deleteMany({
      where: { id: noteId, lead_id: id },
    });

    if (result.count === 0) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("DELETE /api/leads/[id]/notes/[noteId] failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
