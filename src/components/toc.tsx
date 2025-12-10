import { component$ } from "@builder.io/qwik";
import type { Toc } from "@stefanprobst/rehype-extract-toc";

export const TableOfContents = component$(({ toc }: { toc: Toc }) => {
	return (
		<div class="flex flex-col">
			<TocList items={toc} />
		</div>
	);
});

const TocList = component$(({ items }: { items: Toc }) => {
	return (
		<ul class="list-disc pl-6">
			{items.map((item) => (
				<li key={item.id}>
					<a href={`#${item.id}`}>{item.value}</a>
					{item.children && item.children.length > 0 && (
						<TocList items={item.children} />
					)}
				</li>
			))}
		</ul>
	);
});
