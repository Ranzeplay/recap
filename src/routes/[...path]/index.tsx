import { type Component, component$ } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import type { Toc } from '@stefanprobst/rehype-extract-toc';
import { TableOfContents } from '~/components/toc';

// Import all markdown files from src/documents
const modules = import.meta.glob<{ default: Component<unknown>; frontmatter?: unknown; tableOfContents?: Toc }>('/src/documents/**/*.{md,mdx}', { eager: true });

interface DocumentData {
  component: Component<unknown>;
  frontmatter?: unknown;
  toc?: Toc;
}

function getDocumentComponent(pathname: string): DocumentData | null {
  // Remove trailing slash and leading slash for matching
  let path = pathname.replace(/\/$/, '');
  if (path.startsWith('/')) {
    path = path.substring(1);
  }

  // Construct possible file paths
  const candidates = [
    `/src/documents/${path}.md`,
    `/src/documents/${path}.mdx`,
    // Support directory index as well (e.g. /2023 -> /src/documents/2023/index.md)
    `/src/documents/${path}/index.md`,
    `/src/documents/${path}/index.mdx`,
  ];

  for (const candidate of candidates) {
    const mod = modules[candidate as keyof typeof modules];
    if (mod) {
      return {
        component: mod.default,
        frontmatter: mod.frontmatter,
        toc: mod.tableOfContents,
      };
    }
  }

  return null;
}

export default component$(() => {
  const loc = useLocation();
  const documentData = getDocumentComponent(loc.url.pathname);

  if (documentData) {
    const { component: Component, frontmatter, toc } = documentData;

		void frontmatter;

    return (
			<div class="container mx-auto mt-16 mb-8 flex flex-row gap-x-16">
				<article class="prose container! w-full! grow pr-14">
					<Component />
				</article>
				<div class="sticky top-22 flex h-fit flex-col">
					<TableOfContents toc={toc ?? []} />
				</div>
			</div>
    );
  }

  return <div>Not Found</div>;
});
