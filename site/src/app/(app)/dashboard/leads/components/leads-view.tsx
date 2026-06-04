"use client";

import { useState } from "react";
import { HelpCircle, Plus } from "lucide-react";

import useLeads from "@/lib/leads/use-leads";
import { type Lead, type SortDir } from "@/lib/leads/types";

import { AddLeadDialog, EditLeadDialog } from "./lead-dialogs";
import { LeadsTable } from "./leads-table";

export function LeadsView() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [ageSort, setAgeSort] = useState<SortDir>("desc");
  const { leads, loading, error, updateLead, archiveLead } = useLeads(ageSort);

  return (
    <div className="font-rounded flex min-h-full flex-col gap-8 p-6 lg:p-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <h1 className="text-leads-text-strong text-4xl font-extrabold tracking-tight lg:text-5xl">
            Leads
          </h1>
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="bg-leads-accent hover:bg-leads-accent-hover inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold tracking-[0.18em] text-white uppercase shadow-sm transition-colors"
          >
            <Plus className="size-4" strokeWidth={2.5} />
            Add new
          </button>
        </div>

        <button
          type="button"
          className="text-leads-text-muted hover:text-leads-accent inline-flex items-center gap-1.5 text-sm font-semibold transition-colors"
        >
          <HelpCircle className="text-leads-accent size-4" strokeWidth={2.25} />
          Get Help
        </button>
      </header>

      <LeadsTable
        leads={leads}
        loading={loading}
        error={error}
        totalLeads={leads.length}
        ageSort={ageSort}
        onAgeSortChange={setAgeSort}
        onAddLead={() => setDialogOpen(true)}
        onEdit={(lead) => setEditingLead(lead)}
        onArchive={(id) => void archiveLead(id)}
        onStatusChange={(id, status) => void updateLead(id, { status })}
      />

      <AddLeadDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      <EditLeadDialog
        lead={editingLead}
        onOpenChange={(open) => {
          if (!open) setEditingLead(null);
        }}
      />
    </div>
  );
}
