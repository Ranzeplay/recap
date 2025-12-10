import { component$, Slot } from "@builder.io/qwik";
import { Footer } from "~/components/footer";
import { Navbar } from "~/components/navbar";

export default component$(() => {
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
