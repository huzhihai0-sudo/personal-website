import { AboutSection } from "@/components/AboutSection";
import { ArticlesSection } from "@/components/ArticlesSection";
import { ContactSection } from "@/components/ContactSection";
import { HeroSection } from "@/components/HeroSection";
import { InsightsSection } from "@/components/InsightsSection";
import { Navbar } from "@/components/Navbar";
import { ProjectsSection } from "@/components/ProjectsSection";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="relative min-h-dvh">
        <HeroSection />
        <AboutSection />
        <InsightsSection />
        <ProjectsSection />
        <ArticlesSection />
        <ContactSection />
      </main>
    </>
  );
}
