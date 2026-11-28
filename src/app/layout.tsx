import type { Metadata, Viewport } from "next";
import { Instrument_Serif, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { THEME_BOOT_SCRIPT } from "@/lib/themeBoot";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
});
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Siddhant Wani — Software Engineer",
  description:
    "Software Engineer · Backend & Distributed Systems · AI / RAG Systems · Competitive Programmer. LeetCode Guardian, Codeforces Expert, CodeChef 4★.",
  keywords: ["Siddhant Wani", "Full Stack Developer", "Competitive Programmer", "AI Engineer", "LeetCode", "Codeforces", "Next.js"],
  authors: [{ name: "Siddhant Wani" }],
};

export const viewport: Viewport = {
  themeColor: "#040404", // updated to the light paper colour at runtime when light mode is active
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-motion="on" data-theme="dark" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var m=sessionStorage.getItem('motion');if(m!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('intro-pending')}else{document.documentElement.dataset.motion='off'}}catch(e){}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
