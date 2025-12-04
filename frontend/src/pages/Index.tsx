import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import PropertiesSection from "@/components/PropertiesSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen overflow-x-hidden w-full">
      <Navigation />
      <HeroSection />
      <PropertiesSection />
      <TestimonialsSection />
      <Footer />
    </div>
  );
};

export default Index;
