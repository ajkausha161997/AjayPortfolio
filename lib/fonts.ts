import { Inter, JetBrains_Mono, Manrope } from "next/font/google";

const head = Manrope({ subsets: ["latin"], variable: "--font-head" });
const text = Inter({ subsets: ["latin"], variable: "--font-text" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-tech", preload: false });
/** Put on a section to make --font-head, --font-text and --font-tech available in it. */
export const displayFonts = `${head.variable} ${text.variable} ${mono.variable}`;
