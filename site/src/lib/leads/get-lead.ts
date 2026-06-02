import { cache } from "react";

import { getCurrentUser } from "@/lib/supabase/server";
import { db } from "@/server/db";

// Fetches a lead by id, scoped to the current user. Wrapped in React.cache()
// so the layout + sibling pages under /dashboard/leads/[id] share one DB call
// per request. Returns null if unauthenticated or the lead isn't theirs.
export const getLead = cache(async (id: string) => {
  const user = await getCurrentUser();
  if (!user) return null;
  return db.lead.findFirst({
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
});

export type LeadDetail = NonNullable<Awaited<ReturnType<typeof getLead>>>;
