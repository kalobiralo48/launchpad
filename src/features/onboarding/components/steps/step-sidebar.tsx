"use client";

import {
  CommandIcon,
  LayoutGridIcon,
  PanelLeftCloseIcon,
  PinIcon,
} from "lucide-react";
import React, { type JSX } from "react";

import { FeatureCard } from "../feature-card";

const sidebarHighlights = [
  {
    icon: PanelLeftCloseIcon,
    title: "Collapsible Rail & Compact Modes",
    description:
      "Dynamically expands on hover or persists as a sleek icon rail to maximize screen real estate.",
  },
  {
    icon: LayoutGridIcon,
    title: "Grouped Domain Navigation",
    description:
      "Organized by functional domains (Analytics, CMS, Settings, API Keys) with badge indicators.",
  },
  {
    icon: PinIcon,
    title: "Pinned Quick Shortcuts",
    description:
      "Allows end-users to pin their most frequent pages directly to the top of the navigation stack.",
  },
  {
    icon: CommandIcon,
    title: "Command Palette Integration",
    description:
      "Press ⌘K / Ctrl+K anywhere to jump instantly to any route, action, or document.",
  },
];

export function StepSidebar(): JSX.Element {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-foreground">
          Customizable Sidebar Engine
        </span>
        <p className="text-xs text-muted-foreground leading-relaxed">
          The dashboard comes equipped with an enterprise-ready navigation sidebar built for scale and ergonomics.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {sidebarHighlights.map((item) => (
          <FeatureCard
            key={item.title}
            icon={item.icon}
            title={item.title}
            description={item.description}
          />
        ))}
      </div>
    </div>
  );
}
