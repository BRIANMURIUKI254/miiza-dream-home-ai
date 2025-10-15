import Navigation from "@/components/Navigation";
import PropertiesSection from "@/components/PropertiesSection";
import Footer from "@/components/Footer";

const PropertiesPage = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="pt-24">
        <PropertiesSection />
      </main>
      <Footer />
    </div>
  );
};

export default PropertiesPage;
