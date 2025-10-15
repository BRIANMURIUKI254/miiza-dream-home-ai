import { Home, Bed, Bath, Square } from "lucide-react";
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
}: PropertyCardProps) => {
  return (
    <Card className="group overflow-hidden shadow-card hover:shadow-glow transition-all duration-500 cursor-pointer transform hover:-translate-y-2">
      <div className="relative overflow-hidden h-48 sm:h-56 lg:h-64">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute top-3 sm:top-4 right-3 sm:right-4">
          <span className="bg-accent text-accent-foreground px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-semibold">
            For {type === "sale" ? "Sale" : "Rent"}
          </span>
        </div>
      </div>
      
      <div className="p-4 sm:p-6">
        <h3 className="text-lg sm:text-xl lg:text-2xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors leading-tight">
          {title}
        </h3>
        <p className="text-muted-foreground mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
          <Home className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
          {location}
        </p>
        
        <div className="flex items-center justify-between mb-3 sm:mb-4 text-xs sm:text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Bed className="h-3 w-3 sm:h-4 sm:w-4" />
            <span>{bedrooms} Beds</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="h-3 w-3 sm:h-4 sm:w-4" />
            <span>{bathrooms} Baths</span>
          </div>
          <div className="flex items-center gap-1">
            <Square className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">{area}</span>
            <span className="sm:hidden">{area.split(' ')[0]}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-3 sm:pt-4 border-t">
          <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-primary">{price}</span>
          <span className="text-xs sm:text-sm text-muted-foreground">
            {type === "rent" && "/ month"}
          </span>
        </div>
      </div>
    </Card>
  );
};

export default PropertyCard;
