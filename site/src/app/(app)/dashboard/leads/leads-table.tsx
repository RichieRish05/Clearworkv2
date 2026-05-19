"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useLeads } from "@/lib/leads/use-leads";
import { type Lead } from "@/lib/leads/types";

import { StatusPill } from "./status-pill";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function ageInDays(createdAt: string): number {
  const diff = Date.now() - new Date(createdAt).getTime();
  return Math.max(0, Math.floor(diff / 86_400_000));
}

function formatAge(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "1 day old";
  return `${days} days old`;
}

type Props = {
  onAddLead: () => void;
};

export function LeadsTable({ onAddLead }: Props) {
  const { leads, isLoading, error } = useLeads();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected((prev) =>
      prev.size === leads.length
        ? new Set()
        : new Set(leads.map((l) => l.id)),
    );
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-neutral-200/70">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-neutral-200 text-left text-[11px] font-medium tracking-[0.08em] text-neutral-500 uppercase">
            <th className="w-10 py-3 pl-4">
              <input
                type="checkbox"
                aria-label="Select all leads"
                checked={leads.length > 0 && selected.size === leads.length}
                onChange={toggleAll}
                className="size-3.5 rounded border-neutral-300 accent-neutral-900"
              />
            </th>
            <th className="py-3">Name</th>
            <th className="py-3">Date</th>
            <th className="py-3">Age</th>
            <th className="py-3 pr-4">Status</th>
          </tr>
        </thead>
        <tbody>
          {isLoading && <SkeletonRows />}
          {!isLoading && error && (
            <tr>
              <td colSpan={5} className="px-4 py-10 text-center text-sm text-destructive">
                Couldn&apos;t load leads. Try refreshing.
              </td>
            </tr>
          )}
          {!isLoading && !error && leads.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-12">
                <EmptyState onAddLead={onAddLead} />
              </td>
            </tr>
          )}
          {!isLoading &&
            !error &&
            leads.map((lead) => (
              <Row
                key={lead.id}
                lead={lead}
                selected={selected.has(lead.id)}
                onToggle={() => toggle(lead.id)}
              />
            ))}
        </tbody>
      </table>
    </div>
  );
}

function Row({
  lead,
  selected,
  onToggle,
}: {
  lead: Lead;
  selected: boolean;
  onToggle: () => void;
}) {
  const days = ageInDays(lead.createdAt);
  return (
    <tr
      className={cn(
        "border-b border-neutral-100 last:border-b-0 transition-colors",
        selected ? "bg-neutral-50" : "hover:bg-neutral-50/60",
      )}
    >
      <td className="w-10 py-3 pl-4">
        <input
          type="checkbox"
          aria-label={`Select ${lead.name}`}
          checked={selected}
          onChange={onToggle}
          className="size-3.5 rounded border-neutral-300 accent-neutral-900"
        />
      </td>
      <td className="py-3">
        <div className="font-medium text-neutral-900">{lead.name}</div>
        {lead.clients.length > 0 && (
          <div className="mt-0.5 truncate text-xs text-neutral-500">
            {lead.clients.map((c) => c.name).join(", ")}
          </div>
        )}
      </td>
      <td className="py-3 text-neutral-700">
        {DATE_FORMATTER.format(new Date(lead.createdAt))}
      </td>
      <td className="py-3 text-neutral-700">
        <div className="flex items-center gap-1.5">
          {days >= 30 && (
            <span
              aria-hidden
              className="size-1.5 rounded-full bg-red-500"
            />
          )}
          <span>{formatAge(days)}</span>
        </div>
      </td>
      <td className="py-3 pr-4">
        <StatusPill status={lead.status} />
      </td>
    </tr>
  );
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <tr key={i} className="border-b border-neutral-100 last:border-b-0">
          <td className="w-10 py-3 pl-4">
            <Skeleton className="size-3.5" />
          </td>
          <td className="py-3">
            <Skeleton className="h-4 w-40" />
          </td>
          <td className="py-3">
            <Skeleton className="h-4 w-24" />
          </td>
          <td className="py-3">
            <Skeleton className="h-4 w-20" />
          </td>
          <td className="py-3 pr-4">
            <Skeleton className="h-5 w-24 rounded-full" />
          </td>
        </tr>
      ))}
    </>
  );
}

function EmptyState({ onAddLead }: { onAddLead: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <div className="text-sm font-medium text-neutral-900">No leads yet</div>
      <p className="max-w-sm text-sm text-neutral-500">
        Leads are people interested in hiring you. Add one to start tracking
        the conversation.
      </p>
      <Button onClick={onAddLead} className="mt-1">
        Add new lead
      </Button>
    </div>
  );
}
