import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import PropertiesSection from "@/components/PropertiesSection";
import AboutSection from "@/components/AboutSection";
import ContactForm from "@/components/ContactForm";
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";
import { AnnouncementPopup } from "@/components/AnnouncementPopup";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <HeroSection />
      <PropertiesSection />
      <AboutSection />
      <ContactForm />
      <TestimonialsSection />
      <Footer />
      <Chatbot />
      <AnnouncementPopup />
    </div>
  );
};

export default Index;
