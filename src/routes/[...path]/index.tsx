import { component$, type Component } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';

// Import all markdown files from src/documents
const modules = import.meta.glob<{ default: Component<unknown> }>('/src/documents/**/*.{md,mdx}', { eager: true });

function getDocumentComponent(pathname: string): Component<unknown> | null {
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
      return mod.default;
    }
  }

  return null;
}

export default component$(() => {
  const loc = useLocation();
  const Component = getDocumentComponent(loc.url.pathname);

  if (Component) {
    return (
			<article class="prose container! mx-auto my-8">
				<Component />
			</article>
		);
  }

  return <div>Not Found</div>;
});
