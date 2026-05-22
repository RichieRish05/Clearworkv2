import { cn } from "@/lib/utils";
import { type LeadStatus } from "@/lib/leads/types";

type StatusMeta = {
  label: string;
  dot: string;
  stripe: string;
};

const STATUS_META: Record<LeadStatus, StatusMeta> = {
  new: {
    label: "New",
    dot: "bg-sky-500",
    stripe: "border-l-sky-500",
  },
  pending_payment: {
    label: "Pending payment",
    dot: "bg-amber-500",
    stripe: "border-l-amber-500",
  },
  awaiting_reply: {
    label: "Awaiting reply",
    dot: "bg-orange-500",
    stripe: "border-l-orange-500",
  },
  in_communication: {
    label: "In communication",
    dot: "bg-violet-500",
    stripe: "border-l-violet-500",
  },
  booking: {
    label: "Booking",
    dot: "bg-emerald-500",
    stripe: "border-l-emerald-500",
  },
  on_hold: {
    label: "On hold",
    dot: "bg-neutral-400",
    stripe: "border-l-neutral-400",
  },
  closed: {
    label: "Closed",
    dot: "bg-neutral-300",
    stripe: "border-l-neutral-200",
  },
};

export const STATUS_ORDER: readonly LeadStatus[] = [
  "new",
  "in_communication",
  "awaiting_reply",
  "pending_payment",
  "booking",
  "on_hold",
  "closed",
] as const;

export function getStatusMeta(status: LeadStatus): StatusMeta {
  return STATUS_META[status];
}

export function StatusDot({
  status,
  className,
}: {
  status: LeadStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-sm text-neutral-700",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn("size-1.5 shrink-0 rounded-full", meta.dot)}
      />
      <span className="tracking-tight">{meta.label}</span>
    </span>
  );
}

type FilterChipProps = {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  dotClass?: string;
};

export function FilterChip({
  label,
  count,
  active,
  onClick,
  dotClass,
}: FilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded-full px-3 text-sm transition-colors",
        active
          ? "bg-neutral-900 text-white"
          : "bg-white text-neutral-700 ring-1 ring-inset ring-neutral-200 hover:bg-neutral-50",
      )}
    >
      {dotClass && (
        <span
          aria-hidden
          className={cn("size-1.5 shrink-0 rounded-full", dotClass)}
        />
      )}
      <span className="font-medium tracking-tight">{label}</span>
      <span
        className={cn(
          "tabular-nums text-xs",
          active ? "text-neutral-400" : "text-neutral-400",
        )}
      >
        {count}
      </span>
    </button>
  );
}
