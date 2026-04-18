import { useEffect, useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const STORAGE_KEY = "residelly:feature-votes";

function readMyVotes(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr) : new Set();
  } catch {
    return new Set();
  }
}

function writeMyVotes(set: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch {
    /* no-op */
  }
}

export interface FeatureVotesApi {
  counts: Record<string, number>;
  isVotedByMe: (key: string) => boolean;
  toggle: (key: string) => void;
  isLoading: boolean;
}

export function useFeatureVotes(): FeatureVotesApi {
  const qc = useQueryClient();
  const [mine, setMine] = useState<Set<string>>(() => readMyVotes());

  const { data: counts = {}, isLoading } = useQuery<Record<string, number>>({
    queryKey: ["feature-votes"],
    queryFn: async () => {
      const r = await fetch("/api/feature-votes");
      if (!r.ok) throw new Error("Failed to load votes");
      return r.json();
    },
    staleTime: 30_000,
  });

  useEffect(() => {
    writeMyVotes(mine);
  }, [mine]);

  const mutation = useMutation({
    mutationFn: async ({ key, action }: { key: string; action: "up" | "down" }) => {
      const r = await fetch(`/api/feature-votes/${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!r.ok) throw new Error("Vote failed");
      return r.json() as Promise<{ key: string; count: number }>;
    },
    onMutate: async ({ key, action }) => {
      await qc.cancelQueries({ queryKey: ["feature-votes"] });
      const previous = qc.getQueryData<Record<string, number>>(["feature-votes"]) || {};
      const optimistic = {
        ...previous,
        [key]: Math.max(0, (previous[key] ?? 0) + (action === "up" ? 1 : -1)),
      };
      qc.setQueryData(["feature-votes"], optimistic);
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(["feature-votes"], ctx.previous);
      // also rollback the local "mine" state
      setMine((prev) => {
        const next = new Set(prev);
        if (next.has(_vars.key)) next.delete(_vars.key);
        else next.add(_vars.key);
        return next;
      });
    },
    onSuccess: (data) => {
      qc.setQueryData<Record<string, number>>(["feature-votes"], (old) => ({
        ...(old || {}),
        [data.key]: data.count,
      }));
    },
  });

  const toggle = useCallback(
    (key: string) => {
      const isVoted = mine.has(key);
      const action: "up" | "down" = isVoted ? "down" : "up";
      setMine((prev) => {
        const next = new Set(prev);
        if (isVoted) next.delete(key);
        else next.add(key);
        return next;
      });
      mutation.mutate({ key, action });
    },
    [mine, mutation],
  );

  const isVotedByMe = useCallback((key: string) => mine.has(key), [mine]);

  return { counts, isVotedByMe, toggle, isLoading };
}
