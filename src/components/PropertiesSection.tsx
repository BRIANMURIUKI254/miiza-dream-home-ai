import PropertyCard from "./PropertyCard";
import heroImage1 from "@/assets/hero-property-1.jpg";
import heroImage2 from "@/assets/hero-property-2.jpg";
import heroImage3 from "@/assets/hero-property-3.jpg";

const properties = [
  {
    id: 1,
    image: heroImage1,
    title: "Modern Luxury Apartment",
    location: "Downtown, City Center",
    price: "$450,000",
    bedrooms: 3,
    bathrooms: 2,
    area: "1,800 sqft",
    type: "sale" as const,
  },
  {
    id: 2,
    image: heroImage2,
    title: "Contemporary Villa",
    location: "Suburbia, Green Valley",
    price: "$3,200",
    bedrooms: 4,
    bathrooms: 3,
    area: "2,500 sqft",
    type: "rent" as const,
  },
  {
    id: 3,
    image: heroImage3,
    title: "Executive Office Space",
    location: "Business District",
    price: "$750,000",
    bedrooms: 0,
    bathrooms: 4,
    area: "3,200 sqft",
    type: "sale" as const,
  },
];

const PropertiesSection = () => {
  return (
    <section id="properties" className="py-12 sm:py-16 lg:py-20 bg-secondary">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-12 sm:mb-16 animate-fade-in">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6 text-foreground">
            Featured Properties
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover our handpicked selection of premium properties
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {properties.map((property) => (
            <PropertyCard key={property.id} {...property} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PropertiesSection;
