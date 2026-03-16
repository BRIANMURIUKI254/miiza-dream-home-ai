import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getPropertyUrl, type Property } from "@/services/api";

interface PropertyCardProps {
  id?: number;
  image: string;
  title: string;
  location: string;
  price: string;
  bedrooms: number | string;
  bathrooms: number | string; // single number or comma-separated e.g. "2,4,7"
  area: string;
  type: "sale" | "rent";
  propertyType?: string;
  guests?: number;
  slug?: string;
}

const PropertyCard = ({
  id = 1,
  image,
  title,
  location,
  price,
  bedrooms,
  bathrooms,
  area,
  type,
  propertyType,
  guests,
  slug,
}: PropertyCardProps) => {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);

  const property: Property = {
    id,
    title,
    slug,
    property_type: propertyType || '',
    status: '',
    city: 'Nairobi',
    location,
    bedrooms: bedrooms ?? '',
    bathrooms: bathrooms ?? '',
    area,
    price,
    display_price: price,
    is_for_sale: type === 'sale',
    is_for_rent: type === 'rent',
    type,
    image,
    guests,
    featured: false,
  };

  const handleCardClick = () => {
    navigate(getPropertyUrl(property));
  };

  const propertyDetailUrl = getPropertyUrl(property);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
      className="h-full"
    >
      <Card 
        className="group overflow-hidden shadow-md hover:shadow-xl rounded-lg h-full flex flex-col cursor-pointer transition-[box-shadow,transform] duration-300 hover:-translate-y-1"
        onClick={handleCardClick}
      >
        <div className="relative overflow-hidden h-32 sm:h-36 bg-gray-200">
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gray-200 animate-pulse" aria-hidden />
          )}
          <img
            src={image || '/placeholder.svg'}
            alt={title}
            className={`w-full h-full object-cover transition-[opacity,transform] duration-300 ease-out ${imageLoaded ? "opacity-100" : "opacity-0"} group-hover:scale-105`}
            loading="lazy"
            decoding="async"
            onLoad={() => setImageLoaded(true)}
            onError={(e) => {
              setImageLoaded(true);
              const target = e.target as HTMLImageElement;
              if (target.src !== '/placeholder.svg' && !target.src.includes('placeholder')) {
                target.src = '/placeholder.svg';
              }
            }}
          />
        </div>
      
      <div className="p-3 flex flex-col flex-grow">
        <div className="mb-2">
          <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>
          {propertyType && (
            <p className="text-xs text-gray-500 mb-1 capitalize">
              {propertyType.replace('_', ' ')}
            </p>
          )}
          <p className="text-xs text-gray-600">
            {location}
          </p>
        </div>
        
        <div className="flex items-center gap-3 text-xs text-gray-600 mb-3">
          {guests && (
            <span>{guests} guests</span>
          )}
          {bedrooms != null && String(bedrooms).trim() !== "" && <span>{bedrooms} beds</span>}
          {bathrooms != null && String(bathrooms).trim() !== "" && <span>{bathrooms} baths</span>}
          {area && area !== "—" && <span>{area}</span>}
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-auto">
          <span className="text-sm font-bold text-blue-600">
            {price}
          </span>
          <Button
            size="sm"
            className="text-xs h-8 px-3 bg-blue-600 hover:bg-blue-700"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // Full navigation so the detail page always shows (avoids SPA routing issues)
              window.location.href = propertyDetailUrl;
            }}
          >
            Book Now
          </Button>
        </div>
      </div>
    </Card>
    </motion.div>
  );
};

export default PropertyCard;
