"use client";

import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import type { StripeElementsOptions } from "@stripe/stripe-js";

// Load Stripe with a test publishable key
// In production, this should come from environment variables
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "pk_test_placeholder",
);

export function Providers({
  children,
  clientSecret,
}: {
  children: React.ReactNode;
  clientSecret?: string;
}) {
  const options: StripeElementsOptions = clientSecret
    ? { clientSecret, appearance: { theme: "stripe" } }
    : { appearance: { theme: "stripe" } };

  return (
    <Elements stripe={stripePromise} options={options}>
      {children}
    </Elements>
  );
}
