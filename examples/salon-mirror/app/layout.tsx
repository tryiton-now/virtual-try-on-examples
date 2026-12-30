import type { Metadata, Viewport } from "next";
import { Reenie_Beanie, Geist } from "next/font/google";

import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const marker = Reenie_Beanie({ variable: "--font-reenie-beanie", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Salon mirror",
  description: "A live hairstyle mirror for a portrait screen in your salon. Built with the TryItOn API.",
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${marker.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
