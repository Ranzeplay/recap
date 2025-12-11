import {
	type Component,
	component$,
	useContext,
	useTask$,
} from "@builder.io/qwik";
import { useLocation } from "@builder.io/qwik-city";
import { LuCalendar, LuPencilRuler } from "@qwikest/icons/lucide";
import type { Toc } from "@stefanprobst/rehype-extract-toc";
import dayjs from "dayjs";
import { ArticleMetadata } from "~/components/articleMetadata";
import { NavBarContext } from "~/components/navbar";
import { TableOfContents } from "~/components/toc";
import type FrontMatter from "~/models/frontMatter";

// Import all markdown files from src/documents
const modules = import.meta.glob<{
	default: Component<unknown>;
	frontmatter?: FrontMatter;
	tableOfContents?: Toc;
}>("/src/documents/**/*.{md,mdx}", { eager: true });

interface DocumentData {
	component: Component<unknown>;
	frontmatter?: FrontMatter;
	toc?: Toc;
}

function getDocumentComponent(pathname: string): DocumentData | null {
	// Remove trailing slash and leading slash for matching
	let path = pathname.replace(/\/$/, "");
	if (path.startsWith("/")) {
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

	const titleContext = useContext(NavBarContext);

	if (documentData) {
		const { component: Component, frontmatter, toc } = documentData;

		// eslint-disable-next-line qwik/use-method-usage
		useTask$(() => {
			titleContext.title = frontmatter?.title ?? "Untitled";
		});

		return (
			<div class="container mx-auto mt-16 mb-8 flex flex-row gap-x-16">
				<div class="flex flex-col grow">
					{frontmatter && (
						<div class="mb-8 flex flex-col gap-y-4">
							<h1 class="text-5xl font-serif text-bold">{frontmatter.title}</h1>

							{frontmatter.createdAt && (
								<div class="flex flex-row gap-x-2 text-neutral-500 items-center">
									<LuCalendar />
									<p>{dayjs(frontmatter.createdAt).format("MMMM D, YYYY")}</p>
								</div>
							)}

							{frontmatter.description ? (
								<div class="border border-gray-300 rounded-md p-4 bg-gray-50 flex flex-row gap-x-2">
									<LuPencilRuler class="translate-y-1" />
									<div class="flex flex-col gap-y-2">
										<h4 class="text-neutral-800">Description</h4>
										<p class="text-neutral-500">{frontmatter.description}</p>
									</div>
								</div>
							) : (
								<span class="border-2 border-gray-300 mt-8" />
							)}
						</div>
					)}
					<article class="prose container! w-full! pr-14">
						<Component />
					</article>

					{frontmatter?.updatedAt && (	
						<div class="mt-16 border-t pt-4 text-neutral-500">
							Last updated on {dayjs(frontmatter.updatedAt).format("MMMM D, YYYY HH:mm")}
						</div>
					)}

					<ArticleMetadata {...(frontmatter ?? ({} as FrontMatter))} />
				</div>
				<div class="sticky top-30 flex h-fit flex-col">
					<TableOfContents toc={toc ?? []} />
				</div>
			</div>
		);
	}

	return <div>Not Found</div>;
});
