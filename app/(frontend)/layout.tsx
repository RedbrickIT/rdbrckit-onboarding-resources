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
