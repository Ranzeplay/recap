import { component$, useContext, useTask$ } from "@builder.io/qwik";
import { useLocation } from "@builder.io/qwik-city";
import { LuFileText } from "@qwikest/icons/lucide";
import { NavBarContext } from "~/components/navbar";

export default component$(() => {
	const { year } = useLocation().params;

	const titleContext = useContext(NavBarContext);

	useTask$(() => {
		titleContext.title = `Collection for ${year}`;
	});

	return (
		<main class="flex flex-1 flex-col my-12 container px-12 h-full mx-auto">
			<div class="flex flex-col gap-y-2">
				<h1 class="text-3xl md:text-4xl lg:text-5xl font-bold font-serif flex flex-row gap-x-4 items-center">
					<LuFileText />
					<p>{year}</p>
				</h1>
				<h5 class="text-neutral-500 ml-1.5">x documents in total</h5>
			</div>
		</main>
	);
});
