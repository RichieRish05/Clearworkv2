"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import useLeads from "@/lib/leads/use-leads";
import { type LeadStatus } from "@/lib/leads/types";

import { AddLeadDialog } from "./add-lead-dialog";
import { LeadsTable } from "./leads-table";
import { FilterChip, STATUS_ORDER, getStatusMeta } from "./status-pill";

type Filter = LeadStatus | "all";

function formatCurrency(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function LeadsView() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const { leads, loading, error } = useLeads();


  const filtered = useMemo(
    () => (filter === "all" ? leads : leads.filter((l) => l.status === filter)),
    [leads, filter],
  );


  return (
    <div className="flex flex-col gap-7 p-6 lg:p-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl leading-none font-medium tracking-tight text-neutral-900 lg:text-5xl">
            Leads
          </h1>
        </div>

        <Button
          onClick={() => setDialogOpen(true)}
          className="h-9 gap-1.5 rounded-full bg-teal-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-teal-700"
        >
          <Plus className="size-4" />
          Add new lead
        </Button>
      </header>

      <LeadsTable
        leads={filtered}
        loading={loading}
        error={error}
        totalLeads={leads.length}
        onAddLead={() => setDialogOpen(true)}
      />

      <AddLeadDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
