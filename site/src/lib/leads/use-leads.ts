"use client";

import useSWR from "swr";

import { type Lead } from "./types";

export const LEADS_KEY = "/api/leads";

async function leadsFetcher(url: string): Promise<Lead[]> {
  const res = await fetch(url, { cache: "no-store" });
  if (res.status === 401) return [];
  if (!res.ok) throw new Error(`GET ${url} failed: ${res.status}`);
  const json = (await res.json()) as { leads: Lead[] };
  return json.leads;
}

export function useLeads() {
  const { data, error, isLoading, mutate } = useSWR<Lead[]>(
    LEADS_KEY,
    leadsFetcher,
  );
  return {
    leads: data ?? [],
    isLoading,
    error: error as Error | undefined,
    mutate,
  };
}
