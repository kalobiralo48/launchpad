import React, { type JSX } from "react";

export function OrbitalIdentityBackdrop(): JSX.Element {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Subtle radial glow behind card */}
      <div className="absolute size-[360px] sm:size-[420px] rounded-full bg-radial from-card via-card/60 to-transparent" />

      {/* Orbital rings, arcs, dots, and 4-point star */}
      <svg
        viewBox="0 0 440 380"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative size-[380px] sm:size-[440px] max-w-full overflow-visible"
      >
        {/* Outer & inner concentric rings */}
        <circle
          cx="220"
          cy="190"
          r="158"
          stroke="currentColor"
          strokeOpacity="0.06"
          strokeWidth="1"
        />
        <circle
          cx="220"
          cy="190"
          r="118"
          stroke="currentColor"
          strokeOpacity="0.05"
          strokeWidth="1"
        />

        {/* Lower-right subtle dashed circle */}
        <circle
          cx="332"
          cy="224"
          r="46"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Upper-left amber accent dot */}
        <circle cx="114" cy="86" r="4" fill="#FBBF24" />

        {/* Upper cobalt orbital arc */}
        <path
          d="M 96 156 C 156 96, 316 68, 366 138 C 378 156, 376 176, 362 196"
          stroke="currentColor"
          className="text-primary/80"
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* Lower cobalt orbital arc */}
        <path
          d="M 78 202 C 50 252, 86 302, 166 296 C 248 290, 318 242, 344 202"
          stroke="currentColor"
          className="text-primary/80"
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* Cobalt dot on lower orbital arc */}
        <circle cx="292" cy="252" r="3.5" className="fill-primary" />

        {/* Upper-right 4-point cobalt star with halo */}
        <circle cx="364" cy="64" r="10" className="fill-primary/10" />
        <path
          d="M364 56 L365.7 62.3 L372 64 L365.7 65.7 L364 72 L362.3 65.7 L356 64 L362.3 62.3 Z"
          className="fill-primary"
        />
      </svg>
    </div>
  );
}
