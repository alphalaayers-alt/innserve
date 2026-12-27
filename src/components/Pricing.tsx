"use client";

import { useState } from "react";
import Link from "next/link";

const plans = [
  {
    name: "Basic",
    monthlyPrice: "₹1,499",
    yearlyPrice: "₹5,999",
    blurb: "For a single counter that needs clean, fast billing.",
    period: "/ outlet",
    features: [
      "POS billing & tables",
      "Offline mode",
      "Digital bills",
      "Basic daily reports",
      "1 outlet, 2 users",
    ],
    cta: "Start with Basic",
    href: "/signup",
    featured: false,
  },
  {
    name: "Advance",
    monthlyPrice: "₹1,499",
    yearlyPrice: "₹11,999",
    blurb: "For busy floors that need stock, QR, and kitchen in sync.",
    period: "/ outlet",
    features: [
      "Everything in Basic",
      "Inventory & recipes",
      "Kitchen display / KOT",
      "QR & aggregator orders",
      "WhatsApp CRM",
      "Unlimited users",
    ],
    cta: "Choose Advance",
    href: "/signup",
    featured: true,
  },
];

export function Pricing() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">(
    "monthly"
  );

  return (
    <section
      id="pricing"
      className="scroll-mt-24 overflow-hidden border-y border-white/[0.08] bg-[#080808] px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] text-[#8bff00]">Pricing</p>
          <h2 className="mt-2 max-w-md font-[family-name:var(--font-jakarta)] text-[32px] font-semibold tracking-[-0.03em] sm:text-[40px]">
            Simple plans. Per outlet.
          </h2>
        </div>
        <div className="flex flex-col gap-4 sm:items-end">
          <div
            className="inline-flex rounded-lg border border-white/[0.12] p-1"
            role="group"
            aria-label="Billing period"
          >
            <button
              type="button"
              aria-pressed={billingPeriod === "monthly"}
              onClick={() => setBillingPeriod("monthly")}
              className={`rounded-md px-3 py-1.5 text-[13px] transition ${
                billingPeriod === "monthly"
                  ? "bg-white text-black"
                  : "text-white/55 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              aria-pressed={billingPeriod === "yearly"}
              onClick={() => setBillingPeriod("yearly")}
              className={`rounded-md px-3 py-1.5 text-[13px] transition ${
                billingPeriod === "yearly"
                  ? "bg-white text-black"
                  : "text-white/55 hover:text-white"
              }`}
            >
              Yearly
            </button>
          </div>
          <p className="max-w-sm text-[15px] leading-7 text-white/50 sm:text-right">
            Hardware and payment gateway fees are billed separately. GST extra.
          </p>
        </div>
      </div>

      <div className="mt-12 grid border-y border-white/[0.08] lg:grid-cols-2">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className={`flex flex-col border-b p-7 last:border-b-0 sm:p-10 lg:p-14 lg:nth-[2n+2]:border-b-0 lg:nth-[2n+1]:border-r ${
              plan.featured
                ? "border-[#8bff00]/50 bg-[#8bff00]/[0.06]"
                : "border-white/[0.08] bg-[#080808]"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-medium">{plan.name}</h3>
              {plan.featured && (
                <span className="rounded-md bg-[#8bff00] px-2 py-0.5 text-[11px] font-semibold text-black">
                  Popular
                </span>
              )}
            </div>
            <p className="mt-4 font-[family-name:var(--font-jakarta)] text-[36px] font-semibold tracking-tight">
              {billingPeriod === "monthly"
                ? plan.monthlyPrice
                : plan.yearlyPrice}
            </p>
            <p className="text-[13px] text-white/40">
              {plan.period} / {billingPeriod === "monthly" ? "month" : "year"}
            </p>
            <p className="mt-4 text-[14px] leading-6 text-white/50">
              {plan.blurb}
            </p>
            <ul className="mt-6 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex gap-3 text-[14px] text-white/75"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8bff00]" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              href={plan.href}
              className={`mt-8 w-full ${
                plan.featured ? "btn-primary" : "btn-ghost"
              }`}
            >
              {plan.cta}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
