import { Metadata } from "next";
import { Faq } from "./_components/Faq";
import { Footer } from "./_components/Footer";
import { Hero } from "./_components/Hero";
import { Navbar } from "./_components/Navbar";
import { Pricing } from "./_components/Pricing";
import { StatsAndCommunity } from "./_components/StatsAndPartners";
import { Testimonials } from "./_components/Testimonials";
import { WhyChooseUs } from "./_components/WhyChooseUs";

const APP_DEFAULT_TITLE = 'ScoolGui - Plateforme Intelligente'
const APP_DESCRIPTION = 'Une plateforme intelligente pour étudier, s’exercer, et s’évaluer dans un univers moderne et interactif.'

export const metadata: Metadata = {
  metadataBase: new URL("https://www.scoolgui.com"),
  keywords: ["scoolgui", "ScoolGui ", "scool", "gui", "guine", "plateforme", "education", "software", "development", ],
  title: {
    default: APP_DEFAULT_TITLE,
    template: `%s | ${APP_DEFAULT_TITLE}`,
  },
  openGraph: {
    description: APP_DESCRIPTION,
    images: "https://github.com/user-attachments/assets/c5fb46c4-b71f-442f-a4ce-08bb34879066"
  }

}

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
    </>
  )
}
