import Link from "next/link";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  ExternalLink,
  Flag,
  Mail,
  Phone,
  Target,
  type LucideIcon,
} from "lucide-react";

import { DATE_FORMATTER, formatTotal } from "@/lib/leads/format";
import { type Lead } from "@/lib/leads/types";
import { STATUS_META } from "../../components/lead-status";
import { LeadActions } from "./lead-actions";
import { LeadDetailTabs } from "./lead-detail-tabs";

import styles from "./lead-detail.module.css";

/* ---------- placeholder content ----------
   These mirror the handoff design. There is no communications / scheduled-date
   model yet, so the rows below are static until those tables exist. */
type TimelineKind = "email" | "money" | "sys";
const TIMELINE: ReadonlyArray<[TimelineKind, string, string, string]> = [
  [
    "sys",
    "Status moved to In Progress",
    "You advanced the project after the deposit cleared.",
    "Today · 9:12 AM",
  ],
  ["money", "Invoice #1042 paid", "$2,400 deposit received via card.", "Jun 5"],
  [
    "email",
    "Re: Logo concepts — feedback",
    "Maya: “Love direction B — let’s refine the wordmark spacing.”",
    "Jun 4",
  ],
  [
    "sys",
    "Proposal accepted",
    "Apex Studio approved your proposal and scope.",
    "Jun 2",
  ],
  [
    "money",
    "Invoice #1042 sent",
    "$2,400 · 40% deposit to begin work.",
    "Jun 1",
  ],
  [
    "email",
    "Proposal sent",
    "“Brand Identity System — scope, timeline & pricing.”",
    "May 30",
  ],
  [
    "sys",
    "Project created from lead",
    "Converted from inbound enquiry.",
    "May 28",
  ],
];

const TL_ICON: Record<TimelineKind, LucideIcon> = {
  email: Mail,
  money: DollarSign,
  sys: Flag,
};
const TL_CLS: Record<TimelineKind, string> = {
  email: styles.icEmail!,
  money: styles.icMoney!,
  sys: styles.icSys!,
};

