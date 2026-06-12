"use client";

import { FileText, Flag, MessageSquare } from "lucide-react";

import styles from "./lead-detail.module.css";

export function LeadActions() {
  // TODO: wire to real backends when the invoice / messaging / status flows
  // land. Update status → PATCH /api/leads/[id] { status } + router.refresh();
  // Message client → mailto: the primary client.
  const notImplemented = () => {
    // Placeholder — no backend yet.
  };

  return (
    <div className="flex gap-2.5">
      <button
        type="button"
        onClick={notImplemented}
        className={`${styles.btn} ${styles.primary}`}
      >
        <FileText className="size-4" strokeWidth={1.9} />
        Send invoice
      </button>
      <button type="button" onClick={notImplemented} className={styles.btn}>
        <MessageSquare className="size-4" strokeWidth={1.9} />
        Message client
      </button>
      <button
        type="button"
        onClick={notImplemented}
        className={`${styles.btn} ${styles.ghost}`}
      >
        <Flag className="size-4" strokeWidth={1.9} />
        Update status
      </button>
    </div>
  );
}
