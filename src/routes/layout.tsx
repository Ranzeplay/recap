import { component$, Slot, useContextProvider, useStore } from "@builder.io/qwik";
import { Footer } from "~/components/footer";
import { Navbar, NavBarContext, type NavBarTitleProps } from "~/components/navbar";

export default component$(() => {
	const titleStore = useStore<NavBarTitleProps>({
		title: ""
	});

	useContextProvider(NavBarContext, titleStore);

	return (
			<div class="antialiased min-h-screen flex flex-col">
				<Navbar />
				<div class="flex-1 mt-14 flex flex-col *:flex-1">
					<Slot />
				</div>
				<Footer />
			</div>
		);
});
