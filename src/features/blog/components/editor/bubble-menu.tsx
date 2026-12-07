"use client";

import type { Editor } from "@tiptap/react";
import {
  BoldIcon,
  CodeIcon,
  Heading2Icon,
  Heading3Icon,
  ItalicIcon,
  LinkIcon,
  StrikethroughIcon,
  UnlinkIcon,
} from "lucide-react";
import React, { useState, type JSX } from "react";

import { cn } from "@/shared/lib/utils";

const BTN_BASE = "flex size-7 items-center justify-center rounded-xs text-xs transition-colors hover:bg-muted";
const ACTIVE_BTN_CLASS = "bg-muted text-foreground font-bold";
const MUTED_BTN_CLASS = "text-muted-foreground";

interface BubbleMenuProps {
  editor: Editor | null;
}

function BubbleLinkInput({
  linkUrl,
  onChangeUrl,
  onApply,
}: {
  linkUrl: string;
  onChangeUrl: (val: string) => void;
  onApply: () => void;
}): JSX.Element {
  return (
    <div className="flex items-center gap-1 border-l border-border/80 pl-1">
      <input
        type="url"
        placeholder="https://example.com"
        aria-label="Link URL"
        value={linkUrl}
        onChange={(e) => {
          onChangeUrl(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onApply();
          }
        }}
        className="h-6 w-36 rounded-xs border border-border bg-background px-1.5 text-[11px] text-foreground outline-none focus:border-foreground"
      />
      <button
        type="button"
        aria-label="Apply link"
        onClick={onApply}
        className="rounded-xs bg-foreground px-2 py-0.5 text-[10px] font-medium text-background"
      >
        Apply
      </button>
    </div>
  );
}

function BubbleFormattingButtons({ editor }: { editor: Editor }): JSX.Element {
  return (
    <>
      <button
        type="button"
        aria-label="Bold text"
        onClick={() => {
          editor.chain().focus().toggleBold().run();
        }}
        className={cn(
          BTN_BASE,
          editor.isActive("bold") ? ACTIVE_BTN_CLASS : MUTED_BTN_CLASS,
        )}
      >
        <BoldIcon className="size-3.5" />
      </button>

      <button
        type="button"
        aria-label="Italic text"
        onClick={() => {
          editor.chain().focus().toggleItalic().run();
        }}
        className={cn(
          BTN_BASE,
          editor.isActive("italic") ? ACTIVE_BTN_CLASS : MUTED_BTN_CLASS,
        )}
      >
        <ItalicIcon className="size-3.5" />
      </button>

      <button
        type="button"
        aria-label="Strikethrough text"
        onClick={() => {
          editor.chain().focus().toggleStrike().run();
        }}
        className={cn(
          BTN_BASE,
          editor.isActive("strike") ? ACTIVE_BTN_CLASS : MUTED_BTN_CLASS,
        )}
      >
        <StrikethroughIcon className="size-3.5" />
      </button>

      <button
        type="button"
        aria-label="Inline code"
        onClick={() => {
          editor.chain().focus().toggleCode().run();
        }}
        className={cn(
          BTN_BASE,
          editor.isActive("code") ? ACTIVE_BTN_CLASS : MUTED_BTN_CLASS,
        )}
      >
        <CodeIcon className="size-3.5" />
      </button>

      <div className="h-4 w-px bg-border/80" />

      <button
        type="button"
        aria-label="Heading 2"
        onClick={() => {
          editor.chain().focus().toggleHeading({ level: 2 }).run();
        }}
        className={cn(
          BTN_BASE,
          editor.isActive("heading", { level: 2 }) ? ACTIVE_BTN_CLASS : MUTED_BTN_CLASS,
        )}
      >
        <Heading2Icon className="size-3.5" />
      </button>

      <button
        type="button"
        aria-label="Heading 3"
        onClick={() => {
          editor.chain().focus().toggleHeading({ level: 3 }).run();
        }}
        className={cn(
          BTN_BASE,
          editor.isActive("heading", { level: 3 }) ? ACTIVE_BTN_CLASS : MUTED_BTN_CLASS,
        )}
      >
        <Heading3Icon className="size-3.5" />
      </button>
    </>
  );
}

export function EditorBubbleMenu({ editor }: BubbleMenuProps): JSX.Element | null {
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  if (!editor) {
    return null;
  }

  const handleSetLink = () => {
    if (!linkUrl.trim()) {
      editor.chain().focus().unsetLink().run();
    } else {
      editor.chain().focus().setLink({ href: linkUrl.trim() }).run();
    }
    setShowLinkInput(false);
    setLinkUrl("");
  };

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-md border border-border/80 bg-card/95 p-1 shadow-md backdrop-blur-sm">
      <BubbleFormattingButtons editor={editor} />

      <div className="h-4 w-px bg-border/80" />

      {editor.isActive("link") ? (
        <button
          type="button"
          aria-label="Remove link"
          onClick={() => {
            editor.chain().focus().unsetLink().run();
          }}
          className={cn(BTN_BASE, "text-destructive hover:bg-destructive/10")}
        >
          <UnlinkIcon className="size-3.5" />
        </button>
      ) : (
        <button
          type="button"
          aria-label="Insert link"
          onClick={() => {
            setShowLinkInput(!showLinkInput);
          }}
          className={cn(
            BTN_BASE,
            showLinkInput ? ACTIVE_BTN_CLASS : MUTED_BTN_CLASS,
          )}
        >
          <LinkIcon className="size-3.5" />
        </button>
      )}

      {showLinkInput ? (
        <BubbleLinkInput
          linkUrl={linkUrl}
          onChangeUrl={setLinkUrl}
          onApply={handleSetLink}
        />
      ) : null}
    </div>
  );
}
