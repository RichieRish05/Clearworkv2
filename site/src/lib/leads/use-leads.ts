"use client";

import axios from "axios";
import useSWR from "swr";

import { type Lead, type CreateLeadInput } from "./types";

const fetcher = async (url: string) => {
  const res = await axios.get<{ leads: Lead[] }>(url);
  return res.data.leads;
};


function useLeads() {
  const { data, error, isLoading, mutate } = useSWR<Lead[]>(
    "/api/leads",
    fetcher,
  );


  const createLead = async (input: CreateLeadInput): Promise<Lead> => {
    const res = await axios.post<{ lead: Lead }>("/api/leads", input);
    await mutate();
    return res.data.lead;
  };

  const refetch = () => mutate();

  return {
    leads: data || [],
    loading: isLoading,
    error,
    refetch,
    createLead,
  };
}

export default useLeads;
