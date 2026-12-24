import Hero from "@/app/components/Homepage/Hero";
import Statement from "@/app/components/Homepage/Statement";
import AnalysisMoment from "@/app/components/Homepage/AnalysisMoment";
import JournalsRail from "@/app/components/Homepage/JournalsRail";
import PublishMoment from "@/app/components/Homepage/PublishMoment";
import Cta from "@/app/components/Homepage/Cta";
import { Rule } from "@/app/components/Homepage/motion";
import Footer from "@/app/components/Layout/Footer";

// Sections are separated by a short divider, like in a newsletter.
export default function HomePage() {
  return (
    <>
      <Hero />
      <Statement />
      <AnalysisMoment />
      <Rule />
      <JournalsRail />
      <Rule />
      <PublishMoment />
      <Rule />
      <Cta />
      <Footer />
    </>
  );
}
