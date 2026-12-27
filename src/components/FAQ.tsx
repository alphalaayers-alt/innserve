"use client";

import { useState } from "react";

const faqs = [
  {
    q: "Is InnServe only a billing app?",
    a: "No. Manage tables, QR orders, kitchen tickets, shifts and customer profiles, then review sales and staff performance.",
  },
  {
    q: "How does table ordering work?",
    a: "Guests scan the table’s QR code, add items to their cart and place an order. They can track progress, call a waiter and request the bill from the same menu.",
  },
  {
    q: "Can a bar price different pours?",
    a: "Yes. Set prices for single and double pegs, half and full bottles and beverage combos. Apply food and drink discounts separately.",
  },
  {
    q: "Can guests split a payment?",
    a: "Yes. Combine cash, UPI, cards or online payments on one bill. Staff can also split or merge orders before checkout.",
  },
  {
    q: "How can I review a shift?",
    a: "Compare scheduled and worked time with attendance, orders handled, sales and average bills. Check kitchen delays and how long ready dishes waited for service.",
  },
  {
    q: "Does a sale automatically update stock?",
    a: "Recipe deductions, stock alerts and supplier purchases are planned. The proposed workflow will deduct ingredients after payment and suggest a purchase for manager approval when stock runs low.",
  },
  {
    q: "How is pricing structured?",
    a: "Plans are billed per outlet, monthly or yearly. Hardware and payment gateway fees are separate, and GST is extra.",
  },
];

export function FAQList({ expanded }: { expanded: boolean }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="w-[780px]">
      {faqs.map(({ q, a }, index) => {
        const visible = expanded || index === open;
        return (
          <div className="border border-[var(--line)] bg-[var(--surface)] p-5" key={q}>
            <button
              className="flex w-full items-center justify-between gap-3 text-left font-ui text-[17px] font-semibold"
              aria-expanded={visible}
              disabled={expanded}
              onClick={() => setOpen(visible ? -1 : index)}
            >
              {q}
              <span aria-hidden className="shrink-0 text-2xl text-lime">{visible ? "−" : "+"}</span>
            </button>
            {visible && <p className="mt-2.5 max-w-[710px] text-[15px] leading-[1.45] text-[color:var(--muted)]">{a}</p>}
          </div>
        );
      })}
    </div>
  );
}
