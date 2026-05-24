import Stripe from "stripe";

import { env } from "@/env";

declare global {
  // eslint-disable-next-line no-var
  var stripeClient: Stripe | undefined;
}

export const stripe =
  globalThis.stripeClient ??
  (globalThis.stripeClient = new Stripe(env.STRIPE_SECRET_KEY));
