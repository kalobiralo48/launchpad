import type {
  DocCalloutKind,
  DocHeading,
  MarkdownBlock,
} from "../types/docs";

export interface ParsedFrontmatter {
  data: Record<string, string | undefined>;
  body: string;
}

const CALLOUT_LABELS: Record<DocCalloutKind, string> = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
};

function parseCalloutKind(raw: string): DocCalloutKind {
  switch (raw.toLowerCase()) {
    case "tip":
      return "tip";
    case "important":
      return "important";
    case "warning":
      return "warning";
    case "caution":
      return "caution";
    default:
      return "note";
  }
}

function toHeadingLevel(length: number): 2 | 3 | 4 {
  if (length === 2) return 2;
  if (length === 3) return 3;
  return 4;
}

export function parseFrontmatter(raw: string): ParsedFrontmatter {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { data: {}, body: normalized };
  }

  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) {
    return { data: {}, body: normalized };
  }

  const headerBlock = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5);
  const data: Record<string, string | undefined> = {};

  for (const line of headerBlock.split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx <= 0) {
      continue;
    }
    const key = line.slice(0, colonIdx).trim();
    const rawVal = line.slice(colonIdx + 1).trim();
    const cleanVal = rawVal.replace(/^["']|["']$/g, "");
    if (key) {
      data[key] = cleanVal;
    }
  }

  return { data, body };
}

function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function createUniqueHeadingId(
  baseText: string,
  counts: Map<string, number>,
): string {
  const base = slugifyText(baseText) || "section";
  const prev = counts.get(base) ?? 0;
  counts.set(base, prev + 1);
  return prev === 0 ? base : `${base}-${prev + 1}`;
}

