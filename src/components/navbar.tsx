import { component$ } from "@builder.io/qwik";
import { Link } from "@builder.io/qwik-city";
import { LuFolderGit2 } from "@qwikest/icons/lucide";


export const Navbar = component$(() => {
	return (
		<header class="items-center justify-center w-full fixed top-0 z-50 border-b border-b-stone-200/70">
      <div class="h-14 w-full backdrop-blur-md bg-neutral-50/30">
        <div class="flex flex-row items-center justify-between mx-auto w-full h-full px-6">
          <div class="flex grow items-center gap-x-5 w-full translate-y-0.5 text-sm">
            <Link href="/" class="font-semibold font-serif text-xl text-black">
              Recap
            </Link>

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
	)
})
