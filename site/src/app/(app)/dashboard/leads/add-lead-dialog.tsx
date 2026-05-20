"use client";

import { useState } from "react";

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

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "error"; message: string };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AddLeadDialog({ open, onOpenChange }: Props) {
  const { refetch } = useLeads();
  const [leadName, setLeadName] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [submit, setSubmit] = useState<SubmitState>({ kind: "idle" });

  function reset() {
    setLeadName("");
    setClientName("");
    setClientEmail("");
    setSubmit({ kind: "idle" });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmedLead = leadName.trim();
    const trimmedClientName = clientName.trim();
    const trimmedClientEmail = clientEmail.trim();
    if (trimmedLead.length === 0 || trimmedLead.length > 200) {
      setSubmit({ kind: "error", message: "Lead name is required." });
      return;
    }
    if (trimmedClientName.length === 0) {
      setSubmit({ kind: "error", message: "Client name is required." });
      return;
    }
    if (trimmedClientEmail.length === 0) {
      setSubmit({ kind: "error", message: "Client email is required." });
      return;
    }

    setSubmit({ kind: "submitting" });
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: trimmedLead,
        clientName: trimmedClientName,
        clientEmail: trimmedClientEmail,
      }),
    });
    if (!res.ok) {
      setSubmit({
        kind: "error",
        message: "Could not create lead. Please try again.",
      });
      return;
    }

    await refetch();
    reset();
    onOpenChange(false);
  }

  function handleOpenChange(next: boolean) {
    if (submit.kind === "submitting") return;
    if (!next) reset();
    onOpenChange(next);
  }

  const isSubmitting = submit.kind === "submitting";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New lead</DialogTitle>
          <DialogDescription>
            Add a lead and the client it&apos;s for. You can change the details
            later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lead-name">Lead name</Label>
            <Input
              id="lead-name"
              value={leadName}
              onChange={(e) => setLeadName(e.target.value)}
              placeholder="e.g. Smith Wedding"
              maxLength={200}
              autoFocus
              disabled={isSubmitting}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="client-name">Client name</Label>
            <Input
              id="client-name"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Name"
              maxLength={120}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="client-email">Client email</Label>
            <Input
              id="client-email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="name@example.com"
              type="email"
              maxLength={254}
              required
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
              {isSubmitting ? "Creating…" : "Create lead"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
