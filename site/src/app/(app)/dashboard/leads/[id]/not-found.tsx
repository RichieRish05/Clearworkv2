import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default function LeadNotFound() {
  return (
    <div className="font-rounded flex min-h-full flex-col items-center justify-center gap-4 p-12 text-center">
      <h1 className="text-leads-text-strong text-3xl font-extrabold tracking-tight">
        Lead not found
      </h1>
      <p className="text-leads-text-muted max-w-md text-sm">
        This lead doesn&apos;t exist or you don&apos;t have access to it.
      </p>
      <Link
        href="/dashboard/leads"
        className="text-leads-accent hover:text-leads-accent-hover inline-flex items-center gap-1 text-sm font-semibold transition-colors"
      >
        <ChevronLeft className="size-4" strokeWidth={2.25} />
        Back to leads
      </Link>
    </div>
  );
}
