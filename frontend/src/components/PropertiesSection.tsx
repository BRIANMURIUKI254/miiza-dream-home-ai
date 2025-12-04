import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PropertyCard from "./PropertyCard";
import { motion } from "framer-motion";
import { propertiesApi, getPropertyImageUrl, formatPropertyPrice, type Property } from "@/services/api";
import { Loader2, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const PropertiesSection = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeaturedProperties = async () => {
      try {
        setLoading(true);
        setError(null);
        const featuredProperties = await propertiesApi.getFeatured(8);
        setProperties(featuredProperties);
      } catch (err) {
        console.error("Error fetching featured properties:", err);
        setError(err instanceof Error ? err.message : "Failed to load properties");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProperties();
  }, []);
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
          <div className="flex items-center justify-center gap-2 mb-4">
            <Star className="h-6 w-6 text-primary fill-primary" />
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">
              Featured Properties
            </h2>
            <Star className="h-6 w-6 text-primary fill-primary" />
          </div>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-6">
            Discover our handpicked selection of premium properties
          </p>
          {properties.length > 0 && (
            <Button
              onClick={() => navigate("/properties")}
              variant="outline"
              className="mt-4"
            >
              View All Properties
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </motion.div>

        {loading ? (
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
              <ArrowRight className="ml-2 h-4 w-4" />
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
                  bedrooms={property.bedrooms}
                  bathrooms={property.bathrooms}
                  area={property.area}
                  type={property.type}
                  propertyType={property.property_type}
                  guests={property.guests || property.max_guests}
                />
              ))}
            </motion.div>
            {properties.length >= 8 && (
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
                  <ArrowRight className="ml-2 h-5 w-5" />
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
