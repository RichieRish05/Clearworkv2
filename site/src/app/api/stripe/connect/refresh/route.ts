import { NextResponse } from "next/server";

import { env } from "@/env";
import { stripe } from "@/lib/stripe/server";
import { getCurrentUser } from "@/lib/supabase/server";
import { db } from "@/server/db";

// Stripe redirects the user here when an Account Link expires or is revisited.
// Mint a fresh Account Link for the user's existing connected account and
// 302 them into it so onboarding can resume without a dead end.
export async function GET() {
  // This route is not under /dashboard so proxy.ts doesn't gate it — the
  // inline check is load-bearing for users with stale/missing sessions.
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(`${env.NEXT_PUBLIC_SITE_URL}/auth/login`);
  }

  try {
    const profile = await db.profile.findUnique({
      where: { id: user.id },
      select: { stripeAccountId: true },
    });
    if (!profile?.stripeAccountId) {
      return NextResponse.redirect(
        `${env.NEXT_PUBLIC_SITE_URL}/dashboard?stripe=error`,
      );
    }

    const link = await stripe.accountLinks.create({
      account: profile.stripeAccountId,
      type: "account_onboarding",
      refresh_url: `${env.NEXT_PUBLIC_SITE_URL}/api/stripe/connect/refresh`,
      return_url: `${env.NEXT_PUBLIC_SITE_URL}/dashboard?stripe=connected`,
    });

    return NextResponse.redirect(link.url);
  } catch (err) {
    console.error("GET /api/stripe/connect/refresh failed:", err);
    return NextResponse.redirect(
      `${env.NEXT_PUBLIC_SITE_URL}/dashboard?stripe=error`,
    );
  }
}
