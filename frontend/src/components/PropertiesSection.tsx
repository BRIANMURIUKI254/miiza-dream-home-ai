import PropertyCard from "./PropertyCard";
import { motion } from "framer-motion";
import heroImage1 from "@/assets/hero-property-1.jpg";
import heroImage2 from "@/assets/hero-property-2.jpg";
import heroImage3 from "@/assets/hero-property-3.jpg";

const properties = [
  {
    id: 1,
    image: heroImage1,
    title: "Langata Heritage House",
    location: "Nairobi, Kenya",
    price: "USD 150 /night",
    bedrooms: 3,
    bathrooms: 2,
    area: "1,800 sqft",
    type: "rent" as const,
    propertyType: "House",
    guests: 6,
  },
  {
    id: 2,
    image: heroImage2,
    title: "Kasarani Family Villa",
    location: "Nairobi, Kenya",
    price: "USD 200 /night",
    bedrooms: 5,
    bathrooms: 3,
    area: "2,500 sqft",
    type: "rent" as const,
    propertyType: "Villa",
    guests: 10,
  },
  {
    id: 3,
    image: heroImage3,
    title: "Westlands Business Suite",
    location: "Nairobi, Kenya",
    price: "USD 180 /night",
    bedrooms: 2,
    bathrooms: 2,
    area: "1,200 sqft",
    type: "rent" as const,
    propertyType: "Apartment",
    guests: 4,
  },
  {
    id: 4,
    image: heroImage1,
    title: "Historic Swahili House",
    location: "Mombasa, Kenya",
    price: "USD 120 /night",
    bedrooms: 3,
    bathrooms: 2,
    area: "1,600 sqft",
    type: "rent" as const,
    propertyType: "Traditional_home",
    guests: 6,
  },
  {
    id: 5,
    image: heroImage2,
    title: "Nyali Beach Villa",
    location: "Mombasa, Kenya",
    price: "USD 250 /night",
    bedrooms: 4,
    bathrooms: 3,
    area: "2,200 sqft",
    type: "rent" as const,
    propertyType: "Villa",
    guests: 8,
  },
  {
    id: 6,
    image: heroImage3,
    title: "Umoja Wellness Retreat",
    location: "Nairobi, Kenya",
    price: "USD 130 /night",
    bedrooms: 2,
    bathrooms: 2,
    area: "1,100 sqft",
    type: "rent" as const,
    propertyType: "House",
    guests: 4,
  },
  {
    id: 7,
    image: heroImage1,
    title: "Mayfair Luxury Apartment",
    location: "London, United Kingdom",
    price: "USD 450 /night",
    bedrooms: 3,
    bathrooms: 2,
    area: "1,500 sqft",
    type: "rent" as const,
    propertyType: "Apartment",
    guests: 6,
  },
  {
    id: 8,
    image: heroImage2,
    title: "Dubai Marina Penthouse",
    location: "Dubai, UAE",
    price: "USD 800 /night",
    bedrooms: 4,
    bathrooms: 3,
    area: "3,200 sqft",
    type: "rent" as const,
    propertyType: "Apartment",
    guests: 8,
  },
  {
    id: 9,
    image: heroImage3,
    title: "Manhattan Skyline Suite",
    location: "New York, USA",
    price: "USD 650 /night",
    bedrooms: 2,
    bathrooms: 2,
    area: "1,200 sqft",
    type: "rent" as const,
    propertyType: "Apartment",
    guests: 4,
  },
  {
    id: 10,
    image: heroImage1,
    title: "Cape Town Waterfront Villa",
    location: "Cape Town, South Africa",
    price: "USD 320 /night",
    bedrooms: 4,
    bathrooms: 3,
    area: "2,800 sqft",
    type: "rent" as const,
    propertyType: "Villa",
    guests: 8,
  },
  {
    id: 11,
    image: heroImage2,
    title: "Lagos Island Penthouse",
    location: "Lagos, Nigeria",
    price: "USD 280 /night",
    bedrooms: 3,
    bathrooms: 2,
    area: "2,100 sqft",
    type: "rent" as const,
    propertyType: "Apartment",
    guests: 6,
  },
  {
    id: 12,
    image: heroImage3,
    title: "Cairo Nile View Apartment",
    location: "Cairo, Egypt",
    price: "USD 180 /night",
    bedrooms: 2,
    bathrooms: 2,
    area: "1,400 sqft",
    type: "rent" as const,
    propertyType: "Apartment",
    guests: 4,
  },
];

const PropertiesSection = () => {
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
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6 text-foreground">
            Featured Properties
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover our handpicked selection of premium properties
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 max-w-7xl mx-auto"
        >
          {properties.map((property) => (
            <PropertyCard key={property.id} {...property} />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default PropertiesSection;
