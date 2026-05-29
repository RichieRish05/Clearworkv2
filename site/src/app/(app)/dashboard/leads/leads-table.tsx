"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  Check,
  ChevronDown,
  Clock,
  Mail,
  MoreVertical,
  Pencil,
  Plus,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { type Lead, type LeadStatus } from "@/lib/leads/types";

type ChipMeta = {
  label: string;
  bg: string;
  fg: string;
};

const STATUS_META: Record<LeadStatus, ChipMeta> = {
  new: {
    label: "New",
    bg: "#D6EEF2",
    fg: "#2A7B8C",
  },
  in_communication: {
    label: "In Communication",
    bg: "#BFE6EE",
    fg: "#1F6E81",
  },
  awaiting_reply: {
    label: "Awaiting Reply",
    bg: "#EFD3C9",
    fg: "#FFFFFF",
  },
  pending_payment: {
    label: "Pending Payment",
    bg: "#F5DDB7",
    fg: "#7A5418",
  },
  booking: {
    label: "Booking",
    bg: "#4FC4A1",
    fg: "#FFFFFF",
  },
  on_hold: {
    label: "On Hold",
    bg: "#E6DED2",
    fg: "#6B5B45",
  },
  closed: {
    label: "Closed",
    bg: "#E4E8EC",
    fg: "#6B7785",
  },
};

const STATUS_ORDER: readonly LeadStatus[] = [
  "new",
  "in_communication",
  "awaiting_reply",
  "pending_payment",
  "booking",
  "on_hold",
  "closed",
] as const;

// Type is a visual-only column until the Lead schema gains a `type` field.
// Every row renders the "Uncategorized" chip; expand TYPE_META and pass the
// real value once data exists.
const TYPE_PLACEHOLDER: ChipMeta = {
  label: "Uncategorized",
  bg: "#D6EEF2",
  fg: "#36B5D1",
};

const STALE_DAYS = 30;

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

type SortDir = "asc" | "desc";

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
  const [ageSort, setAgeSort] = useState<SortDir>("desc");
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const sortedLeads = useMemo(() => {
    const copy = [...leads];
    copy.sort((a, b) => {
      const aTime = new Date(a.createdAt).getTime();
      const bTime = new Date(b.createdAt).getTime();
      return ageSort === "desc" ? aTime - bTime : bTime - aTime;
    });
    return copy;
  }, [leads, ageSort]);

  const allSelected =
    sortedLeads.length > 0 &&
    sortedLeads.every((lead) => selected.has(lead.id));

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(sortedLeads.map((l) => l.id)));
  }

  const showEmptyCard =
    !loading && !error && leads.length === 0 && totalLeads === 0;

  if (showEmptyCard) {
    return (
      <div className="bg-leads-card rounded-2xl ring-1 ring-leads-divider shadow-[0_1px_0_rgba(20,40,60,0.02)]">
        <EmptyState onAddLead={onAddLead} />
      </div>
    );
  }

  return (
    <div className="bg-leads-card overflow-hidden rounded-2xl ring-1 ring-leads-divider shadow-[0_1px_0_rgba(20,40,60,0.02)]">
      <table className="w-full border-collapse text-left">
        <colgroup>
          <col className="w-16" />
          <col />
          <col className="w-40" />
          <col className="w-35" />
          <col className="w-50" />
          <col className="w-55" />
          <col className="w-16" />
        </colgroup>
        <thead>
          <tr className="border-b border-leads-divider">
            <th scope="col" className="py-5 pl-6">
              <CircleCheckbox
                checked={allSelected}
                onChange={toggleAll}
                label="Select all leads"
              />
            </th>
            <ColumnHeader>Name</ColumnHeader>
            <ColumnHeader align="right">Date</ColumnHeader>
            <ColumnHeader align="center">
              <SortHeader
                direction={ageSort}
                onToggle={() =>
                  setAgeSort((d) => (d === "asc" ? "desc" : "asc"))
                }
              >
                Age
              </SortHeader>
            </ColumnHeader>
            <ColumnHeader align="center">Type</ColumnHeader>
            <ColumnHeader align="center">Status</ColumnHeader>
            <th scope="col" className="py-5 pr-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {loading && <SkeletonRows />}
          {!loading && Boolean(error) && (
            <tr>
              <td
                colSpan={7}
                className="text-leads-text-body px-6 py-16 text-center text-sm"
              >
                Couldn&apos;t load leads. Try refreshing.
              </td>
            </tr>
          )}
          {!loading && !error && leads.length === 0 && totalLeads > 0 && (
            <tr>
              <td colSpan={7} className="px-6 py-16 text-center">
                <div className="text-leads-text-strong text-sm font-semibold">
                  No leads here
                </div>
                <p className="text-leads-text-muted mt-1 text-sm">
                  Try a different filter.
                </p>
              </td>
            </tr>
          )}
          {!loading &&
            !error &&
            sortedLeads.map((lead, idx) => (
              <LeadRow
                key={lead.id}
                lead={lead}
                isLast={idx === sortedLeads.length - 1}
                checked={selected.has(lead.id)}
                onCheckedChange={() => toggleOne(lead.id)}
                onEdit={onEdit}
                onArchive={onArchive}
                onStatusChange={onStatusChange}
              />
            ))}
        </tbody>
      </table>
    </div>
  );
}

