import { component$ } from "@builder.io/qwik";
import { type DocumentHead, Link } from "@builder.io/qwik-city";
import { LuDot } from "@qwikest/icons/lucide";

export default component$(() => {
	return (
		<main
			class="flex flex-1 flex-col my-8 lg:justify-center container px-4 md:px-6 lg:px-8 h-full mx-auto -translate-y-12"
		>
			<h2 class="mb-2 text-lg md:text-xl">Welcome to</h2>
			<h1 class="mb-6 md:mb-8 text-3xl md:text-4xl lg:text-5xl font-bold">
				Ranzeplay's Recap
			</h1>
			<div class="flex flex-col sm:flex-row gap-4 sm:gap-x-4 items-center">
				<Link
					href="/collection/2023"
					class="btn btn-primary flex flex-row gap-x-2 items-center justify-center"
				>
					<span>2023</span>
				</Link>
				<LuDot />
				<Link
					href="/collection/2024"
					class="btn btn-primary flex flex-row gap-x-2 items-center justify-center"
				>
					<span>2024</span>
				</Link>
			</div>
		</main>
	);
});

export const head: DocumentHead = {
	title: "Ranzeplay's Recap",
	meta: [
		{
			name: "description",
			content: "Recap site description",
		},
	],
};
