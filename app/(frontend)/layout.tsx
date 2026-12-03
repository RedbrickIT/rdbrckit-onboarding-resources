import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ImageDragGuard from "@/components/ImageDragGuard";
import { dmSerifDisplay, figtree } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "IT Onboarding Resources | Redbrick",
  description:
    "Email signatures, wallpapers, and account icons for new Redbrick employees.",
  // The tab icon is app/icon.png and the share image is opengraph-image.png
  // beside this file; Next emits their tags. With no metadataBase, Next roots
  // the share image's URL at Vercel's production or branch URL per deployment.
  // This only asks X for the large card that fits the 1200 × 630 image.
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSerifDisplay.variable} ${figtree.variable}`}
    >
      <body>
        <ImageDragGuard />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
