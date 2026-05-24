import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { db } from "@/server/db";

// email required so leads always have a contact channel; max 254 per RFC 5321.
const postSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().min(1).max(254).email(),
});

// GET /api/clients — list the caller's clients.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Gate before any db read
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    // Scope to owner from session
    const clients = await db.client.findMany({
      where: { userId: user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true },
    });
    return NextResponse.json({ clients });
  } catch (err) {
    console.error("GET /api/clients failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

// POST /api/clients — upsert one client by name for the caller.
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // Parse JSON separately from schema validation so malformed bodies get a
  // distinct error code (invalid req body) from valid-JSON / wrong-shape.
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid req body" }, { status: 400 });
  }

  // safeParse (not parse) so we can return field-level issues to the form.
  const parsed = postSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }
  try {
    // Upsert on (userId, name) — the composite unique index makes retries
    // safe and lets AddLeadDialog blindly POST every selected client.
    // On match, refresh email so the latest value wins; userId stays pinned
    // to the session so a body-supplied userId could never reassign rows.
    const client = await db.client.upsert({
      where: { userId_name: { userId: user.id, name: parsed.data.name } },
      update: { email: parsed.data.email },
      create: {
        userId: user.id,
        name: parsed.data.name,
        email: parsed.data.email,
      },
      select: { id: true, name: true, email: true },
    });
    return NextResponse.json({ client });
  } catch (err) {
    console.error("POST /api/clients failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
