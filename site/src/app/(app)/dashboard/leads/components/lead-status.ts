import { type LeadStatus } from "@/lib/leads/types";

export type ChipMeta = {
  label: string;
  bg: string;
  fg: string;
};

export const STATUS_META: Record<LeadStatus, ChipMeta> = {
  new: {
    label: "New",
    bg: "#D6EEF2",
    fg: "#2A7B8C",
  },
  in_communication: {
    label: "In Communication",
    bg: "#BFE6EE",
    fg: "#1F6E81",
  },
  awaiting_reply: {
    label: "Awaiting Reply",
    bg: "#EFD3C9",
    fg: "#FFFFFF",
  },
  pending_payment: {
    label: "Pending Payment",
    bg: "#F5DDB7",
    fg: "#7A5418",
  },
  booking: {
    label: "Booking",
    bg: "#4FC4A1",
    fg: "#FFFFFF",
  },
  on_hold: {
    label: "On Hold",
    bg: "#E6DED2",
    fg: "#6B5B45",
  },
  closed: {
    label: "Closed",
    bg: "#E4E8EC",
    fg: "#6B7785",
  },
};

export const STATUS_ORDER: readonly LeadStatus[] = [
  "new",
  "in_communication",
  "awaiting_reply",
  "pending_payment",
  "booking",
  "on_hold",
  "closed",
] as const;
