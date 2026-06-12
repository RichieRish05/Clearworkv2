import { cache } from "react";

import { getCurrentUser } from "@/lib/supabase/server";
import { db } from "@/server/db";

export const getLead = cache(async (id: string) => {
  const user = await getCurrentUser();
  if (!user) return null;
  const lead = await db.lead.findFirst({
    where: { id, userId: user.id },
    select: {
      id: true,
      name: true,
      status: true,
      totalCents: true,
      currency: true,
      createdAt: true,
      updatedAt: true,
      archivedAt: true,
      primaryClient: { select: { id: true, name: true, email: true } },
      clients: {
        select: {
          client: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });
  return lead;
});

export type LeadDetail = NonNullable<Awaited<ReturnType<typeof getLead>>>;
