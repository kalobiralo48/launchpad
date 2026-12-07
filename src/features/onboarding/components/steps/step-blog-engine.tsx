"use client";

import {
  CodeXmlIcon,
  DatabaseIcon,
  FileTextIcon,
  LayersIcon,
} from "lucide-react";
import React, { type JSX } from "react";

import { FeatureCard } from "../feature-card";

const blogFeatures = [
  {
    icon: LayersIcon,
    title: "Block-Based Canvas (Not Just Rich Text)",
    description:
      "Structured document nodes supporting draggable blocks, live callouts, multi-column layouts, and interactive embeds.",
  },
  {
    icon: DatabaseIcon,
    title: "Native PostgreSQL Relational Architecture",
    description:
      "Backed by PostgreSQL with JSONB content tree, relational tagging, version history revisions, and atomic publishing states.",
  },
  {
    icon: CodeXmlIcon,
    title: "Slash Commands & Developer Code Blocks",
    description:
      "Type '/' to summon block menus instantly. Native syntax highlighting, line numbers, and copy actions for over 40 languages.",
  },
  {
    icon: FileTextIcon,
    title: "SEO Engine & OpenGraph Automation",
    description:
      "Built-in canonical URLs, slug generation, reading-time estimation, and relational author metadata.",
  },
];

export function StepBlogEngine(): JSX.Element {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-foreground">
          Advanced PostgreSQL Blog Engine
        </span>
        <p className="text-xs text-muted-foreground leading-relaxed">
          We designed the blogging subsystem for power users — going far beyond standard markdown or vanilla rich-text textareas.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {blogFeatures.map((item) => (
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
