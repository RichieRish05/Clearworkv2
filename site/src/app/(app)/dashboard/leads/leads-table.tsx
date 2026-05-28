"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { type Lead, type LeadStatus } from "@/lib/leads/types";

import { LeadRowActions } from "./lead-row-actions";
import { StatusPicker } from "./status-picker";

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
  if (days === 1) return "1 day";
  return `${days} days`;
}

const HEAD_CLS =
  "h-11 text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400";

type Props = {
  leads: Lead[];
  loading: boolean;
  error: unknown;
  totalLeads: number;
  onAddLead: () => void;
  onEdit: (lead: Lead) => void;
  onArchive: (id: string) => void;
  onStatusChange: (id: string, status: LeadStatus) => void;
};

export function LeadsTable({
  leads,
  loading,
  error,
  totalLeads,
  onAddLead,
  onEdit,
  onArchive,
  onStatusChange,
}: Props) {
  const showEmptyCard =
    !loading && !error && leads.length === 0 && totalLeads === 0;

  if (showEmptyCard) {
    return (
      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-neutral-200/80">
        <EmptyState onAddLead={onAddLead} />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white ring-1 ring-neutral-200/80">
      <Table>
        <TableHeader>
          <TableRow className="border-neutral-200 hover:bg-transparent">
            <TableHead className={cn(HEAD_CLS, "pl-5")}>Name</TableHead>
            <TableHead className={HEAD_CLS}>Date</TableHead>
            <TableHead className={HEAD_CLS}>Age</TableHead>
            <TableHead className={HEAD_CLS}>Primary Client</TableHead>
            <TableHead className={HEAD_CLS}>Status</TableHead>
            <TableHead className={cn(HEAD_CLS, "w-[1%] pr-3")}>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading && <SkeletonRows />}
          {!loading && Boolean(error) && (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={6}
                className="px-5 py-12 text-center text-sm text-destructive"
              >
                Couldn&apos;t load leads. Try refreshing.
              </TableCell>
            </TableRow>
          )}
          {!loading && !error && leads.length === 0 && totalLeads > 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={6} className="px-5 py-12 text-center">
                <div className="text-sm font-medium text-neutral-700">
                  No leads here
                </div>
                <p className="mt-1 text-sm text-neutral-500">
                  Try a different filter.
                </p>
              </TableCell>
            </TableRow>
          )}
          {!loading &&
            !error &&
            leads.map((lead) => (
              <Row
                key={lead.id}
                lead={lead}
                onEdit={onEdit}
                onArchive={onArchive}
                onStatusChange={onStatusChange}
              />
            ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Row({
  lead,
  onEdit,
  onArchive,
  onStatusChange,
}: {
  lead: Lead;
  onEdit: (lead: Lead) => void;
  onArchive: (id: string) => void;
  onStatusChange: (id: string, status: LeadStatus) => void;
}) {
  const days = ageInDays(lead.createdAt);
  return (
    <TableRow className="border-neutral-100 transition-colors hover:bg-neutral-50/60">
      <TableCell className="py-4 pl-5 align-middle">
        <div className="font-display text-[15px] leading-tight font-medium tracking-tight text-neutral-900">
          {lead.name}
        </div>
      </TableCell>
      <TableCell className="py-4 align-middle text-sm tabular-nums text-neutral-700">
        {DATE_FORMATTER.format(new Date(lead.createdAt))}
      </TableCell>
      <TableCell className="py-4 align-middle">
        <div className="flex items-center gap-2 text-sm">
          <span className="tabular-nums text-neutral-700">
            {formatAge(days)}
          </span>
          <UrgencyDot days={days} />
        </div>
      </TableCell>
      <TableCell className="py-4 align-middle">
        <div className="text-sm text-neutral-900">{lead.primaryClient.name}</div>
        <div className="text-xs text-neutral-500">
          {lead.primaryClient.email}
        </div>
      </TableCell>
      <TableCell className="py-4 align-middle">
        <StatusPicker
          status={lead.status}
          onChange={(next) => onStatusChange(lead.id, next)}
        />
      </TableCell>
      <TableCell className="w-[1%] py-4 pr-3 text-right align-middle">
        <LeadRowActions
          lead={lead}
          onEdit={() => onEdit(lead)}
          onArchive={() => onArchive(lead.id)}
        />
      </TableCell>
    </TableRow>
  );
}

function UrgencyDot({ days }: { days: number }) {
  if (days >= 30) {
    return (
      <span
        aria-label="Lead is stale, more than a month old"
        className="size-1.5 rounded-full bg-red-500"
      />
    );
  }
  if (days >= 14) {
    return (
      <span
        aria-label="Lead is aging, more than two weeks old"
        className="size-1.5 rounded-full bg-amber-500"
      />
    );
  }
  return null;
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i) => (
        <TableRow
          key={i}
          className="border-neutral-100 hover:bg-transparent"
        >
          <TableCell className="py-4 pl-5">
            <Skeleton className="h-4 w-44" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-4 w-16" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-2 h-3 w-32" />
          </TableCell>
          <TableCell className="py-4">
            <Skeleton className="h-4 w-28" />
          </TableCell>
          <TableCell className="w-[1%] py-4 pr-3">
            <Skeleton className="ml-auto size-7 rounded-md" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

function EmptyState({ onAddLead }: { onAddLead: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-20 text-center">
      <div className="font-display text-2xl text-neutral-800">
        Your studio is quiet.
      </div>
      <p className="max-w-sm text-sm leading-relaxed text-neutral-500">
        Leads are people interested in hiring you. Add the first one to start
        tracking the conversation.
      </p>
      <Button
        onClick={onAddLead}
        className="mt-2 h-9 gap-1.5 rounded-full bg-teal-600 px-4 text-sm font-medium text-white hover:bg-teal-700"
      >
        <Plus className="size-4" />
        Add your first lead
      </Button>
    </div>
  );
}
