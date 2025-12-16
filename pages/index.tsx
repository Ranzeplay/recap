import { Dot } from "lucide-react";
import Link from "next/dist/client/link";
import { Noto_Sans } from "next/font/google";
import Head from "next/head";

const notoSans = Noto_Sans({
  subsets: ["latin"],
});

export default function Home() {
  return (
    <main
      className={`${notoSans.className} flex flex-1 flex-col my-8 lg:justify-center container px-4 md:px-6 lg:px-8 mx-auto -translate-y-12`}
    >
      <Head>
        <title>Ranzeplay's Recap</title>
        <meta
          name="description"
          content="A personal recap of my projects and collections."
        />
      </Head>
      <h2 className="mb-2 text-lg md:text-xl">Welcome to</h2>
      <h1 className="mb-6 md:mb-8 text-3xl md:text-4xl lg:text-5xl font-bold">
        Ranzeplay's Recap
      </h1>
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-x-4 items-center">
        <Link
          href="/collection/2023"
          className="btn btn-primary flex flex-row gap-x-2 items-center justify-center"
        >
          <span>2023</span>
        </Link>
        <Dot />
        <Link
          href="/collection/2024"
          className="btn btn-primary flex flex-row gap-x-2 items-center justify-center"
        >
          <span>2024</span>
        </Link>
      </div>
    </main>
  );
}
