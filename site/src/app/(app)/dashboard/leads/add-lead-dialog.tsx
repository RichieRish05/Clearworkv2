"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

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
import { type Client } from "@/lib/leads/types";

const MAX_CLIENT_ROWS = 20;

type ClientRow = { localId: string; name: string; email: string };

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "error"; message: string };

function emptyRow(): ClientRow {
  return { localId: crypto.randomUUID(), name: "", email: "" };
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AddLeadDialog({ open, onOpenChange }: Props) {
  const { refetch } = useLeads();
  const [leadName, setLeadName] = useState("");
  const [rows, setRows] = useState<ClientRow[]>(() => [emptyRow()]);
  const [submit, setSubmit] = useState<SubmitState>({ kind: "idle" });

  function reset() {
    setLeadName("");
    setRows([emptyRow()]);
    setSubmit({ kind: "idle" });
  }

  function updateRow(localId: string, patch: Partial<ClientRow>) {
    setRows((prev) =>
      prev.map((r) => (r.localId === localId ? { ...r, ...patch } : r)),
    );
  }

  function addRow() {
    setRows((prev) =>
      prev.length >= MAX_CLIENT_ROWS ? prev : [...prev, emptyRow()],
    );
  }

  function removeRow(localId: string) {
    setRows((prev) =>
      prev.length === 1 ? prev : prev.filter((r) => r.localId !== localId),
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmedName = leadName.trim();
    if (trimmedName.length === 0 || trimmedName.length > 200) {
      setSubmit({ kind: "error", message: "Lead name is required." });
      return;
    }
    const payloadRows = rows
      .map((r) => ({ name: r.name.trim(), email: r.email.trim() }))
      .filter((r) => r.name.length > 0);
    if (payloadRows.length === 0) {
      setSubmit({ kind: "error", message: "Add at least one client." });
      return;
    }

    setSubmit({ kind: "submitting" });

    // Upsert clients in parallel — safe because the route is idempotent on
    // (userId, name) so a retry of an earlier failure is a no-op.
    const clientResults = await Promise.allSettled(
      payloadRows.map((row) =>
        fetch("/api/clients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(row),
        }).then(async (res) => {
          if (!res.ok) throw new Error(`POST /api/clients ${res.status}`);
          const { client } = (await res.json()) as { client: Client };
          return client.id;
        }),
      ),
    );

    const failed = clientResults.filter((r) => r.status === "rejected");
    if (failed.length > 0) {
      setSubmit({
        kind: "error",
        message: `Failed to save ${failed.length} client${failed.length === 1 ? "" : "s"}. Please try again.`,
      });
      return;
    }
    const clientIds = clientResults.map((r) =>
      r.status === "fulfilled" ? r.value : "",
    );

    const [primaryClientId, ...additionalClientIds] = clientIds;
    if (!primaryClientId) {
      setSubmit({
        kind: "error",
        message: "Add at least one client.",
      });
      return;
    }
    const leadRes = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: trimmedName,
        primaryClientId,
        additionalClientIds,
      }),
    });
    if (!leadRes.ok) {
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
            Add a lead and the clients it&apos;s for. You can change the
            details later.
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

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Clients</Label>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={addRow}
                disabled={isSubmitting || rows.length >= MAX_CLIENT_ROWS}
              >
                <Plus />
                Add
              </Button>
            </div>

            <div className="flex flex-col gap-2">
              {rows.map((row) => (
                <div key={row.localId} className="flex items-center gap-2">
                  <Input
                    value={row.name}
                    onChange={(e) =>
                      updateRow(row.localId, { name: e.target.value })
                    }
                    placeholder="Name"
                    maxLength={120}
                    disabled={isSubmitting}
                  />
                  <Input
                    value={row.email}
                    onChange={(e) =>
                      updateRow(row.localId, { email: e.target.value })
                    }
                    placeholder="Email (optional)"
                    type="email"
                    maxLength={254}
                    disabled={isSubmitting}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeRow(row.localId)}
                    disabled={isSubmitting || rows.length === 1}
                    aria-label="Remove client"
                  >
                    <X />
                  </Button>
                </div>
              ))}
            </div>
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
