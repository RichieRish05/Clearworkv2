import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { STATUS_META } from "@/lib/leads/status";
import { type LeadDetail } from "@/lib/leads/get-lead";

export function LeadHeader({ lead }: { lead: LeadDetail }) {
  const status = STATUS_META[lead.status];

  return (
    <header className="flex flex-col gap-4">
      <Link
        href="/dashboard/leads"
        className="text-leads-text-muted hover:text-leads-accent inline-flex w-fit items-center gap-1 text-sm font-semibold transition-colors"
      >
        <ChevronLeft className="size-4" strokeWidth={2.25} />
        Back to leads
      </Link>

      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-leads-text-strong text-4xl font-extrabold tracking-tight lg:text-5xl">
          {lead.name}
        </h1>
        <span
          className="inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold tracking-tight"
          style={{ backgroundColor: status.bg, color: status.fg }}
        >
          {status.label}
        </span>
      </div>
    </header>
  );
}
