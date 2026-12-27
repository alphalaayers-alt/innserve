"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DemoRequestButton } from "./DemoRequestButton";

gsap.registerPlugin(useGSAP);

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-in", {
          y: 18,
          autoAlpha: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power2.out",
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} className="pt-20 pb-8 sm:pt-28">
      <div className="grid w-full items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-12">
        <div className="text-center lg:text-left">
          <h1 className="hero-in font-[family-name:var(--font-jakarta)] text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[44px]">
            A restaurant <span className="text-[#8bff00]">POS</span> That just
            works.
          </h1>
          <p className="hero-in mx-auto mt-5 max-w-[480px] text-[16px] leading-7 text-white/55 lg:mx-0">
            Handle billing, stock, and orders from one system. Made for cafes,
            QSRs, bars, and cloud kitchens.
          </p>
          <div className="hero-in mt-6 flex items-center justify-center gap-3 text-[13px] text-white/55 lg:justify-start">
            <span
              className="text-[16px] tracking-[0.12em] text-[#8bff00]"
              aria-label="5 out of 5 stars"
            >
              ★★★★★
            </span>
            <span>5.0 rating</span>
            <span className="text-white/30">Trusted by restaurant teams</span>
          </div>
          <div className="hero-in mt-8 flex items-center justify-center md:hidden lg:justify-start">
            <DemoRequestButton label="Demo request" />
          </div>
        </div>

        <div className="hero-in w-full">
          <div className="relative h-auto w-full overflow-hidden">
            <Image
              src="/dashboard.png"
              alt="InnServe dashboard"
              width={1920}
              height={1080}
              priority
              sizes="100vw"
              unoptimized
              className="mx-auto block h-auto w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
