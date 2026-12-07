import type { JSX } from "react";

function OrbitingBadges(): JSX.Element {
  return (
    <g className="orbit-cw-slow">
      <g transform="translate(344, 140)">
        <g className="orbit-ccw-slow">
          <circle
            cx="0"
            cy="0"
            r="25"
            fill="var(--card)"
            filter="url(#badge-shadow)"
            stroke="var(--border)"
            strokeWidth="1"
          />
          <g
            stroke="var(--primary)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          >
            <polyline points="-6,-4 -10,0 -6,4" />
            <polyline points="6,-4 10,0 6,4" />
            <line x1="2.5" y1="-6" x2="-2.5" y2="6" />
          </g>
        </g>
      </g>

      <g transform="translate(532, 260)">
        <g className="orbit-ccw-slow">
          <circle
            cx="0"
            cy="0"
            r="25"
            fill="var(--card)"
            filter="url(#badge-shadow)"
            stroke="var(--border)"
            strokeWidth="1"
          />
          <g stroke="var(--primary)" strokeWidth="1.7" fill="none">
            <rect x="-9" y="-7.5" width="18" height="15" rx="2.5" />
            <line x1="-9" y1="-2.5" x2="9" y2="-2.5" />
            <circle cx="-5.5" cy="-5" r="0.8" fill="var(--primary)" stroke="none" />
            <circle cx="-3" cy="-5" r="0.8" fill="var(--primary)" stroke="none" />
          </g>
        </g>
      </g>

      <g transform="translate(324, 368)">
        <g className="orbit-ccw-slow">
          <circle
            cx="0"
            cy="0"
            r="25"
            fill="var(--card)"
            filter="url(#badge-shadow)"
            stroke="var(--border)"
            strokeWidth="1"
          />
          <g stroke="var(--primary)" strokeWidth="1.7" fill="none">
            <ellipse cx="0" cy="-6" rx="8.5" ry="3.2" />
            <path d="M -8.5,-6 L -8.5,0 C -8.5,1.8 -4.7,3.2 0,3.2 C 4.7,3.2 8.5,1.8 8.5,0 L 8.5,-6" />
            <path d="M -8.5,0 L -8.5,6 C -8.5,7.8 -4.7,9.2 0,9.2 C 4.7,9.2 8.5,7.8 8.5,6 L 8.5,0" />
          </g>
        </g>
      </g>
    </g>
  );
}

function OrbitLabels(): JSX.Element {
  return (
    <g className="font-heading text-[11.5px] font-medium" fill="var(--muted-foreground)">
      <g className="orbit-label-1">
        <text x="234" y="152" textAnchor="end">
          Fast setup
        </text>
        <circle cx="246" cy="148" r="2.8" fill="#FDE047" />
      </g>

      <g className="orbit-label-2">
        <text x="234" y="352" textAnchor="end">
          Passkeys + 2FA
        </text>
        <circle cx="246" cy="348" r="3" fill="var(--primary)" opacity="0.7" />
      </g>

      <g className="orbit-label-3">
        <circle cx="554" cy="148" r="2.8" fill="var(--primary)" />
        <text x="566" y="152" textAnchor="start">
          AI-agent ready
        </text>
      </g>

      <g className="orbit-label-4">
        <circle cx="554" cy="348" r="2.8" fill="#FBBF24" />
        <text x="566" y="352" textAnchor="start">
          Email + PWA
        </text>
      </g>
    </g>
  );
}

export function LandingOrbitSvg(): JSX.Element {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="75 45 650 430"
      className="mx-auto h-auto w-full max-w-230  select-none"
      role="img"
      aria-label="Launchpad architecture orbit diagram"
    >
      <defs>
        <filter id="core-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow
            dx="0"
            dy="14"
            stdDeviation="18"
            floodColor="var(--primary)"
            floodOpacity="0.32"
          />
        </filter>
        <filter id="badge-shadow" x="-35%" y="-35%" width="170%" height="170%">
          <feDropShadow
            dx="0"
            dy="8"
            stdDeviation="10"
            floodColor="var(--foreground)"
            floodOpacity="0.08"
          />
        </filter>

        <radialGradient id="core-grad" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="color-mix(in oklch, var(--primary) 72%, white)" />
          <stop offset="55%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="color-mix(in oklch, var(--primary) 80%, black)" />
        </radialGradient>

        <linearGradient id="rim-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--primary-foreground)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="var(--primary-foreground)" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="orbit-fade" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--border)" stopOpacity="0.2" />
          <stop offset="50%" stopColor="var(--border)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--border)" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      <circle cx="400" cy="260" r="160" fill="var(--primary)" opacity="0.045" />
      <circle cx="400" cy="260" r="182" fill="none" stroke="url(#orbit-fade)" strokeWidth="1.2" />
      <circle cx="400" cy="260" r="132" fill="none" stroke="var(--border)" strokeWidth="1.3" />

      <g className="orbit-ccw-outer">
        <circle cx="545" cy="148" r="2.8" fill="var(--primary)" opacity="0.85" />
        <circle cx="568" cy="328" r="3" fill="#FBBF24" />
        <circle cx="242" cy="348" r="3" fill="var(--primary)" opacity="0.85" />
        <circle cx="268" cy="134" r="2.5" fill="#F59E0B" />
      </g>

      <g className="orbit-cw-medium">
        <circle cx="268" cy="260" r="5" fill="var(--primary)" className="orbit-pulse-dot" />
        <circle cx="268" cy="260" r="8.5" fill="var(--primary)" opacity="0.18" />

        <circle cx="400" cy="392" r="5.5" fill="var(--primary)" className="orbit-pulse-dot" />
        <circle cx="400" cy="392" r="9.5" fill="var(--primary)" opacity="0.18" />

        <circle cx="493" cy="167" r="3.5" fill="var(--primary)" opacity="0.55" />
      </g>

      <OrbitingBadges />

      <g className="orbit-pulse-core">
        <circle cx="400" cy="260" r="88" fill="var(--primary)" opacity="0.08" />
        <circle cx="400" cy="260" r="78" fill="url(#core-grad)" filter="url(#core-glow)" />
        <circle cx="400" cy="260" r="77" fill="none" stroke="url(#rim-grad)" strokeWidth="1.5" />

        <g transform="translate(400, 260)">
          <path d="M -13,11 L -4,-11 L 3,-11 L -6,11 Z" fill="var(--primary-foreground)" />
          <path
            d="M 1,11 L 10,-11 L 17,-11 L 8,11 Z"
            fill="var(--primary-foreground)"
            opacity="0.65"
          />
        </g>
      </g>

      <OrbitLabels />
    </svg>
  );
}

