"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  type LucideIcon,
  Search,
  X,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useProfile } from "@/lib/profile/use-profile";
import { cn } from "@/lib/utils";

import { IntegrationCard, type IntegrationState } from "./integration-card";

type IntegrationEntry = {
  key: string;
  name: string;
  description: string;
  logo: ReactNode;
  accent: "teal" | "neutral";
  state: IntegrationState;
};


type Banner = "connected" | "error" | null;

export function IntegrationsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile, isLoading } = useProfile();
  const [query, setQuery] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [banner, setBanner] = useState<Banner>(null);

  const stripeConnected = !!profile?.stripeAccountId;
  const stripeStatus = searchParams.get("stripe");

  useEffect(() => {
    if (stripeStatus === "connected") {
      setBanner("connected");
      router.replace("/dashboard/integrations", { scroll: false });
    } else if (stripeStatus === "error") {
      setBanner("error");
      router.replace("/dashboard/integrations", { scroll: false });
    }
  }, [stripeStatus, router]);

  const integrations = useMemo<IntegrationEntry[]>(
    () => [
      {
        key: "stripe",
        name: "Stripe",
        description:
          "Accept client payments directly to your Stripe account.",
        logo: "/stripelogo.png",
        accent: "teal",
        state: stripeConnected ? "connected" : "available",
      },
    ],
    [stripeConnected],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return integrations;
    return integrations.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q),
    );
  }, [integrations, query]);

  async function handleStripeConnect() {
    setConnecting(true);
    try {
      const res = await fetch("/api/stripe/connect/onboard", {
        method: "POST",
      });
      if (!res.ok) {
        setBanner("error");
        setConnecting(false);
        return;
      }
      const { url } = (await res.json()) as { url?: string };
      if (url) {
        window.location.href = url;
      } else {
        setBanner("error");
        setConnecting(false);
      }
    } catch (err) {
      console.error("Stripe connect failed:", err);
      setBanner("error");
      setConnecting(false);
    }
  }

  return (
    <div className="flex flex-col gap-7 p-6 lg:p-10">
      <header>
        <h1 className="font-display text-4xl leading-none font-medium tracking-tight text-neutral-900 lg:text-5xl">
          Integrations
        </h1>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-neutral-500">
          Connect the tools you already use. 
        </p>
      </header>

      {banner && (
        <ReturnBanner
          tone={banner === "connected" ? "success" : "error"}
          message={
            banner === "connected"
              ? "Stripe is connected. You can start sending invoices."
              : "Something went wrong reaching Stripe. Try again in a moment."
          }
          onDismiss={() => setBanner(null)}
        />
      )}

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-[11px] font-medium tracking-[0.14em] text-neutral-400 uppercase">
            Available integrations
          </h2>
          <SearchBar value={query} onChange={setQuery} />
        </div>

        {isLoading ? (
          <SkeletonGrid />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((integration) => (
              <IntegrationCard
                key={integration.key}
                name={integration.name}
                description={integration.description}
                logo={integration.logo}
                state={integration.state}
                accent={integration.accent}
                pending={integration.key === "stripe" && connecting}
                onConnect={
                  integration.key === "stripe" ? handleStripeConnect : undefined
                }
              />
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full rounded-xl border bg-white border-dashed border-neutral-200 px-6 py-10 text-center text-sm text-neutral-500">
                No integrations match &ldquo;
                <span className="text-neutral-700">{query}</span>&rdquo;.
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function PlaceholderTile({
  bg,
  icon: Icon,
  iconClass,
}: {
  bg: string;
  icon: LucideIcon;
  iconClass: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex size-11 items-center justify-center rounded-lg ring-1 ring-inset ring-black/[0.04]",
        bg,
      )}
    >
      <Icon className={cn("size-5", iconClass)} />
    </div>
  );
}

function SearchBar({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-neutral-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search"
        className="h-9 w-56 rounded-full border border-neutral-200 bg-white pr-3 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-300 focus:outline-none focus:ring-2 focus:ring-neutral-200"
      />
    </div>
  );
}

function ReturnBanner({
  tone,
  message,
  onDismiss,
}: {
  tone: "success" | "error";
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl px-4 py-3 text-sm ring-1",
        tone === "success"
          ? "bg-emerald-50/70 text-emerald-900 ring-emerald-200/80"
          : "bg-rose-50/70 text-rose-900 ring-rose-200/80",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          tone === "success" ? "bg-emerald-500" : "bg-rose-500",
        )}
      />
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="opacity-60 transition hover:opacity-100"
        aria-label="Dismiss"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-xl bg-white p-4 ring-1 ring-neutral-200/80"
        >
          <Skeleton className="size-11 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-full max-w-[180px]" />
          </div>
          <Skeleton className="h-8 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}
