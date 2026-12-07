import type { Metadata, Viewport } from "next";
import { Josefin_Sans } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

const josefin = Josefin_Sans({
  subsets: ["latin"],
  variable: "--font-josefin",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Darrel Gautama — Software Engineer",
    template: "%s · Darrel Gautama",
  },
  description:
    "Portfolio of Darrel Gautama, a Software Engineer and Developer based in Tangerang, Indonesia.",
};

export const viewport: Viewport = {
  themeColor: "#242734",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={josefin.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
