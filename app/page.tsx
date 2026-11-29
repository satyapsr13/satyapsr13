import ArchitectureExplorer from "@/components/ArchitectureExplorer";
import Contact, { Footer } from "@/components/Contact";
import Experience from "@/components/Experience";
import Hero from "@/components/Hero";
import LifeOutsideCode from "@/components/LifeOutsideCode";
import Nav from "@/components/Nav";
import PortfolioProvider from "@/components/PortfolioProvider";
import Projects from "@/components/Projects";
import Stack from "@/components/Stack";

export default function Home() {
  return (
    <PortfolioProvider>
      <Nav />
      <main>
        <Hero />
        <ArchitectureExplorer />
        <Experience />
        <Projects />
        <Stack />
        <LifeOutsideCode />
        <Contact />
      </main>
      <Footer />
    </PortfolioProvider>
  );
}
