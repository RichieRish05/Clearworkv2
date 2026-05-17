import Link from "next/link";

const plans = [
  {
    name: "Solo",
    price: "$0",
    cadence: "free forever",
    description: "For new freelancers finding their feet.",
    features: ["Up to 3 clients", "Invoices & payments", "Basic projects"],
    cta: "Start free",
  },
  {
    name: "Studio",
    price: "$12",
    cadence: "per month",
    description: "When the work picks up and you need structure.",
    features: [
      "Unlimited clients",
      "Recurring invoices",
      "Project templates",
      "Priority support",
    ],
    cta: "Choose Studio",
    featured: true,
  },
  {
    name: "Agency",
    price: "$32",
    cadence: "per month",
    description: "For small teams running multiple engagements.",
    features: ["Everything in Studio", "Team seats", "Custom branding"],
    cta: "Choose Agency",
  },
];

export function Pricing() {
  return (
    <section
      id="pricing"
      className="border-t border-neutral-200/70 bg-neutral-50/40"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-[32px] leading-tight font-semibold tracking-tight text-neutral-950 md:text-[40px]">
            Simple pricing
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">
            Pick a plan. Cancel anytime.
          </p>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={
                "flex flex-col rounded-2xl border bg-white p-7 transition-colors " +
                (plan.featured
                  ? "border-neutral-950"
                  : "border-neutral-200/80 hover:border-neutral-300")
              }
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold tracking-tight text-neutral-950">
                  {plan.name}
                </h3>
                {plan.featured ? (
                  <span className="rounded-full bg-neutral-950 px-2.5 py-0.5 text-[10.5px] font-medium tracking-tight text-white">
                    Popular
                  </span>
                ) : null}
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-neutral-600">
                {plan.description}
              </p>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-[36px] leading-none font-semibold tracking-tight text-neutral-950">
                  {plan.price}
                </span>
                <span className="text-[12.5px] text-neutral-500">
                  / {plan.cadence}
                </span>
              </div>

              <ul className="mt-6 space-y-2.5 text-[13.5px] text-neutral-700">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span
                      aria-hidden
                      className="mt-1.75 inline-block h-1 w-1 rounded-full bg-neutral-400"
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href="/auth/signup"
                className={
                  "mt-8 inline-flex h-10 items-center justify-center rounded-full px-4 text-[13.5px] font-medium transition-colors " +
                  (plan.featured
                    ? "bg-neutral-950 text-white hover:bg-neutral-800"
                    : "border border-neutral-200 text-neutral-800 hover:border-neutral-300 hover:bg-neutral-50")
                }
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
