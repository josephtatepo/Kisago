import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, CheckCircle2, Users } from "lucide-react";

interface WaitlistResponse {
  ok: true;
  alreadyExisted: boolean;
  count: number;
}

interface WaitlistCount {
  count: number;
}

const STORAGE_KEY = "residelly:waitlist-joined";

interface WaitlistFormProps {
  variant?: "light" | "dark";
  testIdSuffix: string;
}

export function WaitlistForm({ variant = "light", testIdSuffix }: WaitlistFormProps) {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });

  const { data: countData } = useQuery<WaitlistCount>({
    queryKey: ["waitlist-count"],
    queryFn: async () => {
      const r = await fetch("/api/waitlist/count");
      if (!r.ok) throw new Error("Failed to load count");
      return r.json();
    },
    staleTime: 60_000,
  });

  const mutation = useMutation({
    mutationFn: async (emailValue: string): Promise<WaitlistResponse> => {
      const r = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailValue }),
      });
      if (!r.ok) {
        const body = await r.json().catch(() => ({}));
        throw new Error(body?.errors?.[0]?.message || body?.message || "Could not join the list");
      }
      return r.json();
    },
    onSuccess: (data) => {
      setJoined(true);
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* no-op */
      }
      qc.setQueryData<WaitlistCount>(["waitlist-count"], { count: data.count });
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter your email");
      return;
    }
    mutation.mutate(trimmed);
  };

  const isDark = variant === "dark";
  const count = countData?.count ?? 0;

  if (joined) {
    return (
      <div
        className={`flex items-center gap-3 rounded-xl px-5 py-4 text-sm font-medium ${
          isDark
            ? "bg-primary-foreground/10 text-primary-foreground border border-primary-foreground/20"
            : "bg-emerald-50 text-emerald-800 border border-emerald-200"
        }`}
        data-testid={`status-waitlist-joined-${testIdSuffix}`}
      >
        <CheckCircle2 className={`w-5 h-5 shrink-0 ${isDark ? "" : "text-emerald-600"}`} />
        <span>You're on the list. We'll email you the moment early access opens.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full" data-testid={`form-waitlist-${testIdSuffix}`}>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className={`relative flex-1`}>
          <Mail
            className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
              isDark ? "text-primary-foreground/60" : "text-muted-foreground"
            }`}
          />
          <Input
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            className={`pl-9 h-11 ${
              isDark
                ? "bg-primary-foreground/10 border-primary-foreground/30 text-primary-foreground placeholder:text-primary-foreground/60 focus-visible:ring-primary-foreground/40"
                : ""
            }`}
            disabled={mutation.isPending}
            aria-label="Email address"
            data-testid={`input-waitlist-email-${testIdSuffix}`}
          />
        </div>
        <Button
          type="submit"
          size="lg"
          variant={isDark ? "secondary" : "default"}
          disabled={mutation.isPending}
          className="h-11 font-semibold"
          data-testid={`button-waitlist-submit-${testIdSuffix}`}
        >
          {mutation.isPending ? "Joining…" : "Get early access"}
        </Button>
      </div>
      {error && (
        <p
          className={`mt-2 text-sm ${isDark ? "text-red-200" : "text-red-600"}`}
          data-testid={`text-waitlist-error-${testIdSuffix}`}
        >
          {error}
        </p>
      )}
      {count > 0 && (
        <p
          className={`mt-3 flex items-center gap-1.5 text-xs ${
            isDark ? "text-primary-foreground/70" : "text-muted-foreground"
          }`}
          data-testid={`text-waitlist-count-${testIdSuffix}`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>
            {count.toLocaleString()} {count === 1 ? "person is" : "people are"} already on the list.
          </span>
        </p>
      )}
    </form>
  );
}
