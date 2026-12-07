import {
  AlertTriangleIcon,
  HashIcon,
  InfoIcon,
  LightbulbIcon,
  ShieldAlertIcon,
  SparklesIcon,
} from "lucide-react";
import Link from "next/link";
import type { JSX, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

import type { DocCalloutKind, MarkdownBlock } from "../types/docs";
import { highlightCodeLines, type HighlightedLine } from "../utils/highlight-code";

import { DocsCodeBlock } from "./docs-code-block";

const CALLOUT_STYLES: Record<
  DocCalloutKind,
  { container: string; iconColor: string; Icon: typeof InfoIcon }
> = {
  note: {
    container: "border-blue-500/30 bg-blue-500/5 text-foreground",
    iconColor: "text-blue-500",
    Icon: InfoIcon,
  },
  tip: {
    container: "border-emerald-500/30 bg-emerald-500/5 text-foreground",
    iconColor: "text-emerald-500",
    Icon: LightbulbIcon,
  },
  important: {
    container: "border-primary/35 bg-primary/5 text-foreground",
    iconColor: "text-primary",
    Icon: SparklesIcon,
  },
  warning: {
    container: "border-amber-500/35 bg-amber-500/5 text-foreground",
    iconColor: "text-amber-500",
    Icon: AlertTriangleIcon,
  },
  caution: {
    container: "border-destructive/35 bg-destructive/5 text-foreground",
    iconColor: "text-destructive",
    Icon: ShieldAlertIcon,
  },
};

function getHeadingSizeClass(level: 2 | 3 | 4): string {
  if (level === 2) {
    return "mt-10 mb-3 border-b border-border/60 pb-2 text-2xl font-bold tracking-tight";
  }
  if (level === 3) {
    return "mt-7 mb-2.5 text-lg font-semibold tracking-tight";
  }
  return "mt-5 mb-2 text-base font-semibold";
}

function toKeyedEntries(
  items: string[],
  prefix: string,
): Array<{ key: string; value: string }> {
  const seen = new Map<string, number>();
  return items.map((value) => {
    const count = (seen.get(value) ?? 0) + 1;
    seen.set(value, count);
    return { key: `${prefix}-${value}-${count}`, value };
  });
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokenPattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = toKeyedEntries(text.split(tokenPattern), "inline");

  return parts.map(({ key, value: part }) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={key}
          className="rounded-md border border-border/60 bg-muted/60 px-1.5 py-0.5 font-mono text-[0.84em] text-foreground"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={key} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={key} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch?.[1] && linkMatch[2]) {
      const label = linkMatch[1];
      const href = linkMatch[2];
      if (href.startsWith("/")) {
        return (
          <Link
            key={key}
            href={href}
            className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
        >
          {label}
        </a>
      );
    }

    return part;
  });
}

function HeadingBlock({
  level,
  id,
  text,
}: {
  level: 2 | 3 | 4;
  id: string;
  text: string;
}): JSX.Element {
  const sizeClass = getHeadingSizeClass(level);
  const className = cn("group flex scroll-mt-24 items-center gap-2 text-foreground", sizeClass);
  const inner = (
    <>
      <span>{renderInlineMarkdown(text)}</span>
      <a
        href={`#${id}`}
        aria-label={`Jump to ${text}`}
        className="opacity-0 transition-opacity group-hover:opacity-70 hover:opacity-100"
      >
        <HashIcon className="size-4 text-muted-foreground" />
      </a>
    </>
  );

  if (level === 2) {
    return (
      <h2 id={id} className={className}>
        {inner}
      </h2>
    );
  }
  if (level === 3) {
    return (
      <h3 id={id} className={className}>
        {inner}
      </h3>
    );
  }
  return (
    <h4 id={id} className={className}>
      {inner}
    </h4>
  );
}

function CalloutBlock({
  kind,
  title,
  lines,
}: {
  kind: DocCalloutKind;
  title: string;
  lines: string[];
}): JSX.Element {
  const style = CALLOUT_STYLES[kind];
  const Icon = style.Icon;

  return (
    <div className={cn("my-5 rounded-xl border p-4 text-sm leading-relaxed", style.container)}>
      <div className="mb-1.5 flex items-center gap-2 font-semibold">
        <Icon className={cn("size-4 shrink-0", style.iconColor)} />
        <span>{title}</span>
      </div>
      <div className="space-y-1.5 text-muted-foreground">
        {toKeyedEntries(lines, "callout").map(({ key, value }) => (
          <p key={key}>{renderInlineMarkdown(value)}</p>
        ))}
      </div>
    </div>
  );
}

