import { NextResponse } from "next/server";

import { stripe } from "@/lib/stripe/server";
import { getCurrentUser } from "@/lib/supabase/server";
import { db } from "@/server/db";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const profile = await db.profile.findUnique({
      where: { id: user.id },
      select: { stripeAccountId: true },
    });

    if (!profile?.stripeAccountId) {
      return NextResponse.json(
        { error: "no_stripe_account" },
        { status: 400 },
      );
    }

    // Login links are single-use and short-lived; mint a fresh one per click.
    const link = await stripe.accounts.createLoginLink(profile.stripeAccountId);

    return NextResponse.json({ url: link.url });
  } catch (err) {
    console.error("POST /api/stripe/connect/login failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
