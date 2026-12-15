import Layout from "@/components/Layout";
import Hero from "@/components/Hero";
import HomeWhoWeHelp from "@/components/HomeWhoWeHelp";
import HomeTeam from "@/components/HomeTeam";
import WhyUs from "@/components/WhyUs";
import DidYouKnowTicker from "@/components/DidYouKnowTicker";
import HomeServices from "@/components/HomeServices";
import HomeHowItWorks from "@/components/HomeHowItWorks";
import HomeLeadMagnetDraft from "@/components/HomeLeadMagnetDraft";
import HomeConsultationCta from "@/components/HomeConsultationCta";
import MobileCtaBar from "@/components/MobileCtaBar";

const Index = () => {
  return (
    <Layout>
      <Hero />
      <HomeWhoWeHelp />
      <HomeTeam />
      <WhyUs />
      <DidYouKnowTicker />
      <HomeServices />
      <HomeHowItWorks />
      <HomeLeadMagnetDraft />
      <HomeConsultationCta />
      <MobileCtaBar targetId="consultation" showAfterScrollRatio={0.6} />
    </Layout>
  );
};

export default Index;
