import { Metadata } from "next";
import { Faq } from "./_components/Faq";
import { Footer } from "./_components/Footer";
import { LandingExperience } from "./_components/LandingExperience";
import { Navbar } from "./_components/Navbar";
import { landingFaqItems } from "@/lib/landing-content";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.scoolgui.com"),
  title: {
    absolute: "ScoolGui | Plateforme éducative en Guinée",
  },
  description: "Cours interactifs, quiz, exercices et classes virtuelles pour aider les élèves à apprendre et progresser en Guinée.",
  keywords: ["ScoolGui", "éducation en Guinée", "cours en ligne", "classe virtuelle", "quiz éducatifs"],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "ScoolGui | Plateforme éducative en Guinée",
    description: "Cours interactifs, quiz, exercices et classes virtuelles pour aider les élèves à apprendre et progresser.",
    url: "https://www.scoolgui.com",
    siteName: "ScoolGui",
    images: [{
      url: "/logo-officiel.png",
      alt: "Logo ScoolGui",
    }],
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScoolGui | Plateforme éducative en Guinée",
    description: "Cours interactifs, quiz, exercices et classes virtuelles pour aider les élèves à apprendre et progresser.",
    images: ["/logo-officiel.png"],
  },
  icons: {
    icon: "/favicon.png",
    apple: "/icon-192.png",
  },
};

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": "https://www.scoolgui.com/#organization",
        name: "ScoolGui",
        url: "https://www.scoolgui.com/",
        logo: {
          "@type": "ImageObject",
          url: "https://www.scoolgui.com/logo-officiel.png",
        },
        description: "Plateforme éducative en français proposant des cours interactifs, des exercices, des quiz, un suivi de progression et un Mentor IA, avec un programme adapté aux élèves en Guinée.",
        email: "contact@scoolgui.com",
        telephone: "+224 627 08 10 29",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Conakry",
          addressCountry: "GN",
        },
        sameAs: ["https://www.instagram.com/scoolgui/"],
      },
      {
        "@type": "WebSite",
        "@id": "https://www.scoolgui.com/#website",
        url: "https://www.scoolgui.com/",
        name: "ScoolGui",
        inLanguage: "fr",
        publisher: { "@id": "https://www.scoolgui.com/#organization" },
      },
      {
        "@type": "WebPage",
        "@id": "https://www.scoolgui.com/#webpage",
        url: "https://www.scoolgui.com/",
        name: "ScoolGui | Plateforme éducative en Guinée",
        inLanguage: "fr",
        isPartOf: { "@id": "https://www.scoolgui.com/#website" },
        about: { "@id": "https://www.scoolgui.com/#organization" },
      },
      {
        "@type": "FAQPage",
        mainEntity: landingFaqItems.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: {
            "@type": "Answer",
            text: a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <LandingExperience />
      <Faq />
      <Footer />
    </>
  )
}