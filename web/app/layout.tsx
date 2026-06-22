import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NewsletterBadge } from "@/components/NewsletterBadge";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mountain Lodge",
  description: "A mountain retreat for rest, adventure, and fine dining.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col pl-14 sm:pl-16">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <NewsletterBadge />
        <Toaster />
      </body>
    </html>
  );
}
