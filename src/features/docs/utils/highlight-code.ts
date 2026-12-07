import { cacheLife } from "next/cache";
import {
  bundledLanguages,
  createHighlighter,
  type BundledLanguage,
  type Highlighter,
} from "shiki";

export interface HighlightedToken {
  key: string;
  content: string;
  color?: string;
  fontStyle?: number;
}

export interface HighlightedLine {
  key: string;
  tokens: HighlightedToken[];
}

const PRELOADED_LANGS: BundledLanguage[] = [
  "typescript",
  "tsx",
  "javascript",
  "jsx",
  "bash",
  "shellscript",
  "json",
  "sql",
  "css",
  "html",
  "markdown",
  "yaml",
];

const LANGUAGE_ALIASES: Record<string, string> = {
  ts: "typescript",
  js: "javascript",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  pwsh: "bash",
  powershell: "bash",
  env: "shellscript",
  dotenv: "shellscript",
  yml: "yaml",
  md: "markdown",
  txt: "plaintext",
  text: "plaintext",
};

let highlighterPromise: Promise<Highlighter> | null = null;

async function getHighlighterInstance(): Promise<Highlighter> {
  highlighterPromise ??= createHighlighter({
    themes: ["github-dark"],
    langs: PRELOADED_LANGS,
  });
  return highlighterPromise;
}

function normalizeLanguage(language: string): string {
  const cleaned = language.trim().toLowerCase();
  if (!cleaned) {
    return "plaintext";
  }
  return LANGUAGE_ALIASES[cleaned] ?? cleaned;
}

function isBundledLanguage(lang: string): lang is BundledLanguage {
  return Object.hasOwn(bundledLanguages, lang);
}

async function resolveLanguage(
  highlighter: Highlighter,
  rawLanguage: string,
): Promise<BundledLanguage | "plaintext"> {
  const normalized = normalizeLanguage(rawLanguage);
  if (normalized === "plaintext" || !isBundledLanguage(normalized)) {
    return "plaintext";
  }

  const loaded = highlighter.getLoadedLanguages();
  if (loaded.includes(normalized)) {
    return normalized;
  }

  try {
    await highlighter.loadLanguage(normalized);
    return normalized;
  } catch {
    return "plaintext";
  }
}

export async function highlightCodeLines(
  code: string,
  language: string,
): Promise<HighlightedLine[]> {
  "use cache";
  cacheLife("max");

  const highlighter = await getHighlighterInstance();
  const lang = await resolveLanguage(highlighter, language);
  const { tokens } = highlighter.codeToTokens(code, {
    lang,
    theme: "github-dark",
  });

  return tokens.map((lineTokens, lineNum) => ({
    key: `line-${lineNum + 1}`,
    tokens: lineTokens.map((token, tokenNum) => ({
      key: `tok-${lineNum + 1}-${token.offset}-${tokenNum}`,
      content: token.content,
      color: token.color,
      fontStyle: token.fontStyle,
    })),
  }));
}
