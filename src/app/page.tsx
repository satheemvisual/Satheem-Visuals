import { Suspense } from "react";
import { BackgroundLines } from "@/components/BackgroundLines";
import { FloatingHeader } from "@/components/FloatingHeader";
import { HeroAndAbout } from "@/components/HeroAndAbout";
import { ServicesSection } from "@/components/ServicesSection";
import { SkillsetSection } from "@/components/SkillsetSection";
import { SelectedWorksSection } from "@/components/SelectedWorksSection";
import { FooterSection } from "@/components/FooterSection";
import { getCachedPortfolioData } from "@/lib/portfolioStore";

async function PortfolioSections() {
  const portfolio = await getCachedPortfolioData();

  return (
    <>
      <HeroAndAbout
        heroCards={portfolio.heroCards}
        extraPosters={portfolio.heroLoopExtraPosters}
        extraVideos={portfolio.heroLoopExtraVideos}
      />
      <ServicesSection services={portfolio.services} />
      <SkillsetSection />
      <SelectedWorksSection works={portfolio.selectedWorks} />
      <FooterSection />
    </>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen w-full bg-[#121212] text-white">
      <BackgroundLines />
      <FloatingHeader />
      <Suspense fallback={<div className="min-h-screen w-full bg-[#121212]" />}>
        <PortfolioSections />
      </Suspense>
    </main>
  );
}
