import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], display: "swap" });
const text = Source_Serif_4({ variable: "--font-text", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Ausaf Khan, backend and AI engineer",
  description:
    "Freelance backend and AI engineer in Lahore. Web scrapers, data pipelines, APIs and LLM features that keep working after launch.",
  openGraph: {
    title: "Ausaf Khan, backend and AI engineer",
    description: "Scrapers, pipelines, APIs and LLM features that keep working after launch.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EEF0EC" },
    { media: "(prefers-color-scheme: dark)", color: "#0E1424" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