function TableBlock({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}): JSX.Element {
  const keyedHeaders = toKeyedEntries(headers, "th");
  const keyedRows = toKeyedEntries(
    rows.map((r) => r.join("||")),
    "tr",
  ).map((entry, rowPos) => ({
    key: entry.key,
    cells: toKeyedEntries(rows[rowPos] ?? [], entry.key),
  }));

  return (
    <div className="my-5 overflow-x-auto rounded-xl border border-border/80 bg-card shadow-xs">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border/70 bg-muted/40">
            {keyedHeaders.map((head) => (
              <th key={head.key} className="px-4 py-2.5 font-semibold text-foreground">
                {renderInlineMarkdown(head.value)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {keyedRows.map((row) => (
            <tr
              key={row.key}
              className="border-b border-border/50 last:border-0 hover:bg-muted/20"
            >
              {row.cells.map((cell) => (
                <td key={cell.key} className="px-4 py-2.5 text-muted-foreground">
                  {renderInlineMarkdown(cell.value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderMarkdownBlock(
  block: MarkdownBlock,
  blockKey: string,
  highlightedCodeMap: Map<string, HighlightedLine[]>,
): JSX.Element {
  switch (block.type) {
    case "heading":
      return <HeadingBlock key={blockKey} level={block.level} id={block.id} text={block.text} />;
    case "paragraph":
      return (
        <p key={blockKey} className="my-3.5 text-[15px] leading-7 text-muted-foreground">
          {renderInlineMarkdown(block.text)}
        </p>
      );
    case "code":
      return (
        <DocsCodeBlock
          key={blockKey}
          code={block.code}
          language={block.language}
          filename={block.filename}
          lines={highlightedCodeMap.get(blockKey)}
        />
      );
    case "callout":
      return <CalloutBlock key={blockKey} kind={block.kind} title={block.title} lines={block.lines} />;
    case "blockquote":
      return (
        <blockquote
          key={blockKey}
          className="my-4 border-l-2 border-primary/50 pl-4 text-sm italic text-muted-foreground"
        >
          {toKeyedEntries(block.lines, blockKey).map(({ key, value }) => (
            <p key={key}>{renderInlineMarkdown(value)}</p>
          ))}
        </blockquote>
      );
    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";
      return (
        <ListTag
          key={blockKey}
          className={cn(
            "my-3.5 space-y-2 pl-6 text-[15px] leading-7 text-muted-foreground",
            block.ordered ? "list-decimal" : "list-disc",
          )}
        >
          {toKeyedEntries(block.items, blockKey).map(({ key, value }) => (
            <li key={key}>{renderInlineMarkdown(value)}</li>
          ))}
        </ListTag>
      );
    }
    case "table":
      return <TableBlock key={blockKey} headers={block.headers} rows={block.rows} />;
    case "hr":
      return <hr key={blockKey} className="my-8 border-border/70" />;
  }
}

function blockFingerprint(block: MarkdownBlock): string {
  switch (block.type) {
    case "heading":
      return `h-${block.id}`;
    case "paragraph":
      return `p-${block.text.slice(0, 24)}`;
    case "code":
      return `c-${block.language}-${block.code.slice(0, 24)}`;
    case "callout":
      return `cal-${block.kind}-${block.title}`;
    case "blockquote":
      return `bq-${block.lines[0]?.slice(0, 20) ?? ""}`;
    case "list":
      return `ls-${block.ordered}-${block.items[0]?.slice(0, 20) ?? ""}`;
    case "table":
      return `tb-${block.headers.join(",")}`;
    case "hr":
      return "hr";
  }
}

export async function DocsMarkdown({
  blocks,
}: {
  blocks: MarkdownBlock[];
}): Promise<JSX.Element> {
  const seen = new Map<string, number>();
  const keyedBlocks = blocks.map((block) => {
    const fp = blockFingerprint(block);
    const count = (seen.get(fp) ?? 0) + 1;
    seen.set(fp, count);
    return { block, key: `${fp}-${count}` };
  });

  const codeEntries = await Promise.all(
    keyedBlocks
      .filter((entry): entry is { block: Extract<MarkdownBlock, { type: "code" }>; key: string } =>
        entry.block.type === "code",
      )
      .map(async (entry) => ({
        key: entry.key,
        lines: await highlightCodeLines(entry.block.code, entry.block.language),
      })),
  );

  const highlightedCodeMap = new Map<string, HighlightedLine[]>(
    codeEntries.map((entry) => [entry.key, entry.lines]),
  );

  return (
    <div className="min-w-0 font-secondary">
      {keyedBlocks.map(({ block, key }) =>
        renderMarkdownBlock(block, key, highlightedCodeMap),
      )}
    </div>
  );
}
