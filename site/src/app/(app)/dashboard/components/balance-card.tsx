import Image from "next/image";
import { Clock } from "lucide-react";

import { stripe } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/server/db";

import { BalanceCardActions } from "./balance-card-actions";

type BalanceState = {
  authorized: boolean;
  amountCents: number;
  currency: string;
};

async function loadBalanceState(userId: string): Promise<BalanceState> {
  const fallback: BalanceState = {
    authorized: false,
    amountCents: 0,
    currency: "usd",
  };

  const profile = await db.profile.findUnique({
    where: { id: userId },
    select: { stripeAccountId: true },
  });

  if (!profile?.stripeAccountId) return fallback;

  try {
    const account = await stripe.accounts.retrieve(profile.stripeAccountId);
    const authorized = Boolean(
      account.details_submitted &&
        account.charges_enabled &&
        account.payouts_enabled,
    );
    if (!authorized) return fallback;

    const balance = await stripe.balance.retrieve(undefined, {
      stripeAccount: profile.stripeAccountId,
    });
    const primary = balance.available[0];
    return {
      authorized: true,
      amountCents: primary?.amount ?? 0,
      currency: primary?.currency ?? "usd",
    };
  } catch (err) {
    console.error("BalanceCard: Stripe lookup failed", err);
    return fallback;
  }
}

function formatBalance(amountCents: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(amountCents / 100);
}

export async function BalanceCard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { authorized, amountCents, currency } = await loadBalanceState(user.id);
  const formatted = formatBalance(amountCents, currency);

  return (
    <section className="w-full max-w-sm">
      <div className="rounded-3xl bg-white p-3 ring-1 ring-neutral-200">
        <div className="relative flex h-44 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-white via-cyan-50 to-blue-50 p-5 ring-1 ring-cyan-100/60">
          <div className="flex items-start justify-between">
            <Image
              src="/logo.png"
              alt=""
              width={20}
              height={20}
              className="size-5 opacity-60"
            />
            <div className="flex -space-x-1.5">
              <span className="size-3.5 rounded-full bg-neutral-200" />
              <span className="size-3.5 rounded-full bg-neutral-300" />
            </div>
          </div>
          <div>
            <div className="text-[10px] font-medium tracking-[0.18em] text-neutral-400 uppercase">
              Balance
            </div>
            <div className="mt-1 font-display text-4xl font-medium tracking-tight text-neutral-900">
              {formatted}
            </div>
          </div>
        </div>

        <div className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-700">
          <Clock className="size-3.5 text-neutral-500" />
          Payout History
        </div>

        <BalanceCardActions authorized={authorized} />

        <p className="mt-2 text-center text-xs text-neutral-400">
          {authorized
            ? amountCents === 0
              ? "You have no money to withdraw"
              : "Available to withdraw"
            : "Connect Stripe to start receiving payments"}
        </p>
      </div>
    </section>
  );
}
