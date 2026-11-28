import type { Metadata } from "next";
import { Red_Rose, Bricolage_Grotesque, Onest } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";

const redRose = Red_Rose({
  variable: "--font-red-rose",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Satheem Visuals — Video Editor, Graphic Designer & Visual Storyteller",
  description:
    "Portfolio of Mohamed Satheem — engaging long-form videos, Instagram Reels, YouTube Shorts, and impactful graphic design.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${redRose.variable} ${bricolage.variable} ${onest.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#121212] text-white selection:bg-[#b30219] selection:text-white overflow-x-hidden">
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
