"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";

import { Button } from "@/components/ui/button";

import { AddLeadDialog } from "./add-lead-dialog";
import { LeadsTable } from "./leads-table";

export function LeadsView() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Leads
          </h1>
          <Button
            onClick={() => setDialogOpen(true)}
            className="h-7 rounded-full bg-teal-500 px-3 text-xs font-semibold tracking-wide text-white uppercase hover:bg-teal-600"
          >
            Add new
          </Button>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900"
        >
          <CircleHelp className="size-4" />
          Get Help
        </button>
      </div>

      <LeadsTable onAddLead={() => setDialogOpen(true)} />

      <AddLeadDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
