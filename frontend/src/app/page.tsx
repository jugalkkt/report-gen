import { Nav } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { ComparisonBlock } from "@/components/landing/ComparisonBlock";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <>
      <Nav />
      <main className="pt-16">
        <Hero />
        <ComparisonBlock />
      </main>
      <Footer />
    </>
  );
}
