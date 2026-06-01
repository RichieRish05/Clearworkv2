"use client";

import axios from "axios";
import useSWR from "swr";

import {
  type Lead,
  type CreateLeadInput,
  type LeadPatch,
  type SortDir,
} from "./types";

const fetcher = async (url: string) => {
  const res = await axios.get<{ leads: Lead[] }>(url);
  return res.data.leads;
};


function useLeads(sort: SortDir = "desc") {
  const { data, error, isLoading, mutate } = useSWR<Lead[]>(
    `/api/leads?sort=${sort}`,
    fetcher,
  );

  const createLead = async (input: CreateLeadInput): Promise<Lead> => {
    const res = await axios.post<{ lead: Lead }>("/api/leads", input);
    await mutate((current) => [res.data.lead, ...(current ?? [])], {
      revalidate: false,
    });
    return res.data.lead;
  };

  const updateLead = async (id: string, patch: LeadPatch) => {
    await mutate(
      async (current) => {
        const res = await axios.patch<{ lead: Lead }>(
          `/api/leads/${id}`,
          patch,
        );
        return current?.map((l) => (l.id === id ? res.data.lead : l));
      },
      {
        optimisticData: (current) =>
          current?.map((l) => (l.id === id ? { ...l, ...patch } : l)) ?? [],
        revalidate: false,
        rollbackOnError: true,
      },
    );
  };

  const archiveLead = async (id: string) => {
    await mutate(
      async (current) => {
        await axios.patch(`/api/leads/${id}`, {
          archivedAt: new Date().toISOString(),
        });
        return current?.filter((l) => l.id !== id);
      },
      {
        optimisticData: (current) =>
          current?.filter((l) => l.id !== id) ?? [],
        revalidate: false,
        rollbackOnError: true,
      },
    );
  };

  const refetch = () => mutate();

  return {
    leads: data ?? [],
    loading: isLoading,
    error,
    refetch,
    createLead,
    updateLead,
    archiveLead,
  };
}

export default useLeads;
