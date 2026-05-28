"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import useLeads from "@/lib/leads/use-leads";
import { type Lead } from "@/lib/leads/types";

import { AddLeadDialog } from "./add-lead-dialog";
import { EditLeadDialog } from "./edit-lead-dialog";
import { LeadsTable } from "./leads-table";

export function LeadsView() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const { leads, loading, error, updateLead, archiveLead } = useLeads();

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
        leads={leads}
        loading={loading}
        error={error}
        totalLeads={leads.length}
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
