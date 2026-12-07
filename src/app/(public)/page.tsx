import type { JSX } from "react";

import { HeroAuthCta } from "@/features/auth/components/hero-auth-cta";
import { AnimatedContainer } from "@/shared/components/ui/animated-container";
import { LandingOrbitSvg } from "@/shared/components/ui/landing-orbit-svg";

const TRUST_HIGHLIGHTS = [
  "SEO-ready",
  "Database included",
  "Deploy anywhere",
  "Feature-based structure",
];

export default function Home(): JSX.Element {
  return (
    <section className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-x-hidden bg-background px-4 pt-20 pb-6 sm:px-6 sm:pt-24 sm:pb-8">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center text-center">
        <AnimatedContainer preset="fadeUp" className="max-w-2xl px-1">
          <h1 className="font-secondary text-3xl font-bold tracking-tight leading-[1.08] text-foreground sm:text-5xl md:text-[56px] lg:text-[62px]">
            Ship your <span className="text-primary">next idea</span>
            <span className="text-amber-500">.</span>
          </h1>

          <p className="mx-auto font-heading mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base md:text-[17px]">
            A production-ready Next.js starter kit with everything you need
            <br className="hidden sm:inline" /> to build, launch and scale your product — faster.
          </p>

          <div className="mt-6 flex justify-center sm:mt-7">
            <HeroAuthCta />
          </div>
        </AnimatedContainer>

        <AnimatedContainer
          preset="fadeUp"
          delay={0.14}
          className="mt-3 w-full max-w-230 sm:mt-2"
        >
          <LandingOrbitSvg />
        </AnimatedContainer>
      </div>

      <footer className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 px-2 text-center text-[11px] font-medium text-muted-foreground sm:mt-2 sm:gap-x-3 sm:text-xs">
        {TRUST_HIGHLIGHTS.map((item, idx) => (
          <span key={item} className="inline-flex font-secondary items-center gap-2.5 sm:gap-3">
            {idx > 0 ? <span aria-hidden="true">·</span> : null}
            <span>{item}</span>
          </span>
        ))}
      </footer>
    </section>
  );
}
