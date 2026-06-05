import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import { PageTransition } from "@/components/layout/PageTransition";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "AI Museum of Data",
  description:
    "An interactive exhibition of data, insight and imagination — curated with AI and human creativity.",
  openGraph: {
    title: "AI Museum of Data",
    description:
      "An Interactive Exhibition of Data, Insight and Imagination",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full overflow-x-hidden">
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}
