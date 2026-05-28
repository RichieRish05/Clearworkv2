"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useLeads from "@/lib/leads/use-leads";
import { type Lead } from "@/lib/leads/types";

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "error"; message: string };

type Props = {
  lead: Lead | null;
  onOpenChange: (open: boolean) => void;
};

export function EditLeadDialog({ lead, onOpenChange }: Props) {
  const { updateLead } = useLeads();
  const [name, setName] = useState("");
  const [submit, setSubmit] = useState<SubmitState>({ kind: "idle" });

  useEffect(() => {
    if (lead) {
      setName(lead.name);
      setSubmit({ kind: "idle" });
    }
  }, [lead]);

  async function handleSubmit(event: React.SubmitEvent) {
    event.preventDefault();
    if (!lead) return;
    const trimmed = name.trim();
    if (trimmed.length === 0 || trimmed.length > 200) {
      setSubmit({ kind: "error", message: "Lead name is required." });
      return;
    }
    if (trimmed === lead.name) {
      onOpenChange(false);
      return;
    }

    setSubmit({ kind: "submitting" });
    try {
      await updateLead(lead.id, { name: trimmed });
    } catch {
      setSubmit({
        kind: "error",
        message: "Could not update lead. Please try again.",
      });
      return;
    }

    onOpenChange(false);
  }

  function handleOpenChange(next: boolean) {
    if (submit.kind === "submitting") return;
    onOpenChange(next);
  }

  const isSubmitting = submit.kind === "submitting";

  return (
    <Dialog open={lead !== null} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit lead</DialogTitle>
          <DialogDescription>
            Update the lead&apos;s name. The primary client stays the same.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-lead-name">Lead name</Label>
            <Input
              id="edit-lead-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={200}
              autoFocus
              disabled={isSubmitting}
            />
          </div>

          {submit.kind === "error" && (
            <p className="text-sm text-destructive">{submit.message}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