function ColumnHeader({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "center" | "right";
}) {
  return (
    <th
      scope="col"
      className={cn(
        "text-leads-text-muted py-5 text-[11px] font-semibold tracking-[0.18em] uppercase",
        align === "center" && "text-center",
        align === "right" && "text-right pr-6",
      )}
    >
      {children}
    </th>
  );
}

function SortHeader({
  direction,
  onToggle,
  children,
}: {
  direction: SortDir;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex items-center gap-1.5 transition-colors hover:text-leads-accent focus-visible:text-leads-accent focus:outline-none"
    >
      {children}
      <ChevronDown
        className={cn(
          "size-3.5 text-leads-accent transition-transform",
          direction === "asc" && "-rotate-180",
        )}
        strokeWidth={2.5}
      />
    </button>
  );
}

function LeadRow({
  lead,
  isLast,
  checked,
  onCheckedChange,
  onEdit,
  onArchive,
  onStatusChange,
}: {
  lead: Lead;
  isLast: boolean;
  checked: boolean;
  onCheckedChange: () => void;
  onEdit: (lead: Lead) => void;
  onArchive: (id: string) => void;
  onStatusChange: (id: string, status: LeadStatus) => void;
}) {
  const days = ageInDays(lead.createdAt);
  const status = STATUS_META[lead.status];
  const isStale = days >= STALE_DAYS;

  return (
    <tr
      className={cn(
        "group transition-colors",
        !isLast && "border-b border-leads-divider",
      )}
    >
      <td className="py-7 pl-6 align-middle">
        <CircleCheckbox
          checked={checked}
          onChange={onCheckedChange}
          label={`Select ${lead.name}`}
        />
      </td>
      <td className="py-7 align-middle">
        <button
          type="button"
          onClick={() => onEdit(lead)}
          className="text-leads-accent hover:text-leads-accent-hover text-[17px] font-medium tracking-tight transition-colors"
        >
          {lead.name}
        </button>
      </td>
      <td className="text-leads-text-body py-7 pr-2 text-right align-middle text-[15px] tabular-nums">
        {DATE_FORMATTER.format(new Date(lead.createdAt))}
      </td>
      <td className="text-leads-text-body py-7 text-center align-middle text-[15px]">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          {isStale && (
            <Clock
              aria-label={`Stale, ${days} days old`}
              className="text-leads-stale size-3.5"
              strokeWidth={2.25}
            />
          )}
          {formatAge(days)}
        </span>
      </td>
      <ChipCell meta={TYPE_PLACEHOLDER} />
      <ChipCell
        meta={status}
        interactive
        trigger={
          <DropdownMenu>
            <DropdownMenuTrigger
              className="flex h-full w-full cursor-pointer items-center justify-center gap-2 px-4 py-7 transition-opacity focus:outline-none focus-visible:opacity-90 data-[state=open]:opacity-90"
              style={{ color: status.fg }}
            >
              <span className="text-[15px] font-medium tracking-tight">
                {status.label}
              </span>
              <ChevronDown
                className="size-3.5 opacity-70"
                strokeWidth={2.5}
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="center"
              className="min-w-56 rounded-xl border-leads-divider p-1.5 shadow-lg"
            >
              {STATUS_ORDER.map((value) => {
                const meta = STATUS_META[value];
                const selected = value === lead.status;
                return (
                  <DropdownMenuItem
                    key={value}
                    onSelect={() => {
                      if (!selected) onStatusChange(lead.id, value);
                    }}
                    className="rounded-lg px-2.5 py-2"
                  >
                    <span
                      className="inline-flex h-6 items-center gap-2 rounded-md px-2 text-xs font-semibold"
                      style={{ backgroundColor: meta.bg, color: meta.fg }}
                    >
                      {meta.label}
                    </span>
                    <span className="ml-auto">
                      {selected && (
                        <Check
                          className="text-leads-accent size-4"
                          strokeWidth={2.5}
                        />
                      )}
                    </span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />
      <td className="py-7 pr-3 align-middle text-right">
        <LeadRowActions
          lead={lead}
          onEdit={() => onEdit(lead)}
          onArchive={() => onArchive(lead.id)}
        />
      </td>
    </tr>
  );
}

function ChipCell({
  meta,
  interactive = false,
  trigger,
}: {
  meta: ChipMeta;
  interactive?: boolean;
  trigger?: React.ReactNode;
}) {
  if (interactive && trigger) {
    return (
      <td
        className="p-0 align-middle"
        style={{ backgroundColor: meta.bg }}
      >
        {trigger}
      </td>
    );
  }
  return (
    <td
      className="px-4 py-7 text-center align-middle"
      style={{ backgroundColor: meta.bg, color: meta.fg }}
    >
      <span className="text-[15px] font-medium tracking-tight">
        {meta.label}
      </span>
    </td>
  );
}

function CircleCheckbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "relative inline-flex size-5 items-center justify-center rounded-full border-2 transition-all",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leads-accent/40 focus-visible:ring-offset-2",
        checked
          ? "border-leads-accent bg-leads-accent"
          : "border-[#CBD5DC] hover:border-leads-accent",
      )}
    >
      {checked && (
        <Check
          className="size-3 text-white"
          strokeWidth={3}
        />
      )}
    </button>
  );
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 4 }).map((_, i, arr) => (
        <tr
          key={i}
          className={cn(
            i !== arr.length - 1 &&
              "border-b border-leads-divider",
          )}
        >
          <td className="py-7 pl-6">
            <div className="size-5 rounded-full bg-leads-divider" />
          </td>
          <td className="py-7">
            <div className="h-4 w-44 rounded-md bg-leads-divider" />
          </td>
          <td className="py-7 pr-2 text-right">
            <div className="ml-auto h-4 w-28 rounded-md bg-leads-divider" />
          </td>
          <td className="py-7 text-center">
            <div className="mx-auto h-4 w-20 rounded-md bg-leads-divider" />
          </td>
          <td className="bg-leads-divider/40 py-7">
            <div className="mx-auto h-4 w-28 rounded-md bg-leads-divider" />
          </td>
          <td className="bg-leads-divider/40 py-7">
            <div className="mx-auto h-4 w-32 rounded-md bg-leads-divider" />
          </td>
          <td className="py-7 pr-3" />
        </tr>
      ))}
    </>
  );
}

