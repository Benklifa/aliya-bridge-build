import Layout from "@/components/Layout";
import Hero from "@/components/Hero";
import LifeMoments from "@/components/LifeMoments";
import HomeHowItWorks from "@/components/HomeHowItWorks";
import HomeConsultationCta from "@/components/HomeConsultationCta";
import MobileCtaBar from "@/components/MobileCtaBar";

// Short homepage: hero (with Michael and Lisa + temporary hedging sticker), doors, how it works, CTA.
// Did You Know and the DRAFT PDF form now live on /life-events/aliya; services detail on /services; full bios on /about.
const Index = () => {
  return (
    <Layout>
      <Hero />
      <LifeMoments />
      <HomeHowItWorks />
      <HomeConsultationCta />
      <MobileCtaBar targetId="consultation" showAfterScrollRatio={0.5} />
    </Layout>
  );
};

export default Index;
