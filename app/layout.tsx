import {
  ClerkProvider
} from '@clerk/nextjs';

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { GoogleAnalytics } from '@next/third-parties/google';

import "./globals.css";
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ["latin"] });

const APP_DEFAULT_TITLE = 'ScoolGui - Plateforme Intelligente'
const APP_DESCRIPTION = 'Une plateforme intelligente pour étudier, s’exercer, et s’évaluer dans un univers moderne et interactif.'

export const metadata: Metadata = {
  metadataBase: new URL("https://www.scoolgui.com"),
  keywords: ["scoolgui", "ScoolGui ", "scool", "school", "gui", "guine", "plateforme", "education", "software", "development",],
  title: {
    default: APP_DEFAULT_TITLE,
    template: `%s | ${APP_DEFAULT_TITLE}`,
  },
  openGraph: {
    description: APP_DESCRIPTION,
    images: "https://www.scoolgui.com/assets/logo.png",
  }
}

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
          {/* ✅ Favicon ici */}
          <link rel="icon" href="/favicon.png" type="image/png" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        </head>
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
