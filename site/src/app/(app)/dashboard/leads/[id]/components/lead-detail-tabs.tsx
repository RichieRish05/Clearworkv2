"use client";

import { useState } from "react";

import styles from "./lead-detail.module.css";

const TABS = ["Overview", "Communication", "Schedule", "Invoices"] as const;
type Tab = (typeof TABS)[number];

type LeadDetailTabsProps = {
  overview: React.ReactNode;
  communication: React.ReactNode;
  schedule: React.ReactNode;
  invoices: React.ReactNode;
  actions: React.ReactNode;
};

export function LeadDetailTabs({
  overview,
  communication,
  schedule,
  invoices,
  actions,
}: LeadDetailTabsProps) {
  const [active, setActive] = useState<Tab>("Overview");

  const panels: Record<Tab, React.ReactNode> = {
    Overview: overview,
    Communication: communication,
    Schedule: schedule,
    Invoices: invoices,
  };

  return (
    <>
      <div className={`${styles.tabs} mb-[22px]`}>
        {/* display:contents keeps the buttons as direct flex children of
            .tabs while scoping role="tablist" to the tabs only (the actions
            slot stays outside the tablist). */}
        <div role="tablist" aria-label="Lead sections" className="contents">
          {TABS.map((tab) => {
            const selected = tab === active;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                id={`lead-tab-${tab}`}
                aria-controls={`lead-panel-${tab}`}
                aria-selected={selected}
                onClick={() => setActive(tab)}
                className={`${styles.tab} ${selected ? styles.active : ""}`}
              >
                {tab}
              </button>
            );
          })}
        </div>
        <div className="ml-auto pb-2">{actions}</div>
      </div>

      <div
        role="tabpanel"
        id={`lead-panel-${active}`}
        aria-labelledby={`lead-tab-${active}`}
      >
        {panels[active]}
      </div>
    </>
  );
}
