import { Home, Bed, Users, Square } from "lucide-react";
import { Card } from "@/components/ui/card";

interface PropertyCardProps {
  image: string;
  title: string;
  location: string;
  price: string;
  bedrooms: number;
  bathrooms: number;
  area: string;
  type: "sale" | "rent";
  propertyType?: string;
  guests?: number;
}

const PropertyCard = ({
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
}: PropertyCardProps) => {
  return (
    <Card className="group overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1 rounded-lg">
      <div className="relative overflow-hidden h-32 sm:h-36">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      
      <div className="p-3">
        <div className="mb-2">
          <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>
          {propertyType && (
            <p className="text-xs text-gray-500 mb-1 capitalize">
              {propertyType.replace('_', ' ')}
            </p>
          )}
          <p className="text-xs text-gray-600 flex items-center">
            <Home className="h-3 w-3 mr-1 flex-shrink-0" />
            {location}
          </p>
        </div>
        
        <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
          {guests && (
            <span className="flex items-center">
              <Users className="h-3 w-3 mr-1" />
              {guests} guests
            </span>
          )}
          <span className="flex items-center">
            <Bed className="h-3 w-3 mr-1" />
            {bedrooms} beds
          </span>
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-sm font-bold text-blue-600">{price}</span>
        </div>
      </div>
    </Card>
  );
};

export default PropertyCard;
