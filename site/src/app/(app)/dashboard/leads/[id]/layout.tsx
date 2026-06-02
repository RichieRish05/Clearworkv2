import { notFound } from "next/navigation";

import { getLead } from "@/lib/leads/get-lead";

import { LeadHeader } from "./lead-header";

export default async function LeadDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) notFound();

  return (
    <div className="font-rounded flex min-h-full flex-col gap-8 p-6 lg:p-12">
      <LeadHeader lead={lead} />
      {children}
    </div>
  );
}
