import {
  ClerkProvider,
  SignInButton,
  SignedIn,
  SignedOut,
  UserButton
} from '@clerk/nextjs'

import { Chatbot } from "@/components/chat-bot";
import { scoolGuiInfo } from "@/components/chat-data-info";

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { GoogleAnalytics } from '@next/third-parties/google'

import "./globals.css";
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ScoolGui",
  description: "La plateforme d'etude pour une Guinée meilleure",
};

const ApiBot = process.env.NEXT_PUBLIC_CHAT_API_URL;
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
            <Chatbot
              apiUrl={ApiBot || ""}
              companyInfo={scoolGuiInfo}
            />
            <Toaster />
          </ThemeProvider>
        </body>
        <GoogleAnalytics gaId={`${AnalyticsID}`} />
      </html>
    </ClerkProvider>
  );
}
