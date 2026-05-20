"use client";

import axios from "axios";
import useSWR from "swr";

import { type Lead } from "./types";

const fetcher = async (url: string) => {
  const res = await axios.get<{ leads: Lead[] }>(url);
  return res.data.leads;
};

function useLeads() {
  const { data, error, isLoading, mutate } = useSWR<Lead[]>(
    "/api/leads",
    fetcher,
  );

  const refetch = () => mutate();

  return {
    leads: data || [],
    loading: isLoading,
    error,
    refetch,
  };
}

export default useLeads;
