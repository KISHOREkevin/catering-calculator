import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Tamil } from "next/font/google";
import { AppNav } from "@/components/app-nav";
import { LanguageProvider } from "@/components/language-provider";
import { PwaRegister } from "@/components/pwa-register";
import { RouteTransition } from "@/components/route-transition";
import { AppFeedbackProvider } from "@/components/ui/app-feedback";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoTamil = Noto_Sans_Tamil({
  variable: "--font-noto-tamil",
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "CaterCalc — Catering Ingredient & Budget Calculator",
  description:
    "Manage ingredients and prices, create dishes with exact recipes, and generate instant ingredient quantity and budget reports for any guest count.",
  icons: {
    icon: [
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CaterCalc",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0f766e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${notoTamil.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#f8f7f4] text-zinc-900 overflow-x-hidden print:overflow-visible print:block">
        <LanguageProvider>
          <AppFeedbackProvider>
            <AppNav />
            <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:py-8 print:max-w-none print:p-0 print:m-0 print:block">
              <Suspense fallback={children}>
                <RouteTransition>{children}</RouteTransition>
              </Suspense>
            </main>
            <footer className="no-print hidden md:block border-t border-[#e5e2d9] py-4 text-center text-xs text-zinc-500">
              CaterCalc · English / தமிழ்
            </footer>
            <PwaRegister />
          </AppFeedbackProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
