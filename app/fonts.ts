import {
  Geist,
  Geist_Mono,
  Inter,
  JetBrains_Mono,
  Noto_Sans_SC,
  Noto_Serif_SC,
} from "next/font/google";

// Keep every face in one module so Next emits one consistent @font-face set.
// The root layout waits for requested faces before revealing page text.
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

export const inter = Inter({
  subsets: ["latin"],
  display: "block",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "400",
  display: "block",
});

export const notoSans = Noto_Sans_SC({
  variable: "--font-noto-sans",
  weight: ["400", "700"],
  display: "block",
  preload: false,
});

export const notoSerif = Noto_Serif_SC({
  variable: "--font-noto-serif",
  weight: ["400", "700"],
  display: "block",
  preload: false,
});
