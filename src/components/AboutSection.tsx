import { Building2, Home, Briefcase, Heart } from "lucide-react";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const AboutSection = () => {
  const navigate = useNavigate();
  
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section id="about" className="py-12 sm:py-16 lg:py-20 bg-background">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto mb-12 sm:mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6 text-foreground">
            Your Trusted Partner in Real Estate
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
            At MiZA Realtors, we're committed to making your property journey seamless and successful. 
            Whether you're looking to rent, buy, or invest, our expert team is here to guide you 
            every step of the way with personalized service and local market expertise.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mt-12 sm:mt-16"
        >
          {services.map((service, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-card p-6 sm:p-8 rounded-xl border hover:shadow-lg transition-all duration-300 hover:border-accent/50"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-accent/10 text-accent flex items-center justify-center mb-4 sm:mb-6">
                <service.icon className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-3 text-foreground">{service.title}</h3>
              <p className="text-muted-foreground mb-4 sm:mb-6 text-sm sm:text-base leading-relaxed">{service.description}</p>
              <Button variant="link" className="px-0 text-accent hover:no-underline text-sm sm:text-base">
                Learn more
              </Button>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-16 sm:mt-20 text-center"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-accent/10 text-accent mb-4 sm:mb-6">
            <Heart className="h-6 w-6 sm:h-8 sm:w-8" />
          </div>
          <h3 className="text-xl sm:text-2xl font-semibold mb-3 sm:mb-4 text-foreground">Our Commitment</h3>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-6 sm:mb-8 leading-relaxed">
            We believe in building lasting relationships through transparency, integrity, 
            and exceptional service. Your satisfaction is our top priority.
          </p>
          <Button 
            size="lg" 
            className="bg-accent hover:bg-accent/90 w-full sm:w-auto"
            onClick={() => navigate('/properties')}
          >
            Explore Our Properties
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
