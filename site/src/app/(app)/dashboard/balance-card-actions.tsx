"use client";

import Image from "next/image";
import { useState } from "react";
import axios from "axios";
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
      const { data } = await axios.post<{ url?: string }>(endpoint);
      if (data.url) {
        window.location.href = data.url;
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
      <div>{authorized ? "Withdraw with" : "Connect with"}</div>
      <Image
        src="/whiteStripeLogo.png"
        alt="Stripe"
        width={60}
        height={60}
        className="mt-0.5 -ml-2"
      />
    </button>
  );
}
