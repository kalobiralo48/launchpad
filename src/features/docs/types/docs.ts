export type DocSectionId =
  | "getting-started"
  | "architecture"
  | "features"
  | "guides";

export type DocCalloutKind =
  | "note"
  | "tip"
  | "important"
  | "warning"
  | "caution";

export interface DocHeading {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export interface DocSummary {
  slug: string;
  slugParts: string[];
  title: string;
  description: string;
  section: DocSectionId;
  order: number;
  badge?: string;
}

export type MarkdownBlock =
  | { type: "heading"; level: 2 | 3 | 4; id: string; text: string }
  | { type: "paragraph"; text: string }
  | { type: "code"; language: string; filename?: string; code: string }
  | { type: "callout"; kind: DocCalloutKind; title: string; lines: string[] }
  | { type: "blockquote"; lines: string[] }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "hr" };

export interface DocPage extends DocSummary {
  rawMarkdown: string;
  blocks: MarkdownBlock[];
  headings: DocHeading[];
  plainText: string;
}

export interface DocNavGroup {
  id: DocSectionId;
  title: string;
  items: DocSummary[];
}

export interface DocSearchItem {
  slug: string;
  title: string;
  description: string;
  sectionTitle: string;
  headings: string[];
  excerpt: string;
}

