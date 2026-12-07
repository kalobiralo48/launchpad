import fs from "node:fs/promises";
import path from "node:path";

import { cacheLife } from "next/cache";

import type {
  DocNavGroup,
  DocPage,
  DocSearchItem,
  DocSectionId,
  DocSummary,
} from "../types/docs";

import { parseFrontmatter, parseMarkdownDocument } from "./docs-parser";

const DOCS_ROOT = path.join(process.cwd(), "content", "docs");
const DEFAULT_DOC_SLUG = "getting-started/introduction";

const DOC_SECTION_META: Array<{ id: DocSectionId; title: string }> = [
  { id: "getting-started", title: "Getting Started" },
  { id: "architecture", title: "Architecture" },
  { id: "features", title: "Features" },
  { id: "guides", title: "Guides" },
];

function isValidSectionId(raw: string): raw is DocSectionId {
  return DOC_SECTION_META.some((s) => s.id === raw);
}

function getSectionTitle(section: DocSectionId): string {
  return DOC_SECTION_META.find((s) => s.id === section)?.title ?? "Documentation";
}

async function collectMarkdownFiles(dir: string): Promise<string[]> {
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- Scoped strictly to local content/docs directory
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const nested = await collectMarkdownFiles(fullPath);
      files.push(...nested);
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(fullPath);
    }
  }

  return files;
}

async function loadDocFile(filePath: string): Promise<DocPage> {
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- File path collected exclusively under content/docs
  const rawContent = await fs.readFile(filePath, "utf-8");
  const relPath = path.relative(DOCS_ROOT, filePath).replace(/\\/g, "/");
  const slug = relPath.replace(/\.md$/, "");
  const slugParts = slug.split("/");

  const { data, body } = parseFrontmatter(rawContent);
  const fallbackSection = slugParts[0] ?? "getting-started";
  const rawSection = data.section ?? fallbackSection;
  const section: DocSectionId = isValidSectionId(rawSection)
    ? rawSection
    : "getting-started";

  const order = Number(data.order ?? "99");
  const parsed = parseMarkdownDocument(body);

  return {
    slug,
    slugParts,
    title: data.title ?? slugParts.at(-1) ?? "Documentation",
    description: data.description ?? "",
    section,
    order: Number.isFinite(order) ? order : 99,
    badge: data.badge ?? undefined,
    rawMarkdown: rawContent,
    blocks: parsed.blocks,
    headings: parsed.headings,
    plainText: parsed.plainText,
  };
}

function toDocSummary(page: DocPage): DocSummary {
  return {
    slug: page.slug,
    slugParts: page.slugParts,
    title: page.title,
    description: page.description,
    section: page.section,
    order: page.order,
    badge: page.badge,
  };
}

export async function getAllDocPages(): Promise<DocPage[]> {
  "use cache";
  cacheLife("max");
  try {
    const files = await collectMarkdownFiles(DOCS_ROOT);
    const pages = await Promise.all(files.map(loadDocFile));
    const sectionOrder = new Map(DOC_SECTION_META.map((s, idx) => [s.id, idx]));

    return pages.sort((a, b) => {
      const sDiff = (sectionOrder.get(a.section) ?? 99) - (sectionOrder.get(b.section) ?? 99);
      if (sDiff !== 0) {
        return sDiff;
      }
      if (a.order !== b.order) {
        return a.order - b.order;
      }
      return a.title.localeCompare(b.title);
    });
  } catch {
    return [];
  }
}

export async function getDocsNavigation(): Promise<DocNavGroup[]> {
  const pages = await getAllDocPages();
  return DOC_SECTION_META.map((sec) => ({
    id: sec.id,
    title: sec.title,
    items: pages.filter((p) => p.section === sec.id).map(toDocSummary),
  })).filter((group) => group.items.length > 0);
}

export async function getDocPageBySlug(slugParts?: string[]): Promise<{
  page: DocPage;
  prev: DocSummary | null;
  next: DocSummary | null;
} | null> {
  const targetSlug =
    slugParts && slugParts.length > 0 ? slugParts.join("/") : DEFAULT_DOC_SLUG;
  const pages = await getAllDocPages();
  const idx = pages.findIndex((p) => p.slug === targetSlug);

  if (idx === -1 || !pages[idx]) {
    return null;
  }

  const prevPage = idx > 0 ? pages[idx - 1] : undefined;
  const nextPage = idx < pages.length - 1 ? pages[idx + 1] : undefined;

  return {
    page: pages[idx],
    prev: prevPage ? toDocSummary(prevPage) : null,
    next: nextPage ? toDocSummary(nextPage) : null,
  };
}

export async function getDocSearchItems(): Promise<DocSearchItem[]> {
  const pages = await getAllDocPages();
  return pages.map((page) => ({
    slug: page.slug,
    title: page.title,
    description: page.description,
    sectionTitle: getSectionTitle(page.section),
    headings: page.headings.map((h) => h.text),
    excerpt: page.plainText.slice(0, 600),
  }));
}

export async function getAllDocSlugs(): Promise<string[][]> {
  const pages = await getAllDocPages();
  return [[], ...pages.map((p) => p.slugParts)];
}
