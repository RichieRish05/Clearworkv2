import { NextResponse } from "next/server";

import { env } from "@/env";
import { stripe } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/server/db";

// Stripe redirects the user here when an Account Link expires or is revisited.
// Mint a fresh Account Link for the user's existing connected account and
// 302 them into it so onboarding can resume without a dead end.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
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
        `${env.NEXT_PUBLIC_SITE_URL}/dashboard/integrations?stripe=error`,
      );
    }

    const link = await stripe.accountLinks.create({
      account: profile.stripeAccountId,
      type: "account_onboarding",
      refresh_url: `${env.NEXT_PUBLIC_SITE_URL}/api/stripe/connect/refresh`,
      return_url: `${env.NEXT_PUBLIC_SITE_URL}/dashboard/integrations?stripe=connected`,
    });

    return NextResponse.redirect(link.url);
  } catch (err) {
    console.error("GET /api/stripe/connect/refresh failed:", err);
    return NextResponse.redirect(
      `${env.NEXT_PUBLIC_SITE_URL}/dashboard/integrations?stripe=error`,
    );
  }
}