type DateTone = "amber" | "blue" | "green";
const DATES: ReadonlyArray<{
  kind: "mile" | "pay";
  title: string;
  sub: string;
  when: string;
  tone: DateTone;
}> = [
  {
    kind: "mile",
    title: "Brand guidelines draft",
    sub: "Milestone",
    when: "Jun 12",
    tone: "amber",
  },
  {
    kind: "pay",
    title: "Invoice #1043 due",
    sub: "$1,800 · balance",
    when: "Jun 18",
    tone: "blue",
  },
  {
    kind: "mile",
    title: "Final delivery",
    sub: "Milestone",
    when: "Jun 24",
    tone: "green",
  },
];
const DATE_TONE: Record<DateTone, { bg: string; fg: string }> = {
  amber: { bg: "var(--amber-soft)", fg: "var(--amber)" },
  blue: { bg: "var(--blue-soft)", fg: "#2f6cc4" },
  green: { bg: "var(--green-soft)", fg: "#1d8a5c" },
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function LeadDetail({ lead }: { lead: Lead }) {
  const status = STATUS_META[lead.status];
  const client = lead.primaryClient;
  const ref = `#${lead.id.slice(0, 8).toUpperCase()}`;

  return (
    <div className={styles.root}>
      {/* breadcrumb */}
      <nav className={styles.crumb} aria-label="Breadcrumb">
        <Link href="/dashboard/leads" className={styles.crumbLink}>
          <ChevronLeft strokeWidth={1.9} />
          <div>Leads</div>
        </Link>
        <ChevronRight className="size-3.5" strokeWidth={1.9} />
        <div className={styles.crumbCurrent}>{lead.name}</div>
      </nav>

      {/* header */}
      <div className="mb-[22px] flex items-start justify-between gap-5">
        <div>
          <h1 className="m-0 text-[30px] font-extrabold tracking-[-0.02em]">
            {lead.name}
          </h1>
          <div className="mt-[7px] flex flex-wrap items-center gap-2.5 text-[13.5px] font-medium text-[var(--ink-2)]">
            <span>{client.name}</span>
            <span className="text-[var(--line)]">•</span>
            <span>
              Started {DATE_FORMATTER.format(new Date(lead.createdAt))}
            </span>
            <span className="text-[var(--line)]">•</span>
            <span className={`${styles.mono} text-xs`}>{ref}</span>
          </div>
        </div>
        <span
          className={styles.chip}
          style={{ background: status.bg, color: status.fg }}
        >
          <span className={styles.dot} style={{ background: status.fg }} />
          {status.label}
        </span>
      </div>

      {/* tabs + actions */}
      <LeadDetailTabs
        actions={<LeadActions />}
        overview={
          <>
            {/* full-width financials band */}
            <div className={`${styles.card} mb-5 px-[30px] py-[26px]`}>
              <Financials
                totalCents={lead.totalCents}
                currency={lead.currency}
              />
            </div>

            {/* two-column rail */}
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_360px]">
              <div className={`${styles.card} px-[26px] py-[22px]`}>
                <SectionTitle
                  right={<span className={styles.eyebrow}>All activity</span>}
                >
                  Communication timeline
                </SectionTitle>
                <Timeline />
              </div>

              <div className="flex flex-col gap-5">
                <div className={`${styles.card} px-[22px] py-5`}>
                  <SectionTitle>Client</SectionTitle>
                  <ClientCard name={client.name} email={client.email} />
                </div>
                <div className={`${styles.card} px-[22px] py-5`}>
                  <SectionTitle
                    right={
                      <Calendar
                        className="size-[18px] text-[var(--ink-3)]"
                        strokeWidth={1.9}
                      />
                    }
                  >
                    Scheduled dates
                  </SectionTitle>
                  <ScheduledDates />
                </div>
              </div>
            </div>
          </>
        }
        communication={
          <TabPlaceholder>Communication view coming soon.</TabPlaceholder>
        }
        schedule={<TabPlaceholder>Schedule view coming soon.</TabPlaceholder>}
        invoices={<TabPlaceholder>No invoices yet.</TabPlaceholder>}
      />
    </div>
  );
}

function SectionTitle({
  children,
  right,
}: {
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-[15px] flex items-center justify-between">
      <h3 className="m-0 text-[15.5px] font-extrabold tracking-[-0.01em]">
        {children}
      </h3>
      {right}
    </div>
  );
}

