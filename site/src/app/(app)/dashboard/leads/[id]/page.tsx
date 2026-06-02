import { notFound } from "next/navigation";

import { getLead } from "@/lib/leads/get-lead";

import { LeadOverview } from "./lead-overview";

export default async function LeadOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) notFound();

  return <LeadOverview lead={lead} />;
}
