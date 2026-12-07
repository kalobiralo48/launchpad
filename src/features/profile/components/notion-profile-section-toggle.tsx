"use client";

import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";
import React, { useState } from "react";

import { cn } from "@/shared/lib/utils";

interface NotionProfileSectionToggleProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function NotionProfileSectionToggle({
  title,
  defaultOpen = true,
  children,
  className,
}: NotionProfileSectionToggleProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={cn("space-y-3", className)}>
      <button
        type="button"
        onClick={() => { setIsOpen((prev) => !prev); }}
        aria-expanded={isOpen}
        className="flex items-center gap-1.5 text-sm font-semibold tracking-tight text-foreground hover:text-muted-foreground transition-colors group cursor-pointer w-full text-left select-none py-1"
      >
        <span className="flex size-5 items-center justify-center text-muted-foreground group-hover:text-foreground transition-transform">
          {isOpen ? (
            <ChevronDownIcon className="size-4" />
          ) : (
            <ChevronRightIcon className="size-4" />
          )}
        </span>
        <span>{title}</span>
      </button>

      {isOpen ? <div className="pl-6 space-y-3">{children}</div> : null}
    </div>
  );
}
