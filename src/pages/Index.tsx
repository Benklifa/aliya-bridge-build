import Layout from "@/components/Layout";
import Hero from "@/components/Hero";
import DidYouKnowTicker from "@/components/DidYouKnowTicker";
import HomeBlueViewBand from "@/components/HomeBlueViewBand";
import HomeTeamStrip from "@/components/HomeTeamStrip";
import HomeHowItWorks from "@/components/HomeHowItWorks";

const Index = () => {
  return (
    <Layout>
      <Hero />
      <HomeBlueViewBand />
      <DidYouKnowTicker />
      <HomeHowItWorks />
      <HomeTeamStrip />
    </Layout>
  );
};

export default Index;
