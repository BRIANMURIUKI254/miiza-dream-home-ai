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
      <div className="relative overflow-hidden h-64">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute top-4 right-4">
          <span className="bg-accent text-accent-foreground px-4 py-1 rounded-full text-sm font-semibold">
            For {type === "sale" ? "Sale" : "Rent"}
          </span>
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-2xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">
          {title}
        </h3>
        <p className="text-muted-foreground mb-4 flex items-center gap-2">
          <Home className="h-4 w-4" />
          {location}
        </p>
        
        <div className="flex items-center justify-between mb-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Bed className="h-4 w-4" />
            <span>{bedrooms} Beds</span>
          </div>
          <div className="flex items-center gap-1">
            <Bath className="h-4 w-4" />
            <span>{bathrooms} Baths</span>
          </div>
          <div className="flex items-center gap-1">
            <Square className="h-4 w-4" />
            <span>{area}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-4 border-t">
          <span className="text-3xl font-bold text-primary">{price}</span>
          <span className="text-sm text-muted-foreground">
            {type === "rent" && "/ month"}
          </span>
        </div>
      </div>
    </Card>
  );
};

export default PropertyCard;
