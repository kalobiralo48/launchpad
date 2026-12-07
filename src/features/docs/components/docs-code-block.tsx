"use client";

import { CheckIcon, CopyIcon, TerminalIcon } from "lucide-react";
import { useState, type JSX } from "react";

import type { HighlightedLine } from "../utils/highlight-code";

interface DocsCodeBlockProps {
  code: string;
  language: string;
  filename?: string;
  lines?: HighlightedLine[];
}

function getTokenStyle(
  color?: string,
  fontStyle?: number,
): React.CSSProperties | undefined {
  if (!color && !fontStyle) {
    return undefined;
  }
  return {
    color,
    fontStyle: fontStyle === 1 ? "italic" : undefined,
    fontWeight: fontStyle === 2 ? 600 : undefined,
  };
}

export function DocsCodeBlock({
  code,
  language,
  filename,
  lines,
}: DocsCodeBlockProps): JSX.Element {
  const [copied, setCopied] = useState(false);

  const handleCopy = (): void => {
    void navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    });
  };

  return (
    <div className="group my-5 overflow-hidden rounded-2xl border border-border/70 bg-zinc-950/90 text-zinc-100 shadow-sm">
      <div className="flex items-center justify-between border-b border-zinc-800/90 bg-zinc-950/90 px-4 py-2.5 text-xs text-zinc-400">
        <div className="flex items-center gap-2 font-mono">
          <TerminalIcon className="size-3.5 text-zinc-500" />
          <span className="text-zinc-200">{filename ?? (language || "code")}</span>
          {filename && language ? (
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] uppercase text-zinc-400">
              {language}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
        >
          {copied ? (
            <>
              <CheckIcon className="size-3 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <CopyIcon className="size-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-zinc-100">
        {lines ? (
          <code className="block">
            {lines.map((line) => (
              <span key={line.key} className="block min-h-[1.5em]">
                {line.tokens.length > 0 ? (
                  line.tokens.map((token) => (
                    <span
                      key={token.key}
                      style={getTokenStyle(token.color, token.fontStyle)}
                    >
                      {token.content}
                    </span>
                  ))
                ) : (
                  "\n"
                )}
              </span>
            ))}
          </code>
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </div>
  );
}
