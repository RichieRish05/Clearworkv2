import { notFound } from "next/navigation";

import { getLead } from "@/lib/leads/get-lead";

export default async function LeadInvoicesPage({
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
        Invoices are coming soon
      </h2>
      <p className="text-leads-text-muted max-w-md text-sm">
        Invoices for this lead will live here. Generate, send, and track payment
        status without leaving Clearwork.
      </p>
    </div>
  );
}
