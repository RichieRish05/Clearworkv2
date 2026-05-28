import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { LeadStatus } from "@generated/prisma/client";
import { getCurrentUser } from "@/lib/supabase/server";
import { db } from "@/server/db";

const bodySchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    status: z.nativeEnum(LeadStatus).optional(),
    archivedAt: z.string().datetime().nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "at least one field is required",
  });

export async function PATCH(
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

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const patch = parsed.data;
  const data: {
    name?: string;
    status?: LeadStatus;
    archivedAt?: Date | null;
  } = {};
  if (patch.name !== undefined) data.name = patch.name;
  if (patch.status !== undefined) data.status = patch.status;
  if (patch.archivedAt !== undefined) {
    data.archivedAt =
      patch.archivedAt === null ? null : new Date(patch.archivedAt);
  }

  try {
    const result = await db.lead.updateMany({
      where: { id, userId: user.id },
      data,
    });

    if (result.count === 0) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const lead = await db.lead.findUnique({
      where: { id },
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

    return NextResponse.json({ lead });
  } catch (err) {
    console.error("PATCH /api/leads/[id] failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
