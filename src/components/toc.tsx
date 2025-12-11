/* eslint-disable qwik/no-use-visible-task */
/** biome-ignore-all lint/correctness/noQwikUseVisibleTask: We need to use useVisibleTask$ to track scroll progress for the table of contents */

import { $, component$, useOnWindow, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import { LuArrowUp, LuLoader } from "@qwikest/icons/lucide";
import type { Toc } from "@stefanprobst/rehype-extract-toc";

export const TableOfContents = component$(({ toc }: { toc: Toc }) => {
	const activeId = useSignal<string>("");
	const progress = useSignal<number>(0);

	useOnWindow(
		"load",
		$(() => {
			const headings = document.querySelectorAll("h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]");
			const headingElements = Array.from(headings) as HTMLElement[];

			const observer = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting) {
							activeId.value = entry.target.id;
						}
					}
				},
				{
					rootMargin: "-20% 0px -80% 0px",
					threshold: 0,
				}
			);

			for (const heading of headingElements) {
				observer.observe(heading);
			}
		})
	);

	useVisibleTask$(() => {
		const onScroll = () => {
			const scrollTop = window.scrollY;
			const docHeight = document.body.scrollHeight - window.innerHeight;
			const scrolled = (scrollTop / docHeight) * 100;
			progress.value = scrolled;
		};

		window.addEventListener("scroll", onScroll);
		onScroll();

		return () => {
			window.removeEventListener("scroll", onScroll);
		};
	});

	const backToTop = $(() => {
		window.scrollTo({ top: 0, behavior: "smooth" });
	});

	return (
		<div class="flex flex-col gap-y-8">
			<TocList items={toc} activeId={activeId.value} />

			<span class="border border-gray-300" />

			<div class="flex flex-col gap-y-4">
				<div class="flex flex-row items-center gap-x-2 text-sm text-neutral-500">
					<LuLoader />
					<span>{Math.round(progress.value)}% read</span>
				</div>

				{progress.value > 15 && (
					<button
						type="button"
						class="flex flex-row gap-x-1 items-center text-neutral-500 hover:text-neutral-800 cursor-pointer transition-colors text-sm"
						onClick$={backToTop}
					>
						<LuArrowUp />
						<span>Back to top</span>
					</button>
				)}
			</div>
		</div>
	);
});

const TocList = component$(({ items, activeId, className }: { items: Toc; activeId: string, className?: string }) => {
	return (
		<ul class={`flex flex-col gap-y-1.5 text-sm text-neutral-400 ${className ?? ""}`}>
			{items.map((item) => (
				<li key={item.id} class="flex flex-col gap-y-1.5">
					<a
						href={`#${item.id}`}
						class={`hover:text-neutral-700 transition-colors hover:underline ${
							activeId === item.id ? "text-neutral-800" : ""
						}`}
					>
						{item.value}
					</a>
					{item.children && item.children.length > 0 && (
						<TocList
							items={item.children}
							activeId={activeId}
							className="ml-2"
						/>
					)}
				</li>
			))}
		</ul>
	);
});
