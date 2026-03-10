import { useNavigate } from "react-router-dom";
import { useQuery } from '@tanstack/react-query';
import PropertyCard from "./PropertyCard";
import { motion } from "framer-motion";
import { propertiesApi, getPropertyImageUrl, formatPropertyPrice, getDisplayArea, getDisplayBedrooms, type Property } from "@/services/api";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const PropertiesSection = () => {
  const navigate = useNavigate();

  // Use React Query for fetching featured properties with proper cache management
  const { data: properties = [], isLoading, error } = useQuery({
    queryKey: ['featured', 'properties'],
    queryFn: () => propertiesApi.getFeatured(8), // Limit to 8 properties
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: true, // Refetch when component mounts
  });
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <section id="properties" className="py-12 sm:py-16 lg:py-20 bg-secondary">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 sm:mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            Featured Properties
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-6">
            Discover our handpicked selection of premium properties
          </p>
          {properties.length > 0 && (
            <div className="flex gap-4 justify-center mt-4">
              <Button
                onClick={() => navigate("/properties?featured=true")}
                variant="outline"
              >
                View All Featured Properties
              </Button>
              <Button
                onClick={() => navigate("/properties")}
                variant="default"
              >
                View All Properties
              </Button>
            </div>
          )}
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Unable to load properties. Please try again later.</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No featured properties available at the moment.</p>
            <Button
              onClick={() => navigate("/properties")}
              variant="outline"
            >
              Browse All Properties
            </Button>
          </div>
        ) : (
          <>
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 max-w-7xl mx-auto"
            >
              {properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  id={property.id}
                  image={getPropertyImageUrl(property)}
                  title={property.title}
                  location={property.location}
                  price={formatPropertyPrice(property)}
                  bedrooms={getDisplayBedrooms(property)}
                  bathrooms={property.bathrooms}
                  area={getDisplayArea(property)}
                  type={property.type}
                  propertyType={property.property_type}
                  guests={property.guests || property.max_guests}
                  slug={property.slug}
                />
              ))}
            </motion.div>
            {properties.length >= 12 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="text-center mt-12"
              >
                <Button
                  onClick={() => navigate("/properties")}
                  size="lg"
                  className="px-8"
                >
                  View All Properties
                </Button>
              </motion.div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default PropertiesSection;
