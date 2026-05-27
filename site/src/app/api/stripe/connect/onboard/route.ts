import { NextResponse } from "next/server";

import { env } from "@/env";
import { stripe } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/server/db";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const profile = await db.profile.findUnique({
      where: { id: user.id },
      select: { stripeAccountId: true },
    });

    // Reuse the stored Stripe account so repeated clicks never create
    // duplicate Connect accounts for the same user.
    let accountId = profile?.stripeAccountId ?? null;
    if (!accountId) {
      const account = await stripe.accounts.create({
        type: "express",
        country: "US",
        email: user.email ?? undefined,
      });
      accountId = account.id;
      await db.profile.update({
        where: { id: user.id },
        data: { stripeAccountId: accountId },
      });
    }

    // Account Links are single-use; mint a fresh one for every connect click.
    const link = await stripe.accountLinks.create({
      account: accountId,
      type: "account_onboarding",
      refresh_url: `${env.NEXT_PUBLIC_SITE_URL}/api/stripe/connect/refresh`,
      return_url: `${env.NEXT_PUBLIC_SITE_URL}/dashboard/integrations?stripe=connected`,
    });

    return NextResponse.json({ url: link.url });
  } catch (err) {
    console.error("POST /api/stripe/connect/onboard failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