function EmptyState({ onAddLead }: { onAddLead: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-24 text-center">
      <div className="text-leads-text-strong text-2xl font-bold">
        Your studio is quiet.
      </div>
      <p className="text-leads-text-muted max-w-sm text-[15px] leading-relaxed">
        Leads are people interested in hiring you. Add the first one to start
        tracking the conversation.
      </p>
      <button
        type="button"
        onClick={onAddLead}
        className="bg-leads-accent hover:bg-leads-accent-hover mt-2 inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-bold tracking-[0.18em] text-white uppercase shadow-sm transition-colors"
      >
        <Plus className="size-4" strokeWidth={2.5} />
        Add your first lead
      </button>
    </div>
  );
}

function LeadRowActions({
  lead,
  onEdit,
  onArchive,
}: {
  lead: Lead;
  onEdit: () => void;
  onArchive: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${lead.name}`}
        className="text-leads-text-muted hover:text-leads-text-body inline-flex size-8 items-center justify-center rounded-full transition-colors hover:bg-leads-divider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leads-accent/40 data-[state=open]:bg-leads-divider"
      >
        <MoreVertical className="size-4" strokeWidth={2.25} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-48 rounded-xl border-leads-divider p-1.5 shadow-lg"
      >
        <DropdownMenuItem
          onSelect={onEdit}
          className="rounded-lg px-2.5 py-2 text-[14px]"
        >
          <Pencil className="size-4" />
          Edit lead
        </DropdownMenuItem>
        <DropdownMenuItem
          asChild
          className="rounded-lg px-2.5 py-2 text-[14px]"
        >
          <a href={`mailto:${lead.primaryClient.email}`}>
            <Mail className="size-4" />
            Email client
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-leads-divider" />
        <DropdownMenuItem
          onSelect={onArchive}
          className="text-destructive focus:text-destructive rounded-lg px-2.5 py-2 text-[14px] [&_svg]:text-destructive!"
        >
          <Archive className="size-4" />
          Archive lead
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
