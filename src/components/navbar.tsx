/* eslint-disable qwik/no-use-visible-task */
/** biome-ignore-all lint/correctness/noQwikUseVisibleTask: We need that since we are using `window` */

import { component$, createContextId, useContext, useSignal, useVisibleTask$ } from "@builder.io/qwik";
import { Link } from "@builder.io/qwik-city";
import { LuFolderGit2 } from "@qwikest/icons/lucide";
import { ScrollDirection, useScrollingDirection } from "~/hooks/useScrollDirection";

export interface NavBarTitleProps {
	title: string;
	description?: string;
	createdAt?: string;
	updatedAt?: string;
}

export const NavBarContext = createContextId<NavBarTitleProps>(
	"nav-bar-title-ctx"
);

export const Navbar = component$(() => {
	const scrollY = useSignal(0);
	const scrollDirection = useScrollingDirection({ threshold: 10 });
	const showTitle = useSignal(false);
	const titleShownOnce = useSignal(false);

	const titleContext = useContext(NavBarContext);

	useVisibleTask$(() => {
		const onScroll = () => {
			scrollY.value = window.scrollY;
		};
		window.addEventListener("scroll", onScroll);
		return () => {
			window.removeEventListener("scroll", onScroll);
		};
	});

	useVisibleTask$(({ track }) => {
		track(() => scrollY.value);
		track(() => scrollDirection.value);

		if (
			scrollY.value > window.innerHeight * 0.3 &&
			scrollDirection.value !== ScrollDirection.UP &&
			titleContext.title.trim() !== ""
		) {
			showTitle.value = true;
			if (!titleShownOnce.value) {
				titleShownOnce.value = true;
			}
		} else {
			showTitle.value = false;
		}
	});

	useVisibleTask$(() => {
		document.title = titleContext.title.trim() === "" ? "Ranzeplay's Recap" : `${titleContext.title} - Ranzeplay's Recap`;
	});

	return (
		<header class="items-center justify-center w-full fixed top-0 z-50 border-b border-b-stone-200/70">
			<div class="h-14 w-full backdrop-blur-md bg-neutral-50/30">
				<div class="flex flex-row items-center justify-between mx-auto w-full h-full px-6">
					<div class="flex grow items-center gap-x-5 w-full translate-y-0.5 text-sm">
						<Link href="/" class="font-semibold font-serif text-xl text-black mr-4">
							Recap
						</Link>

						{showTitle.value ? (
							<span
								class={`ml-4 transition-opacity duration-300 ease-in-out ${titleShownOnce.value ? "opacity-100" : "opacity-0"}`}
							>
								{titleContext.title}
							</span>
						) : (
							<div class="flex grow items-center gap-x-5">
								<Link
									href="/timeline"
									class="hover:underline text-neutral-600 hover:text-neutral-900 transition-all"
								>
									Timeline
								</Link>
								<Link
									href="/collections"
									class="hover:underline text-neutral-600 hover:text-neutral-900 transition-all"
								>
									Collections
								</Link>
							</div>
						)}
					</div>
					<div class="flex items-center gap-x-5 translate-y-0.5">
						<Link
							href="https://github.com/Ranzeplay/recap"
							class="text-neutral-500 hover:text-neutral-900 transition-all"
							target="_blank"
						>
							<LuFolderGit2 />
						</Link>
					</div>
				</div>
			</div>
		</header>
	);
})
