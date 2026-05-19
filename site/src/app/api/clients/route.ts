import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { db } from "@/server/db";

const postSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z
    .string()
    .trim()
    .max(254)
    .email()
    .optional()
    .or(z.literal("")),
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

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = postSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const email =
    parsed.data.email && parsed.data.email.length > 0
      ? parsed.data.email
      : null;

  try {
    // Idempotent: hitting POST with the same name returns the existing row
    // instead of erroring on the (userId, name) unique index.
    const client = await db.client.upsert({
      where: { userId_name: { userId: user.id, name: parsed.data.name } },
      update: email ? { email } : {},
      create: { userId: user.id, name: parsed.data.name, email },
      select: { id: true, name: true, email: true },
    });
    return NextResponse.json({ client });
  } catch (err) {
    console.error("POST /api/clients failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
