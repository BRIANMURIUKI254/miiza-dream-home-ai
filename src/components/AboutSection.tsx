import { Building2, Search, Key } from "lucide-react";

const AboutSection = () => {
  const steps = [
    {
      icon: Search,
      title: "Book",
      description: "Browse and select your ideal property from our extensive collection",
    },
    {
      icon: Building2,
      title: "Stay",
      description: "Experience hassle-free living in modern, well-maintained spaces",
    },
    {
      icon: Key,
      title: "Relax",
      description: "Enjoy peace of mind with our professional property management",
    },
  ];

  return (
    <section id="about" className="py-20 bg-primary text-primary-foreground">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Modern Spaces - Hassle Free
          </h2>
          <p className="text-xl opacity-90 max-w-3xl mx-auto">
            At MiiZA Realtors, we make finding and managing your perfect property effortless
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-16">
          {steps.map((step, index) => (
            <div
              key={index}
              className="text-center group hover:transform hover:scale-105 transition-all duration-300"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent text-accent-foreground mb-6 group-hover:shadow-accent transition-all">
                <step.icon className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-bold mb-4">{step.title}</h3>
              <p className="text-lg opacity-80">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
