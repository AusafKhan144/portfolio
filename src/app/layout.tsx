import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Source_Serif_4 } from "next/font/google";
import Pip from "@/components/pip/Pip";
import "./globals.css";

// Serif for reading, monospace for labels, dates and numbers.
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"], display: "swap" });
const mono = IBM_Plex_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"], display: "swap" });

const DESCRIPTION =
  "Ausaf Khan, software engineer in Lahore. Four years building the systems that collect, process and deliver data, and the AI features on top. Open to AI engineer and backend engineer roles, and freelance projects.";

export const metadata: Metadata = {
  title: "Ausaf Khan, backend and AI engineer",
  description: DESCRIPTION,
  openGraph: {
    title: "Ausaf Khan, backend and AI engineer",
    description: DESCRIPTION,
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f3ee" },
    { media: "(prefers-color-scheme: dark)", color: "#151513" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${mono.variable}`}>
      <body>
        {children}
        <Pip />
      </body>
    </html>
  );
}
