"use client";

import { Check, ChevronDown } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { type LeadStatus } from "@/lib/leads/types";

import { STATUS_ORDER, getStatusMeta } from "./status-pill";

type Props = {
  status: LeadStatus;
  onChange: (next: LeadStatus) => void;
  disabled?: boolean;
};

export function StatusPicker({ status, onChange, disabled }: Props) {
  const current = getStatusMeta(status);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        className={cn(
          "inline-flex h-7 items-center gap-2 rounded-md px-2 text-sm text-neutral-700 transition-colors",
          "hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          "aria-expanded:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <span
          aria-hidden
          className={cn("size-1.5 shrink-0 rounded-full", current.dot)}
        />
        <span className="tracking-tight">{current.label}</span>
        <ChevronDown className="size-3.5 text-neutral-400" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-44">
        {STATUS_ORDER.map((value) => {
          const meta = getStatusMeta(value);
          const selected = value === status;
          return (
            <DropdownMenuItem
              key={value}
              onSelect={() => {
                if (!selected) onChange(value);
              }}
              className="justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden
                  className={cn("size-1.5 shrink-0 rounded-full", meta.dot)}
                />
                <span>{meta.label}</span>
              </span>
              {selected && <Check className="text-neutral-700" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
