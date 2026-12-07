"use client";

import type { Editor } from "@tiptap/react";
import { GripVerticalIcon, PlusIcon } from "lucide-react";
import React, { useEffect, useState } from "react";

export function NotionBlockHandle({ editor }: { editor: Editor | null }): React.JSX.Element | null {
  const [handlePosition, setHandlePosition] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    if (!editor) {
      return undefined;
    }

    const editorElement = editor.view.dom;

    const handleMouseMove = (event: MouseEvent): void => {
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (!target || !editorElement.contains(target)) {
        return;
      }

      let block: HTMLElement = target;
      while (block.parentElement && block.parentElement !== editorElement) {
        block = block.parentElement;
      }

      if (block.parentElement === editorElement) {
        const rect = block.getBoundingClientRect();
        const editorRect = editorElement.getBoundingClientRect();

        setHandlePosition({
          top: rect.top - editorRect.top + editorElement.offsetTop + 4,
          left: Math.max(0, editorElement.offsetLeft - 32),
        });
      }
    };

    editorElement.addEventListener("mousemove", handleMouseMove);

    return () => {
      editorElement.removeEventListener("mousemove", handleMouseMove);
    };
  }, [editor]);

  if (!editor || !handlePosition) {
    return null;
  }

  return (
    <div
      style={{
        top: `${handlePosition.top}px`,
        left: `${handlePosition.left}px`,
      }}
      className="absolute z-20 hidden md:flex items-center gap-0.5 transition-all duration-150"
    >
      <button
        type="button"
        aria-label="Add block below"
        onClick={() => {
          editor.chain().focus().insertContent("<p></p>").run();
        }}
        className="flex size-5 items-center justify-center rounded text-muted-foreground/60 hover:bg-muted hover:text-foreground cursor-pointer transition-colors"
      >
        <PlusIcon className="size-3.5" />
      </button>

      <div
        draggable
        title="Drag to reorder or click"
        className="flex size-5 items-center justify-center rounded text-muted-foreground/60 hover:bg-muted hover:text-foreground cursor-grab active:cursor-grabbing transition-colors"
      >
        <GripVerticalIcon className="size-3.5" />
      </div>
    </div>
  );
}
