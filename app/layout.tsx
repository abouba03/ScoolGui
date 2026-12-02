import {
  ClerkProvider
} from '@clerk/nextjs';
import "quill/dist/quill.snow.css";
import "katex/dist/katex.min.css";

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { GoogleAnalytics } from '@next/third-parties/google';

import "./globals.css";
import "./styles/quill-custom.css";
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { InstallPrompt } from "./install-prompt";
import { PwaRegister } from "@/components/pwa-register";
import { AppSplash } from "@/components/app-splash";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.scoolgui.com"),
  title: {
    default: "ScoolGui | Plateforme éducative en Guinée",
    template: `%s | ScoolGui`,
  },
  description: "ScoolGui accompagne les élèves en Guinée avec des cours interactifs, des quiz, des exercices et des classes virtuelles.",
  keywords: ["ScoolGui", "éducation en Guinée", "cours en ligne", "classe virtuelle", "quiz éducatifs", "apprentissage en ligne"],
  manifest: "/manifest.webmanifest",
  applicationName: "ScoolGui",
  authors: [{ name: "ScoolGui" }],
  creator: "ScoolGui",
  publisher: "ScoolGui",
  appleWebApp: {
    capable: true,
    title: "ScoolGui",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    url: "https://www.scoolgui.com",
    siteName: "ScoolGui",
    title: "ScoolGui | Plateforme éducative en Guinée",
    description: "Cours interactifs, quiz, exercices et classes virtuelles pour apprendre et progresser.",
    locale: "fr_FR",
    images: [
      {
        url: "/logo-officiel.png",
        alt: "Logo ScoolGui",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScoolGui | Plateforme éducative en Guinée",
    description: "Cours interactifs, quiz, exercices et classes virtuelles pour apprendre et progresser.",
    images: ["/logo-officiel.png"],
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B4C77",
  colorScheme: "light",
};

const AnalyticsID = process.env.GOOGLE_ANALYTICS_ID;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="fr">
        <head>
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
          <meta name="apple-mobile-web-app-title" content="ScoolGui" />
          <meta name="mobile-web-app-capable" content="yes" />
          <link rel="apple-touch-icon" href="/icon-192.png" />
          <link rel="apple-touch-startup-image" href="/icon-512.png" />
        </head>
        <body className={inter.className}>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
          >
            <AppSplash />
            {children}
            <Toaster />
            <InstallPrompt />
            <PwaRegister />
          </ThemeProvider>
        </body>
        <GoogleAnalytics gaId={`${AnalyticsID}`} />
      </html>
    </ClerkProvider>
  );
}
