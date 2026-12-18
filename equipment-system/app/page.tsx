import { Footer } from "@/components/landing/Footer"
import { Hero } from "@/components/landing/Hero"
import { HowItWorks } from "@/components/landing/HowItWorks"
import { Navbar } from "@/components/landing/Navbar"
import { AboutSection, FAQSection } from "@/components/landing/InfoSections"

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <AboutSection />
        <FAQSection />
      </main>
      <Footer />
    </>
  )
}
