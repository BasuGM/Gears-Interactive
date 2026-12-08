import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Footer, Header } from "@/components/site";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "GearLab — The Mechanics of Motion", template: "%s · GearLab" },
  description: "Discover the engineering behind every rotation through real-time gear simulations and visual lessons.",
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/gearlab.svg` },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
    <body>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header/>
      <main id="main">{children}</main>
      <Footer/>
    </body>
  </html>;
}
