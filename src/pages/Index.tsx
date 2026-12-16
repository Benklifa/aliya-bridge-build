import Layout from "@/components/Layout";
import Hero from "@/components/Hero";
import DidYouKnowTicker from "@/components/DidYouKnowTicker";
import HomeHowItWorks from "@/components/HomeHowItWorks";

const Index = () => {
  return (
    <Layout>
      <Hero />
      <DidYouKnowTicker />
      <HomeHowItWorks />
    </Layout>
  );
};

export default Index;
