import { Geist, Geist_Mono } from "next/font/google";

// Keep each family defined once, but import it only on routes that use it.
export const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "block",
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "block",
});
