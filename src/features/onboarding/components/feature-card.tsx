import type { LucideIcon } from "lucide-react";
import React, { type JSX } from "react";

export interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
}: FeatureCardProps): JSX.Element {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border/60 bg-card/80 p-3.5 shadow-2xs">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
        <Icon className="size-4" />
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-xs font-medium text-foreground">{title}</span>
        <span className="text-[11px] text-muted-foreground leading-normal">
          {description}
        </span>
      </div>
    </div>
  );
}
