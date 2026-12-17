"use client";

import { LandingNav } from "./landing-nav";
import { Hero } from "./hero";
import { AnalyticsShowcase, Benefits, Features, StatsStrip } from "./features";
import { Faq, FinalCta, Footer, Pricing, Testimonials } from "./conversion";

export function LandingPage() {
  return (
    <div className="aurora-shell relative overflow-x-hidden">
      <LandingNav />
      <main>
        <Hero />
        <StatsStrip />
        <Features />
        <Benefits />
        <AnalyticsShowcase />
        <Testimonials />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
