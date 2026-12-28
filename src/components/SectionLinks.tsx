"use client";

import Link from "next/link";
import { useRef, useState } from "react";

export function SectionLinks() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <div className="sections"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        if (event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button ref={toggle} type="button" aria-label="Navigation menu"
        aria-expanded={open} aria-controls="section-links" onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d={open ? "M5 5L19 19M19 5L5 19" : "M3 6H21M3 12H21M3 18H21"} />
        </svg>
      </button>
      <div id="section-links" className="navlinks" onClick={() => setOpen(false)}>
        <a href="#product">Product</a>
        <a href="#solutions">By role</a>
        <a href="#how">How it works</a>
        <Link href="/features">All features</Link>
        <a href="#pricing">Plans</a>
        <a href="#faq">FAQ</a>
      </div>
    </div>
  );
}
