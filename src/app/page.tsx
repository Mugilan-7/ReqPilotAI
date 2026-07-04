import { Background } from '@/features/landing/components/background'
import { Navbar } from '@/features/landing/components/Navbar'
import { HeroSection } from '@/features/landing/components/HeroSection'
import { TrustedCompanies } from '@/features/landing/components/TrustedCompanies'
import { FeatureCards } from '@/features/landing/components/FeatureCards'
import { InteractiveWorkflow } from '@/features/landing/components/InteractiveWorkflow'
import { DashboardPreview } from '@/features/landing/components/DashboardPreview'
import { TemplatesSection } from '@/features/landing/components/TemplatesSection'
import { DocumentationSection } from '@/features/landing/components/DocumentationSection'
import { AboutSection } from '@/features/landing/components/AboutSection'
import { AIMeetingPreview } from '@/features/landing/components/AIMeetingPreview'
import { GeneratedDocuments } from '@/features/landing/components/GeneratedDocuments'
import { GeneratedDiagrams } from '@/features/landing/components/GeneratedDiagrams'
import { Testimonials } from '@/features/landing/components/Testimonials'
import { FAQSection } from '@/features/landing/components/FAQSection'
import { Footer } from '@/features/landing/components/Footer'

export default function LandingPage() {
  return (
    <>
      <Background />
      <Navbar />
      <main className="relative z-10">
        <HeroSection />
        <TrustedCompanies />
        <FeatureCards />
        <InteractiveWorkflow />
        <TemplatesSection />
        <DocumentationSection />
        <AboutSection />
        <DashboardPreview />
        <AIMeetingPreview />
        <GeneratedDocuments />
        <GeneratedDiagrams />
        <Testimonials />
        <FAQSection />
      </main>
      <Footer />
    </>
  )
}
