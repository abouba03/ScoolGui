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
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.scoolgui.com"),
  title: {
    default: "ScoolGui - Plateforme Intelligente",
    template: `%s | ScoolGui - Plateforme Intelligente`,
  },
  description: "Une plateforme intelligente pour étudier...",
  keywords: ["scoolgui", "ScoolGui", "education", "software"],
  openGraph: {
    url: "https://www.scoolgui.com",
    title: "ScoolGui - Plateforme Intelligente",
    description: "Une plateforme intelligente pour étudier, s’exercer, et s’évaluer dans un univers moderne et interactif.",
    images: ["https://www.scoolgui.com/assets/logo.png"],
    type: "website",
  },
  icons: {
    icon: "/favicon.png",
  },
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
        <body className={inter.className}>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
          >
            {children}
            <Toaster />
          </ThemeProvider>
        </body>
        <GoogleAnalytics gaId={`${AnalyticsID}`} />
      </html>
    </ClerkProvider>
  );
}
