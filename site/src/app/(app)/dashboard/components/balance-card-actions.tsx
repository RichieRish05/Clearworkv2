"use client";

import Image from "next/image";
import { useState } from "react";
import { Loader2, Wallet } from "lucide-react";

import { cn } from "@/lib/utils";

type BalanceCardActionsProps = {
  authorized: boolean;
};

export function BalanceCardActions({ authorized }: BalanceCardActionsProps) {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    const endpoint = authorized
      ? "/api/stripe/connect/login"
      : "/api/stripe/connect/onboard";
    try {
      const res = await fetch(endpoint, { method: "POST" });
      if (!res.ok) {
        setPending(false);
        return;
      }
      const { url } = (await res.json()) as { url?: string };
      if (url) {
        window.location.href = url;
      } else {
        setPending(false);
      }
    } catch (err) {
      console.error("Stripe action failed:", err);
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className={cn(
        "mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-800 text-sm font-medium text-white transition-colors hover:bg-neutral-900 disabled:cursor-not-allowed disabled:opacity-70",
      )}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Wallet className="size-4" />
      )}
      <span>{authorized ? "Withdraw with" : "Connect with"}</span>
      <Image
        src="/stripelogo.png"
        alt="Stripe"
        width={48}
        height={20}
        className="h-5 w-auto brightness-0 invert"
      />
    </button>
  );
}
