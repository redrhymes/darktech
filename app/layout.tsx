import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";

import "@/app/globals.css";
import { Footer } from "@/components/layout/Footer";
import { GlobalExperience } from "@/components/layout/GlobalExperience";
import { Navbar } from "@/components/layout/Navbar";
import { ProgressiveBlur } from "@/components/layout/ProgressiveBlur";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { siteConfig } from "@/lib/data";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Dark-Tech Digital Studio`,
    template: `%s | ${siteConfig.name}`
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "performance marketing agency",
    "D2C growth marketing",
    "startup marketing agency",
    "paid media",
    "SEO",
    "brand strategy",
    "web design"
  ],
  authors: [
    {
      name: siteConfig.name
    }
  ],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  formatDetection: {
    email: false,
    address: false,
    telephone: false
  },
  alternates: {
    canonical: "/"
  },
  icons: {
    icon: "/icon.svg"
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: siteConfig.name,
    title: `${siteConfig.name} | Dark-Tech Digital Studio`,
    description: siteConfig.description,
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} monochrome digital studio`
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | Dark-Tech Digital Studio`,
    description: siteConfig.description,
    images: ["/og-image.svg"]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FFFFFF",
  colorScheme: "light"
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={cn(inter.variable, spaceGrotesk.variable)}>
      <head>
        <link
          rel="preload"
          as="image"
          href="/bg.png"
          fetchPriority="high"
        />
      </head>
      <body className="relative isolate bg-background font-body text-foreground-muted antialiased">
        <SmoothScroll>
          <GlobalExperience />
          <div className="relative z-10">
            <Navbar />
            <main id="main-content">{children}</main>
            <Footer />
            <ProgressiveBlur />
          </div>
        </SmoothScroll>
      </body>
    </html>
  );
}
