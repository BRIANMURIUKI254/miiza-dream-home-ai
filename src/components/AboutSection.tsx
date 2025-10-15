import { Building2, Home, Briefcase, Heart } from "lucide-react";
import { Button } from "./ui/button";

const AboutSection = () => {
  const services = [
    {
      icon: Home,
      title: "Residential Properties",
      description: "Find your dream home from our curated selection of modern apartments and houses.",
    },
    {
      icon: Briefcase,
      title: "Commercial Spaces",
      description: "Prime locations for your business with flexible leasing options.",
    },
    {
      icon: Building2,
      title: "Office Solutions",
      description: "Professional workspaces designed to inspire productivity and growth.",
    },
  ];

  return (
    <section id="about" className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            Your Trusted Partner in Real Estate
          </h2>
          <p className="text-xl text-muted-foreground">
            At MiZA Realtors, we're committed to making your property journey seamless and successful. 
            Whether you're looking to rent, buy, or invest, our expert team is here to guide you 
            every step of the way with personalized service and local market expertise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          {services.map((service, index) => (
            <div
              key={index}
              className="bg-card p-8 rounded-xl border hover:shadow-lg transition-all duration-300 hover:border-accent/50"
            >
              <div className="w-14 h-14 rounded-full bg-accent/10 text-accent flex items-center justify-center mb-6">
                <service.icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-foreground">{service.title}</h3>
              <p className="text-muted-foreground mb-6">{service.description}</p>
              <Button variant="link" className="px-0 text-accent hover:no-underline">
                Learn more
              </Button>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 text-accent mb-6">
            <Heart className="h-8 w-8" />
          </div>
          <h3 className="text-2xl font-semibold mb-4 text-foreground">Our Commitment</h3>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            We believe in building lasting relationships through transparency, integrity, 
            and exceptional service. Your satisfaction is our top priority.
          </p>
          <Button size="lg" className="bg-accent hover:bg-accent/90">
            Explore Our Properties
          </Button>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
