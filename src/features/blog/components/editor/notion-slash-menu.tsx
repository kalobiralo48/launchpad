"use client";

import {
  CheckSquareIcon,
  CodeIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  ImageIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  PilcrowIcon,
  QuoteIcon,
} from "lucide-react";
import React, { useEffect, useRef } from "react";

import { cn } from "@/shared/lib/utils";

import type { SlashCommandItem, SlashSuggestionState } from "./slash-command-extension";

function getCommandIcon(name: string): React.JSX.Element {
  const iconProps = { className: "size-4 text-foreground/80 shrink-0" };
  switch (name) {
    case "Heading1":
      return <Heading1Icon {...iconProps} />;
    case "Heading2":
      return <Heading2Icon {...iconProps} />;
    case "Heading3":
      return <Heading3Icon {...iconProps} />;
    case "List":
      return <ListIcon {...iconProps} />;
    case "ListOrdered":
      return <ListOrderedIcon {...iconProps} />;
    case "CheckSquare":
      return <CheckSquareIcon {...iconProps} />;
    case "Quote":
      return <QuoteIcon {...iconProps} />;
    case "Code":
      return <CodeIcon {...iconProps} />;
    case "Minus":
      return <MinusIcon {...iconProps} />;
    case "Image":
      return <ImageIcon {...iconProps} />;
    default:
      return <PilcrowIcon {...iconProps} />;
  }
}

export function NotionSlashMenu({
  state,
  onSelect,
}: {
  state: SlashSuggestionState;
  onSelect: (item: SlashCommandItem) => void;
}): React.JSX.Element | null {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (state.isOpen && containerRef.current) {
      const activeElement = containerRef.current.children[state.selectedIndex];
      if (activeElement instanceof HTMLElement) {
        activeElement.scrollIntoView({ block: "nearest" });
      }
    }
  }, [state.isOpen, state.selectedIndex]);

  if (!state.isOpen || state.items.length === 0 || !state.rect) {
    return null;
  }

  const { top, left } = state.rect;

  return (
    <div
      ref={containerRef}
      style={{
        top: `${top + 24}px`,
        left: `${Math.max(16, left)}px`,
      }}
      className="fixed z-50 max-h-80 w-72 overflow-y-auto rounded-xl border border-border bg-popover/95 p-1.5 shadow-xl backdrop-blur-md transition-all animate-in fade-in-0 zoom-in-95"
    >
      <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground select-none">
        Basic Blocks
      </div>

      {state.items.map((item, index) => {
        const isSelected = index === state.selectedIndex;
        return (
          <button
            key={item.title}
            type="button"
            onClick={() => { onSelect(item); }}
            className={cn(
              "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer",
              isSelected ? "bg-accent text-accent-foreground" : "hover:bg-muted text-foreground",
            )}
          >
            <div className="flex size-7 items-center justify-center rounded-md border border-border/60 bg-background/80 shrink-0 mt-0.5">
              {getCommandIcon(item.icon)}
            </div>
            <div className="flex-1 overflow-hidden">
              <span className="block font-medium truncate">{item.title}</span>
              <span className="block text-[11px] text-muted-foreground truncate">{item.description}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