function TabPlaceholder({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${styles.card} px-[30px] py-[26px] text-[13.5px] text-[var(--ink-2)]`}
    >
      {children}
    </div>
  );
}

function Timeline() {
  return (
    <div className={styles.tl}>
      {TIMELINE.map(([kind, title, desc, time], i) => {
        const Icon = TL_ICON[kind];
        return (
          <div className={styles.tlItem} key={i}>
            <div className={styles.tlRail} />
            <div className={`${styles.tlIc} ${TL_CLS[kind]}`}>
              <Icon className="size-[15px]" strokeWidth={1.9} />
            </div>
            <div className={styles.tlBody}>
              <div className={styles.t}>{title}</div>
              <div className={styles.d}>{desc}</div>
            </div>
            <div className={styles.tlTime}>{time}</div>
          </div>
        );
      })}
    </div>
  );
}

function ScheduledDates() {
  return (
    <div>
      {DATES.map((d, i) => {
        const [m, dn] = d.when.split(" ");
        const tone = DATE_TONE[d.tone];
        const Icon = d.kind === "pay" ? DollarSign : Target;
        return (
          <div className={styles.daterow} key={i}>
            <div
              className={styles.datechip}
              style={{ background: tone.bg, color: tone.fg }}
            >
              <span className={styles.m}>{m}</span>
              <span className={styles.dnum}>{dn}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-bold">{d.title}</div>
              <div className="mt-px text-xs text-[var(--ink-2)]">{d.sub}</div>
            </div>
            <Icon
              className="size-[17px] text-[var(--ink-3)]"
              strokeWidth={1.9}
            />
          </div>
        );
      })}
    </div>
  );
}

function ClientCard({ name, email }: { name: string; email: string }) {
  return (
    <div>
      <div className="mb-3.5 flex items-center gap-[13px]">
        <div className="flex size-11 items-center justify-center rounded-xl bg-[var(--coral-soft)] text-base font-extrabold text-[var(--coral-700)]">
          {initials(name)}
        </div>
        <div className="min-w-0">
          <div className="text-[14.5px] font-extrabold">{name}</div>
          <div className="truncate text-[12.5px] text-[var(--ink-2)]">
            {email}
          </div>
        </div>
      </div>
      <div className="flex gap-[9px]">
        <a
          href={`mailto:${email}`}
          className={`${styles.btn} flex-1 justify-center !p-[9px]`}
        >
          <Mail className="size-4" strokeWidth={1.9} />
          Email
        </a>
        <button
          type="button"
          className={`${styles.btn} flex-1 justify-center !p-[9px]`}
        >
          <Phone className="size-4" strokeWidth={1.9} />
          Call
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.ghost} !px-[11px] !py-[9px]`}
        >
          <ExternalLink className="size-4" strokeWidth={1.9} />
        </button>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  color?: string;
}) {
  return (
    <div className="px-7 first:pl-0 last:pr-0">
      <div className={styles.eyebrow}>{label}</div>
      <div
        className="mt-2 text-[28px] leading-none font-extrabold tracking-[-0.02em] tabular-nums"
        style={color ? { color } : undefined}
      >
        {value}
      </div>
      <div className="mt-2 text-[12px] font-medium text-[var(--ink-3)]">
        {sub}
      </div>
    </div>
  );
}

function Financials({
  totalCents,
  currency,
}: {
  totalCents: number | null;
  currency: string;
}) {
  // No payments model yet: show the real budget and a placeholder 40% paid ratio.
  const budgetCents = totalCents ?? 600000;
  const paidCents = Math.round(budgetCents * 0.4);
  const outstandingCents = budgetCents - paidCents;
  const pct = 40;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h3 className="m-0 text-[15.5px] font-extrabold tracking-[-0.01em]">
          Financials
        </h3>
        <span
          className={styles.chip}
          style={{ background: "var(--coral-soft)", color: "var(--coral-700)" }}
        >
          {pct}% paid
        </span>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-12">
        {/* stat trio with dividers */}
        <div className="grid flex-1 grid-cols-3 divide-x divide-[var(--line)]">
          <Stat
            label="Project budget"
            value={formatTotal(budgetCents, currency)}
            sub="Total contract value"
          />
          <Stat
            label="Paid to date"
            value={formatTotal(paidCents, currency)}
            sub={`${pct}% of budget`}
            color="#1d8a5c"
          />
          <Stat
            label="Outstanding"
            value={formatTotal(outstandingCents, currency)}
            sub="Balance remaining"
            color="var(--coral-700)"
          />
        </div>

        {/* wide progress bar */}
        <div className="lg:w-[38%] lg:max-w-[440px]">
          <div className="mb-2.5 flex items-baseline justify-between">
            <span className="text-[13px] font-medium text-[var(--ink-2)]">
              Paid {formatTotal(paidCents, currency)} of{" "}
              {formatTotal(budgetCents, currency)}
            </span>
            <span className="text-[12.5px] font-extrabold text-[var(--coral-700)]">
              {pct}%
            </span>
          </div>
          <div className={styles.progbar} style={{ height: 10 }}>
            <i
              style={{
                width: `${pct}%`,
                background:
                  "linear-gradient(90deg, var(--coral), var(--coral-700))",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
