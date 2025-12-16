import { Head, Html, Main, NextScript } from "next/document";
import Footer from "@/components/footer";
import Navbar from "@/components/navbar";

export default function Document() {
  return (
    <Html lang="en">
      <Head />
      <body className="antialiased">
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <div className="flex-1 mt-14 flex flex-col *:grow *:flex-col *:flex">
            <Main />
          </div>
          <Footer />
        </div>
        <NextScript />
      </body>
    </Html>
  );
}
