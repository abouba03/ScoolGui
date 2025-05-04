import { Faq } from "./_components/Faq";
import { Footer } from "./_components/Footer";
import { Hero } from "./_components/Hero";
import { Navbar } from "./_components/Navbar";
import { Pricing } from "./_components/Pricing";
import { StatsAndCommunity } from "./_components/StatsAndPartners";
import { Testimonials } from "./_components/Testimonials";
import { TracksSection } from "./_components/TracksSection";
import { WhyChooseUs } from "./_components/WhyChooseUs";

export default function LandingPage() {
  
  return (
    <>
      <Navbar />
      <Hero />
      <WhyChooseUs />
      <StatsAndCommunity />
      <Testimonials />
      <Pricing/>
      <Faq/>
      <Footer />
      {/* 👉 autres composants viendront ici */}
    </>
  )
}
