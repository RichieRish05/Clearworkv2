import { type NextRequest, NextResponse } from "next/server";

import { env } from "@/env";
import { stripe } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/server/db";

const RETURN_URL = `${env.NEXT_PUBLIC_SITE_URL}/dashboard/integrations?stripe=connected`;
const REFRESH_URL = `${env.NEXT_PUBLIC_SITE_URL}/api/stripe/connect/onboard?refresh=1`;

async function getOrCreateAccount(
  userId: string,
  email: string | null,
): Promise<string> {
  const profile = await db.profile.findUnique({
    where: { id: userId },
    select: { stripeAccountId: true },
  });

  if (profile?.stripeAccountId) return profile.stripeAccountId;

  const account = await stripe.accounts.create({
    type: "express",
    email: email ?? undefined,
    capabilities: {
      card_payments: { requested: true },
      transfers: { requested: true },
    },
  });

  await db.profile.update({
    where: { id: userId },
    data: { stripeAccountId: account.id },
  });

  return account.id;
}

function newAccountLink(accountId: string) {
  return stripe.accountLinks.create({
    account: accountId,
    type: "account_onboarding",
    return_url: RETURN_URL,
    refresh_url: REFRESH_URL,
  });
}

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const accountId = await getOrCreateAccount(user.id, user.email ?? null);
    const link = await newAccountLink(accountId);
    return NextResponse.json({ url: link.url });
  } catch (err) {
    console.error("POST /api/stripe/connect/onboard failed:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

// Stripe calls this URL when an account link expires mid-onboarding. Issue a
// fresh link and 302 to it so the user resumes in one hop without bouncing
// through the SPA.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("refresh") !== "1") {
    return NextResponse.json({ error: "method_not_allowed" }, { status: 405 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(
      new URL("/auth/login", env.NEXT_PUBLIC_SITE_URL),
    );
  }

  try {
    const profile = await db.profile.findUnique({
      where: { id: user.id },
      select: { stripeAccountId: true },
    });
    if (!profile?.stripeAccountId) {
      return NextResponse.redirect(
        new URL("/dashboard/integrations", env.NEXT_PUBLIC_SITE_URL),
      );
    }
    const link = await newAccountLink(profile.stripeAccountId);
    return NextResponse.redirect(link.url);
  } catch (err) {
    console.error("GET /api/stripe/connect/onboard?refresh=1 failed:", err);
    return NextResponse.redirect(
      new URL(
        "/dashboard/integrations?stripe=error",
        env.NEXT_PUBLIC_SITE_URL,
      ),
    );
  }
}
