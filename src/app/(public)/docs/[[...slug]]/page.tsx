import { ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type JSX } from "react";

import { DocsArticleSkeleton } from "@/features/docs/components/docs-article-skeleton";
import { DocsMarkdown } from "@/features/docs/components/docs-markdown";
import {
  DocsCopyMarkdownButton,
  DocsPrevNext,
} from "@/features/docs/components/docs-page-actions";
import { DocsSidebar } from "@/features/docs/components/docs-sidebar";
import { DocsToc } from "@/features/docs/components/docs-toc";
import {
  getAllDocSlugs,
  getDocPageBySlug,
  getDocSearchItems,
  getDocsNavigation,
} from "@/features/docs/services/docs-loader";
import type { DocPage } from "@/features/docs/types/docs";

interface DocsPageProps {
  params: Promise<{
    slug?: string[];
  }>;
}

const SECTION_LABELS: Record<DocPage["section"], string> = {
  "getting-started": "Getting Started",
  architecture: "Architecture",
  features: "Features",
  guides: "Guides",
};

export async function generateStaticParams(): Promise<Array<{ slug: string[] }>> {
  const slugs = await getAllDocSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: DocsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await getDocPageBySlug(slug);

  if (!resolved) {
    return {
      title: "Documentation Not Found • StarterKit",
    };
  }

  return {
    title: `${resolved.page.title} • StarterKit Docs`,
    description: resolved.page.description,
  };
}

async function DocsArticleContent({
  params,
}: DocsPageProps): Promise<JSX.Element> {
  const { slug } = await params;
  const resolved = await getDocPageBySlug(slug);

  if (!resolved) {
    notFound();
  }

  const { page, prev, next } = resolved;

  return (
    <>
      <article className="min-w-0 flex-1">
        <header className="mb-8 border-b border-border/70 pb-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
              <span>Docs</span>
              <ChevronRightIcon className="size-3.5 text-muted-foreground" />
              <span>{SECTION_LABELS[page.section]}</span>
            </div>

            <DocsCopyMarkdownButton rawMarkdown={page.rawMarkdown} />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-secondary font-bold tracking-tight text-foreground sm:text-4xl">
              {page.title}
            </h1>
            {page.badge ? (
              <span className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                {page.badge}
              </span>
            ) : null}
          </div>

          {page.description ? (
            <p className="mt-3 text-base font-heading leading-relaxed text-muted-foreground">
              {page.description}
            </p>
          ) : null}
        </header>

        <DocsMarkdown blocks={page.blocks} />

        <DocsPrevNext prev={prev} next={next} />
      </article>

      <DocsToc headings={page.headings} />
    </>
  );
}

export default async function DocsPage({
  params,
}: DocsPageProps): Promise<JSX.Element> {
  const [groups, searchItems] = await Promise.all([
    getDocsNavigation(),
    getDocSearchItems(),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-360 flex-col gap-20 px-4 py-8 sm:px-6 lg:flex-row lg:px-8 lg:py-10">
        <DocsSidebar groups={groups} searchItems={searchItems} />

        <Suspense fallback={<DocsArticleSkeleton />}>
          <DocsArticleContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}