function parseCodeFenceHeader(meta: string): {
  language: string;
  filename?: string;
} {
  const parts = meta.trim().split(/\s+/).filter(Boolean);
  const language = parts[0] ?? "text";
  const filenamePart = parts.find((p) => p.startsWith("title=") || p.startsWith("filename="));
  if (!filenamePart) {
    return { language };
  }
  const eqIdx = filenamePart.indexOf("=");
  const filename = filenamePart.slice(eqIdx + 1).replace(/^["']|["']$/g, "");
  return { language, filename: filename || undefined };
}

function consumeCodeBlock(
  lines: string[],
  startIdx: number,
): { block: MarkdownBlock; nextIdx: number } {
  const opener = lines[startIdx] ?? "```";
  const { language, filename } = parseCodeFenceHeader(opener.slice(3));
  const codeLines: string[] = [];
  let idx = startIdx + 1;

  while (idx < lines.length) {
    const line = lines[idx] ?? "";
    if (line.trim().startsWith("```")) {
      idx += 1;
      break;
    }
    codeLines.push(line);
    idx += 1;
  }

  return {
    block: {
      type: "code",
      language,
      filename,
      code: codeLines.join("\n"),
    },
    nextIdx: idx,
  };
}

function consumeQuoteOrCallout(
  lines: string[],
  startIdx: number,
): { block: MarkdownBlock; nextIdx: number } {
  const rawLines: string[] = [];
  let idx = startIdx;

  while (idx < lines.length && (lines[idx] ?? "").trimStart().startsWith(">")) {
    const cleaned = (lines[idx] ?? "").replace(/^\s*>\s?/, "");
    rawLines.push(cleaned);
    idx += 1;
  }

  const first = rawLines[0]?.trim() ?? "";
  const calloutMatch = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$/i.exec(first);
  if (calloutMatch?.[1]) {
    const kind = parseCalloutKind(calloutMatch[1]);
    const customTitle = calloutMatch[2].trim();
    const rest = rawLines.slice(1).filter((l, i) => !(i === 0 && l.trim() === ""));
    return {
      block: {
        type: "callout",
        kind,
        title: customTitle.length > 0 ? customTitle : CALLOUT_LABELS[kind],
        lines: rest,
      },
      nextIdx: idx,
    };
  }

  return {
    block: { type: "blockquote", lines: rawLines },
    nextIdx: idx,
  };
}

function splitTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return (
    trimmed.includes("|") &&
    trimmed.includes("---") &&
    trimmed.replace(/[\s|:-]/g, "").length === 0
  );
}

function consumeTable(
  lines: string[],
  startIdx: number,
): { block: MarkdownBlock; nextIdx: number } | null {
  const headerLine = lines[startIdx] ?? "";
  const sepLine = lines[startIdx + 1] ?? "";
  if (!headerLine.includes("|") || !isTableSeparator(sepLine)) {
    return null;
  }

  const headers = splitTableCells(headerLine);
  const rows: string[][] = [];
  let idx = startIdx + 2;

  while (idx < lines.length) {
    const line = lines[idx] ?? "";
    if (!line.trim() || !line.includes("|")) {
      break;
    }
    rows.push(splitTableCells(line));
    idx += 1;
  }

  return { block: { type: "table", headers, rows }, nextIdx: idx };
}

function isListLine(line: string): { ordered: boolean; content: string } | null {
  const ulMatch = /^\s*[-*]\s+(.+)$/.exec(line);
  if (ulMatch?.[1]) {
    return { ordered: false, content: ulMatch[1].trim() };
  }
  const olMatch = /^\s*\d+\.\s+(.+)$/.exec(line);
  if (olMatch?.[1]) {
    return { ordered: true, content: olMatch[1].trim() };
  }
  return null;
}

function consumeList(
  lines: string[],
  startIdx: number,
  ordered: boolean,
): { block: MarkdownBlock; nextIdx: number } {
  const items: string[] = [];
  let idx = startIdx;

  while (idx < lines.length) {
    const parsed = isListLine(lines[idx] ?? "");
    if (parsed?.ordered !== ordered) {
      break;
    }
    items.push(parsed.content);
    idx += 1;
  }

  return { block: { type: "list", ordered, items }, nextIdx: idx };
}

function isBlockBoundary(line: string, nextLine?: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("```")) return true;
  if (/^#{2,4}\s+/.test(trimmed)) return true;
  if (trimmed === "---" || trimmed === "***") return true;
  if (trimmed.startsWith(">")) return true;
  if (isListLine(line) !== null) return true;
  if (trimmed.includes("|") && nextLine !== undefined && isTableSeparator(nextLine)) return true;
  return false;
}

function consumeParagraph(
  lines: string[],
  startIdx: number,
  fallbackText: string,
): { block: MarkdownBlock; nextIdx: number } {
  const paragraphLines: string[] = [];
  let cursor = startIdx;
  while (cursor < lines.length && !isBlockBoundary(lines[cursor] ?? "", lines[cursor + 1])) {
    paragraphLines.push((lines[cursor] ?? "").trim());
    cursor += 1;
  }

  if (paragraphLines.length === 0) {
    return { block: { type: "paragraph", text: fallbackText }, nextIdx: startIdx + 1 };
  }
  return { block: { type: "paragraph", text: paragraphLines.join(" ") }, nextIdx: cursor };
}

function parseNextBlock(
  lines: string[],
  idx: number,
  headingCounts: Map<string, number>,
  headings: DocHeading[],
): { block: MarkdownBlock; nextIdx: number } {
  const line = lines[idx] ?? "";
  const trimmed = line.trim();

  if (trimmed.startsWith("```")) {
    return consumeCodeBlock(lines, idx);
  }

  const headingMatch = /^(#{2,4})\s+(.+)$/.exec(trimmed);
  if (headingMatch?.[1] && headingMatch[2]) {
    const level = toHeadingLevel(headingMatch[1].length);
    const text = headingMatch[2].trim();
    const id = createUniqueHeadingId(text, headingCounts);
    headings.push({ id, text, level });
    return { block: { type: "heading", level, id, text }, nextIdx: idx + 1 };
  }

  if (trimmed === "---" || trimmed === "***") {
    return { block: { type: "hr" }, nextIdx: idx + 1 };
  }

  if (trimmed.startsWith(">")) {
    return consumeQuoteOrCallout(lines, idx);
  }

  const tableRes = consumeTable(lines, idx);
  if (tableRes) {
    return tableRes;
  }

  const listStart = isListLine(line);
  if (listStart) {
    return consumeList(lines, idx, listStart.ordered);
  }

  return consumeParagraph(lines, idx, trimmed);
}

export function parseMarkdownDocument(rawBody: string): {
  blocks: MarkdownBlock[];
  headings: DocHeading[];
  plainText: string;
} {
  const lines = rawBody.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  const headings: DocHeading[] = [];
  const headingCounts = new Map<string, number>();

  let idx = 0;
  while (idx < lines.length) {
    if (!(lines[idx] ?? "").trim()) {
      idx += 1;
      continue;
    }
    const parsed = parseNextBlock(lines, idx, headingCounts, headings);
    blocks.push(parsed.block);
    idx = parsed.nextIdx;
  }

  const plainText = rawBody
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`|\-[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return { blocks, headings, plainText };
}
