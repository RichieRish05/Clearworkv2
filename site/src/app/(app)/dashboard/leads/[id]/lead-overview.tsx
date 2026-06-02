import { Mail } from "lucide-react";

import { type LeadDetail } from "@/lib/leads/get-lead";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function formatTotal(cents: number | null, currency: string): string {
  if (cents === null) return "Not set";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function ageInDays(createdAt: Date): number {
  const diff = Date.now() - createdAt.getTime();
  return Math.max(0, Math.floor(diff / 86_400_000));
}

function formatAge(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "1 day";
  return `${days} days`;
}

export function LeadOverview({ lead }: { lead: LeadDetail }) {
  const additionalClients = lead.clients
    .map((entry) => entry.client)
    .filter((client) => client.id !== lead.primaryClient.id);

  return (
    <div className="flex flex-col gap-10">
      <section className="grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-4">
        <Fact label="Total" value={formatTotal(lead.totalCents, lead.currency)} />
        <Fact label="Created" value={DATE_FORMATTER.format(lead.createdAt)} />
        <Fact label="Last updated" value={DATE_FORMATTER.format(lead.updatedAt)} />
        <Fact label="Age" value={formatAge(ageInDays(lead.createdAt))} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-leads-text-muted text-[11px] font-semibold tracking-[0.12em] uppercase">
          Primary client
        </h2>
        <ClientCard client={lead.primaryClient} />
      </section>

      {additionalClients.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-leads-text-muted text-[11px] font-semibold tracking-[0.12em] uppercase">
            Additional clients
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {additionalClients.map((client) => (
              <ClientCard key={client.id} client={client} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-leads-text-muted text-[11px] font-semibold tracking-[0.12em] uppercase">
        {label}
      </span>
      <span className="text-leads-text-strong text-[17px] font-medium tracking-tight tabular-nums">
        {value}
      </span>
    </div>
  );
}

function ClientCard({
  client,
}: {
  client: { id: string; name: string; email: string };
}) {
  return (
    <div className="border-leads-divider flex items-center justify-between gap-4 rounded-2xl border bg-white px-5 py-4">
      <div className="flex min-w-0 flex-col">
        <span className="text-leads-text-strong truncate text-[16px] font-semibold tracking-tight">
          {client.name}
        </span>
        <a
          href={`mailto:${client.email}`}
          className="text-leads-text-muted hover:text-leads-accent inline-flex items-center gap-1.5 truncate text-sm transition-colors"
        >
          <Mail className="size-3.5" strokeWidth={2.25} />
          {client.email}
        </a>
      </div>
    </div>
  );
}
