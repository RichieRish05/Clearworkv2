export type LeadStatus =
  | "new"
  | "pending_payment"
  | "awaiting_reply"
  | "in_communication"
  | "booking"
  | "on_hold"
  | "closed";

export type Client = {
  id: string;
  name: string;
  email: string;
};

export type Lead = {
  id: string;
  name: string;
  status: LeadStatus;
  totalCents: number | null;
  currency: string;
  createdAt: string;
  primaryClient: Client;
};

export type CreateLeadInput = {
  name: string;
  clientName: string;
  clientEmail: string;
};

export type LeadPatch = Partial<Pick<Lead, "name" | "status">>;

export type SortDir = "asc" | "desc";