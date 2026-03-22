import { Metadata } from "next";
import { Faq } from "./_components/Faq";
import { Footer } from "./_components/Footer";
import { Hero } from "./_components/Hero";
import { Navbar } from "./_components/Navbar";
import { Pricing } from "./_components/Pricing";
import { StatsAndCommunity } from "./_components/StatsAndPartners";
import { Testimonials } from "./_components/Testimonials";
import { VirtualClassFeatures } from "./_components/VirtualClassFeatures";
import { WhyChooseUs } from "./_components/WhyChooseUs";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.scoolgui.com"),
  title: {
    default: "ScoolGui - Plateforme Intelligente",
    template: `%s | ScoolGui - Plateforme Intelligente`,
  },
  description: "Une plateforme intelligente pour étudier, s'exercer, et s'évaluer dans un univers moderne et interactif.",
  keywords: ["scoolgui", "éducation", "plateforme éducative", "apprentissage en ligne", "Guinée"],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ScoolGui - Plateforme Intelligente",
    description: "Une plateforme intelligente pour étudier, s'exercer, et s'évaluer dans un univers moderne et interactif.",
    url: "https://www.scoolgui.com",
    siteName: "ScoolGui",
    images: [
      {
        url: "https://www.scoolgui.com/assets/logo.png",
        width: 800,
        height: 600,
        alt: "ScoolGui Logo",
      },
    ],
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScoolGui - Plateforme Intelligente",
    description: "Une plateforme intelligente pour étudier, s'exercer, et s'évaluer dans un univers moderne et interactif.",
    images: ["https://www.scoolgui.com/assets/logo.png"],
  },
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "ScoolGui",
    url: "https://www.scoolgui.com",
    logo: "https://www.scoolgui.com/assets/logo.png",
    description: "Plateforme éducative intelligente",
    address: {
      "@type": "PostalAddress",
      addressCountry: "GN",
      addressRegion: "Conakry",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+224 627 08 10 29",
      contactType: "customer support",
      areaServed: "GN",
      availableLanguage: ["fr", "pt", "en"],
    },
    sameAs: [],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <Hero />
      <VirtualClassFeatures />
      <WhyChooseUs />
      <StatsAndCommunity />
      <Testimonials />
      <Pricing />
      <Faq />
      <Footer />
    </>
  )
}