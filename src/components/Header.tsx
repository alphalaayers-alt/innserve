"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DemoRequestModal } from "./DemoRequestModal";
import { Logo } from "./Logo";

const links = [
  { href: "/#product", label: "Product" },
  { href: "/#features", label: "Features" },
  { href: "/#pricing", label: "Pricing" },
];

export function Header() {
  const [menu, setMenu] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [lightMode, setLightMode] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = lightMode ? "light" : "dark";
  }, [lightMode]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-black/80 backdrop-blur-md">
        <div className="flex h-[68px] w-full items-center justify-between px-5 sm:px-8 lg:px-12">
          <Logo />

          <nav className="ml-auto hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[14px] text-white/60 transition hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-8 hidden items-center gap-4 md:flex">
            <button
              type="button"
              className="grid h-9 w-9 place-items-center rounded-md text-white/70 transition hover:bg-white/10 hover:text-white"
              aria-label={
                lightMode ? "Switch to dark mode" : "Switch to light mode"
              }
              onClick={() => setLightMode((mode) => !mode)}
            >
              {lightMode ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  aria-hidden
                >
                  <path
                    d="M21 12.8A8.5 8.5 0 1 1 11.2 3 6.7 6.7 0 0 0 21 12.8Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  aria-hidden
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="btn-primary h-10 rounded-[30px] px-4"
            >
              Start Free Trial
            </button>
          </div>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center md:hidden"
            aria-label="Open menu"
            onClick={() => setMenu((open) => !open)}
          >
            <span className="flex w-[18px] flex-col gap-[5px]">
              <span className="h-px w-full bg-white" />
              <span className="h-px w-full bg-white" />
              <span className="h-px w-full bg-white" />
            </span>
          </button>
        </div>

        {menu && (
          <div className="border-t border-white/[0.08] px-5 py-4 sm:px-8 md:hidden">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-2.5 text-sm text-white/70"
                onClick={() => setMenu(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                className="btn-ghost flex-1"
                aria-label={
                  lightMode ? "Switch to dark mode" : "Switch to light mode"
                }
                onClick={() => setLightMode((mode) => !mode)}
              >
                {lightMode ? "Dark mode" : "Light mode"}
              </button>
              <button
                type="button"
                className="btn-primary flex-1 rounded-[30px]"
                onClick={() => {
                  setMenu(false);
                  setDemoOpen(true);
                }}
              >
                Start Free Trial
              </button>
            </div>
          </div>
        )}
      </header>
      <DemoRequestModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </>
  );
}
