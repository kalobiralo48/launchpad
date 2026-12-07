import type { TableOfContentsItem } from "../types/blog";

import { slugify } from "./slugify";

/**
 * Parses HTML content to extract h2 and h3 elements for table of contents.
 */
export function extractTableOfContents(htmlContent: string): TableOfContentsItem[] {
  if (!htmlContent) return [];

  const headingRegex = /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi;
  const items: TableOfContentsItem[] = [];
  const usedSlugs = new Set<string>();

  let match: RegExpExecArray | null = headingRegex.exec(htmlContent);

  while (match !== null) {
    const level: 2 | 3 = match[1] === "2" ? 2 : 3;
    const attrs = match[2];
    const rawText = match[3];
    const idMatch = /id="([^"]*)"/i.exec(attrs);
    const existingId = idMatch?.[1];
    const cleanText = rawText.replace(/<[^>]*>/g, "").trim();

    if (cleanText) {
      let slug = existingId ?? slugify(cleanText);

      if (usedSlugs.has(slug)) {
        let counter = 1;
        while (usedSlugs.has(`${slug}-${counter}`)) {
          counter += 1;
        }
        slug = `${slug}-${counter}`;
      }
      usedSlugs.add(slug);

      items.push({
        id: slug,
        text: cleanText,
        level,
      });
    }

    match = headingRegex.exec(htmlContent);
  }

  return items;
}

/**
 * Injects unique IDs into h2 and h3 tags in HTML so that TOC links work directly.
 */
export function injectHeadingIds(htmlContent: string): string {
  if (!htmlContent) return "";

  const usedSlugs = new Set<string>();

  return htmlContent.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (fullMatch, level: string, attrs: string, innerHtml: string) => {
      // Check if ID already exists
      const idMatch = /id="([^"]*)"/i.exec(attrs);
      if (idMatch?.[1]) {
        return fullMatch;
      }

      const cleanText = innerHtml.replace(/<[^>]*>/g, "").trim();
      let slug = slugify(cleanText);

      if (usedSlugs.has(slug)) {
        let counter = 1;
        while (usedSlugs.has(`${slug}-${counter}`)) {
          counter += 1;
        }
        slug = `${slug}-${counter}`;
      }
      usedSlugs.add(slug);

      return `<h${level} id="${slug}"${attrs}>${innerHtml}</h${level}>`;
    },
  );
}
