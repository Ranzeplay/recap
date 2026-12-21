import { Noto_Sans_SC } from "next/font/google";

export const notoSans = Noto_Sans_SC({
  variable: "--font-noto-sans",
  weight: ["400", "700"],
  display: "block",
  preload: false,
});
