import { notFound } from "next/navigation";

import { getLead } from "@/lib/leads/get-lead";

export default async function LeadCommunicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) notFound();

  return (
    <div className="border-leads-divider flex flex-col items-center gap-2 rounded-2xl border border-dashed bg-white px-6 py-16 text-center">
      <h2 className="text-leads-text-strong text-lg font-semibold tracking-tight">
        Communication is coming soon
      </h2>
      <p className="text-leads-text-muted max-w-md text-sm">
        Messages between you and the client will thread here. Replies via email
        will land in this view.
      </p>
    </div>
  );
}
