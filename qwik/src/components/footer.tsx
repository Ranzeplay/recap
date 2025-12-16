import { component$ } from "@builder.io/qwik";

export const Footer = component$(() => {
	return (
		<footer class="py-5 flex flex-row items-baseline justify-between px-12 bg-neutral-200 text-neutral-800 mt-auto">
			<p>
				Copyright &copy;{" "}
				{parseInt(process.env.PUBLIC_COPYRIGHT_YEAR ?? "2025", 10) <= 2025
					? "2025"
					: `2025-${process.env.PUBLIC_COPYRIGHT_YEAR}`}{" "}
				- Ranzeplay's Recap
			</p>
			{process.env.PUBLIC_NODE_ENV === "production" ? (
				<p class="text-xs font-mono text-neutral-500">
					Rev: {process.env.PUBLIC_COMMIT_HASH} @{" "}
					{process.env.PUBLIC_BUILD_TIME}
				</p>
			) : (
				<p class="text-xs font-mono text-neutral-500">Development Build</p>
			)}
		</footer>
	);
});
