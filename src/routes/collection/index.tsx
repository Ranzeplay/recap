import { component$, useContext, useTask$ } from "@builder.io/qwik";
import { NavBarContext } from "~/components/navbar";
import { Timeline } from "~/components/timeline";

export default component$(() => {
	const titleContext = useContext(NavBarContext);
	useTask$(() => {
		titleContext.title = "Collections";
	});

	return (
		<main class="flex flex-1 flex-col my-12 container px-12 h-full mx-auto">
			<h1 class="text-3xl md:text-4xl lg:text-5xl font-bold font-serif flex flex-row gap-x-4">
				Collections
			</h1>
			<Timeline
				items={[
					{
						title: "May 1940",
						cardTitle: "Dunkirk",
						cardDetailedText: "Allied evacuation from France",
					},
					{
						title: "June 1944",
						cardTitle: "D-Day",
						cardDetailedText: "Normandy invasion begins",
					},
				]}
				display={{ toolbar: { enabled: false }, scrollable: { scrollbar: false } }}
				timelineHeight="100%"
			/>
		</main>
	);
});
