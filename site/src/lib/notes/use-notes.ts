"use client";

import axios from "axios";
import useSWR from "swr";

import { type Note } from "./types";

const fetcher = async (url: string) => {
  const res = await axios.get<{ notes: Note[] }>(url);
  return res.data.notes;
};

function useNotes(leadId: string, options?: { fallbackData?: Note[] }) {
  const { data, error, isLoading, mutate } = useSWR<Note[]>(
    `/api/leads/${leadId}/notes`,
    fetcher,
    options?.fallbackData ? { fallbackData: options.fallbackData } : undefined,
  );

  const createNote = async (body: string): Promise<Note> => {
    const res = await axios.post<{ note: Note }>(`/api/leads/${leadId}/notes`, {
      body,
    });
    await mutate((current) => [res.data.note, ...(current ?? [])], {
      revalidate: false,
    });
    return res.data.note;
  };

  const deleteNote = async (id: string) => {
    await mutate(
      async (current) => {
        await axios.delete(`/api/leads/${leadId}/notes/${id}`);
        return current?.filter((n) => n.id !== id);
      },
      {
        optimisticData: (current) => current?.filter((n) => n.id !== id) ?? [],
        revalidate: false,
        rollbackOnError: true,
      },
    );
  };

  return {
    notes: data ?? [],
    loading: isLoading,
    error,
    refetch: () => mutate(),
    createNote,
    deleteNote,
  };
}

export default useNotes;
