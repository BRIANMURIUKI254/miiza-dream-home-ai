import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  Loader2,
  MapPin,
  ChevronDown,
  Building2
} from "lucide-react";
import { propertiesApi, viewingRequestsApi, getPropertyImageUrl, formatPropertyPrice, type Property } from "@/services/api";

const propertyTypes = [
  { id: "apartment", label: "Apartment" },
  { id: "house", label: "House" },
  { id: "villa", label: "Villa" },
  { id: "commercial", label: "Commercial" },
  { id: "office", label: "Office" },
  { id: "land", label: "Land" },
  { id: "airbnb", label: "Airbnb" }
];

const countries = [
  "Kenya", "Uganda", "Tanzania", "Rwanda", "Ethiopia", "Somalia", "South Sudan", "Burundi",
  "United Kingdom", "UAE", "USA", "South Africa", "Nigeria", "Egypt"
];

const regions = [
  "Nairobi", "Central", "Coast", "Eastern", "North Eastern", "Nyanza", "Rift Valley", "Western"
];

const cities = [
  "Nairobi", "Thika", "Kiambu", "Machakos", "Kajiado", "Murang'a", "Nakuru", "Mombasa", "Kisumu", "Eldoret",
  "London", "Dubai", "New York", "Cape Town", "Lagos", "Cairo"
];

const locations = [
  "Westlands", "Karen", "Kilimani", "CBD", "Runda", "Kileleshwa", 
  "Lavington", "Muthaiga", "Spring Valley", "Nyari",
  "Mayfair", "Marina", "Manhattan", "Waterfront", "Island", "Nile View"
];

const neighbourhoods = [
  "Westlands", "Karen", "Kilimani", "CBD", "Runda", "Kileleshwa", 
  "Lavington", "Muthaiga", "Spring Valley", "Nyari", "Parklands",
  "Ngong Road", "Langata", "South B", "South C", "Embakasi", "Eastleigh"
];

// Location hierarchy mapping
const locationHierarchy: {
  neighbourhoods: Record<string, { city: string; region: string }>;
  cities: Record<string, { region: string; neighbourhoods: string[] }>;
  regions: Record<string, { cities: string[]; neighbourhoods: string[] }>;
} = {
  // Neighborhood -> City -> Region mapping
  neighbourhoods: {
    "Westlands": { city: "Nairobi", region: "Nairobi" },
    "Karen": { city: "Nairobi", region: "Nairobi" },
    "Kilimani": { city: "Nairobi", region: "Nairobi" },
    "CBD": { city: "Nairobi", region: "Nairobi" },
    "Runda": { city: "Nairobi", region: "Nairobi" },
    "Kileleshwa": { city: "Nairobi", region: "Nairobi" },
    "Lavington": { city: "Nairobi", region: "Nairobi" },
    "Muthaiga": { city: "Nairobi", region: "Nairobi" },
    "Spring Valley": { city: "Nairobi", region: "Nairobi" },
    "Nyari": { city: "Nairobi", region: "Nairobi" },
    "Parklands": { city: "Nairobi", region: "Nairobi" },
    "Ngong Road": { city: "Nairobi", region: "Nairobi" },
    "Langata": { city: "Nairobi", region: "Nairobi" },
    "South B": { city: "Nairobi", region: "Nairobi" },
    "South C": { city: "Nairobi", region: "Nairobi" },
    "Embakasi": { city: "Nairobi", region: "Nairobi" },
    "Eastleigh": { city: "Nairobi", region: "Nairobi" },
  },
  // City -> Region and City -> Neighborhoods mapping
  cities: {
    "Nairobi": { 
      region: "Nairobi", 
      neighbourhoods: ["Westlands", "Karen", "Kilimani", "CBD", "Runda", "Kileleshwa", "Lavington", "Muthaiga", "Spring Valley", "Nyari", "Parklands", "Ngong Road", "Langata", "South B", "South C", "Embakasi", "Eastleigh"]
    },
    "Thika": { region: "Central", neighbourhoods: [] },
    "Kiambu": { region: "Central", neighbourhoods: [] },
    "Murang'a": { region: "Central", neighbourhoods: [] },
    "Machakos": { region: "Eastern", neighbourhoods: [] },
    "Kajiado": { region: "Rift Valley", neighbourhoods: [] },
    "Nakuru": { region: "Rift Valley", neighbourhoods: [] },
    "Mombasa": { region: "Coast", neighbourhoods: [] },
    "Kisumu": { region: "Nyanza", neighbourhoods: [] },
    "Eldoret": { region: "Rift Valley", neighbourhoods: [] },
    "London": { region: "United Kingdom", neighbourhoods: ["Mayfair"] },
    "Dubai": { region: "UAE", neighbourhoods: ["Marina"] },
    "New York": { region: "USA", neighbourhoods: ["Manhattan"] },
    "Cape Town": { region: "South Africa", neighbourhoods: ["Waterfront"] },
    "Lagos": { region: "Nigeria", neighbourhoods: ["Island"] },
    "Cairo": { region: "Egypt", neighbourhoods: ["Nile View"] },
  },
  // Region -> Cities and Region -> Neighborhoods mapping
  regions: {
    "Nairobi": { 
      cities: ["Nairobi"], 
      neighbourhoods: ["Westlands", "Karen", "Kilimani", "CBD", "Runda", "Kileleshwa", "Lavington", "Muthaiga", "Spring Valley", "Nyari", "Parklands", "Ngong Road", "Langata", "South B", "South C", "Embakasi", "Eastleigh"]
    },
    "Central": { 
      cities: ["Thika", "Kiambu", "Murang'a"], 
      neighbourhoods: []
    },
    "Coast": { 
      cities: ["Mombasa"], 
      neighbourhoods: []
    },
    "Eastern": { 
      cities: ["Machakos"], 
      neighbourhoods: []
    },
    "North Eastern": { 
      cities: [], 
      neighbourhoods: []
    },
    "Nyanza": { 
      cities: ["Kisumu"], 
      neighbourhoods: []
    },
    "Rift Valley": { 
      cities: ["Nakuru", "Kajiado", "Eldoret"], 
      neighbourhoods: []
    },
    "Western": { 
      cities: [], 
      neighbourhoods: []
    },
  }
};

const developments = [
  "New Development", "Off-Plan", "Pre-Launch", "Under Construction", 
  "Completed", "Gated Community", "Mixed-Use Development"
];

const amenities = [
  "Security", "Parking", "Pool", "Gym", "Garden", "Balcony", 
  "Pet-friendly", "Air Conditioning", "Furnished", "WiFi"
];

const PropertiesPage = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [savedProperties, setSavedProperties] = useState<number[]>([]);
  
  // Filter states
  const [filters, setFilters] = useState({
    search: "",
    country: [] as string[],
    region: [] as string[],
    city: [] as string[],
    propertyType: [] as string[],
    priceRange: [0, 100000000],
    bedrooms: [] as number[],
    bathrooms: [] as number[],
    amenities: [] as string[],
    sortBy: "newest",
    buySell: "" as "" | "buy" | "sell" | "rent",
    neighbourhood: [] as string[],
    development: [] as string[]
  });

  const [currentImageIndex, setCurrentImageIndex] = useState<{[key: number]: number}>({});
  const [showQuickView, setShowQuickView] = useState<number | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    name: "",
    email: "",
    phone: "",
    preferredDate: "",
    preferredTime: "",
    message: ""
  });
  const [showPhotoGallery, setShowPhotoGallery] = useState<number | null>(null);
  const [galleryImageIndex, setGalleryImageIndex] = useState(0);

  // Available options based on current selections (for cascading dropdowns)
  const [availableRegions, setAvailableRegions] = useState<string[]>(regions);
  const [availableCities, setAvailableCities] = useState<string[]>(cities);
  const [availableNeighbourhoods, setAvailableNeighbourhoods] = useState<string[]>(neighbourhoods);

  // Update available options based on current selections (cascading dropdowns)
  useEffect(() => {
    const selectedRegion = filters.region[0];
    const selectedCity = filters.city[0];
    const selectedNeighbourhood = filters.neighbourhood[0];

    // Priority: Neighborhood > City > Region
    // If neighborhood is selected, show its city's neighborhoods, but filter region and city options
    if (selectedNeighbourhood && locationHierarchy.neighbourhoods[selectedNeighbourhood]) {
      const neighbourhoodInfo = locationHierarchy.neighbourhoods[selectedNeighbourhood];
      const cityInfo = locationHierarchy.cities[neighbourhoodInfo.city];
      setAvailableRegions([neighbourhoodInfo.region]);
      setAvailableCities([neighbourhoodInfo.city]);
      // Show all neighborhoods in the city (not just the selected one)
      setAvailableNeighbourhoods(cityInfo?.neighbourhoods.length > 0 ? cityInfo.neighbourhoods : [selectedNeighbourhood]);
    }
    // If city is selected (but no neighborhood), filter regions and show city's neighborhoods
    else if (selectedCity && locationHierarchy.cities[selectedCity]) {
      const cityInfo = locationHierarchy.cities[selectedCity];
      setAvailableRegions([cityInfo.region]);
      setAvailableCities([selectedCity]);
      setAvailableNeighbourhoods(cityInfo.neighbourhoods.length > 0 ? cityInfo.neighbourhoods : neighbourhoods);
    }
    // If region is selected (but no city/neighborhood), filter cities and neighborhoods
    else if (selectedRegion && locationHierarchy.regions[selectedRegion]) {
      const regionInfo = locationHierarchy.regions[selectedRegion];
      setAvailableRegions([selectedRegion]);
      setAvailableCities(regionInfo.cities.length > 0 ? regionInfo.cities : cities);
      setAvailableNeighbourhoods(regionInfo.neighbourhoods.length > 0 ? regionInfo.neighbourhoods : neighbourhoods);
    }
    // No selection - show all options
    else {
      setAvailableRegions(regions);
      setAvailableCities(cities);
      setAvailableNeighbourhoods(neighbourhoods);
    }
  }, [filters.region, filters.city, filters.neighbourhood]);

  // Fetch properties from API
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        const fetchedProperties = await propertiesApi.getAll();
        // Debug: Check first property's image data
        if (fetchedProperties.length > 0 && process.env.NODE_ENV === 'development') {
          const firstProp = fetchedProperties[0];
          const imageUrl = getPropertyImageUrl(firstProp);
          console.log('First property image data:', {
            id: firstProp.id,
            title: firstProp.title,
            image: firstProp.image,
            main_image: firstProp.main_image,
            images: firstProp.images,
            imageUrl: imageUrl,
            imageUrlLength: imageUrl.length,
            isValidUrl: imageUrl.startsWith('http'),
          });
          
          // Test if image URL is accessible
          if (imageUrl.startsWith('http')) {
            const testImg = new Image();
            testImg.onload = () => console.log('✅ Image URL is valid and accessible:', imageUrl);
            testImg.onerror = () => console.error('❌ Image URL failed to load:', imageUrl);
            testImg.src = imageUrl;
          }
        }
        setProperties(fetchedProperties);
        setFilteredProperties(fetchedProperties);
      } catch (error) {
        console.error("Error fetching properties:", error);
        toast.error("Failed to load properties. Please try again later.");
      } finally {
        setLoading(false);
        setInitialLoad(false);
      }
    };

    fetchProperties();
  }, []);

  // Handle image carousel
  const nextImage = (propertyId: number) => {
    const property = properties.find(p => p.id === propertyId);
    if (property && property.images && property.images.length > 0) {
      setCurrentImageIndex(prev => ({
        ...prev,
        [propertyId]: ((prev[propertyId] || 0) + 1) % property.images!.length
      }));
    }
  };

  const prevImage = (propertyId: number) => {
    const property = properties.find(p => p.id === propertyId);
    if (property && property.images && property.images.length > 0) {
      setCurrentImageIndex(prev => ({
        ...prev,
        [propertyId]: prev[propertyId] === 0 ? property.images!.length - 1 : (prev[propertyId] || 0) - 1
      }));
    }
  };

  // Toggle saved property
  const toggleSaved = (propertyId: number) => {
    const property = properties.find(p => p.id === propertyId);
    setSavedProperties(prev => {
      const isCurrentlySaved = prev.includes(propertyId);
      if (isCurrentlySaved) {
        toast.success(`Removed "${property?.title}" from saved properties`);
        return prev.filter(id => id !== propertyId);
      } else {
        toast.success(`Added "${property?.title}" to saved properties`);
        return [...prev, propertyId];
      }
    });
  };

  // Handle property actions
  const handleCallAgent = (property: Property) => {
    toast.success(`Calling agent for "${property.title}"...`);
    // In a real app, this would initiate a phone call
    window.open(`tel:+254797227734`, '_self');
  };

  const handleChatAgent = (property: Property) => {
    toast.success(`Opening chat for "${property.title}"...`);
    // In a real app, this would open a chat interface
    setShowQuickView(property.id);
  };

  const handleShareProperty = async (property: Property) => {
    const shareData = {
      title: property.title,
      text: `Check out this property: ${property.title} in ${property.location}`,
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        toast.success("Property shared successfully!");
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(`${shareData.title} - ${shareData.text} ${shareData.url}`);
        toast.success("Property link copied to clipboard!");
      }
    } catch (error) {
      console.error('Error sharing:', error);
      toast.error("Failed to share property");
    }
  };

  const handleQuickView = (propertyId: number) => {
    setShowPhotoGallery(propertyId);
    setGalleryImageIndex(0);
    toast.info("Opening photo gallery...");
  };

  const handleScheduleViewing = () => {
    setShowScheduleModal(true);
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await viewingRequestsApi.submit({
        name: scheduleForm.name,
        email: scheduleForm.email,
        phone: scheduleForm.phone,
        preferred_date: scheduleForm.preferredDate,
        preferred_time: scheduleForm.preferredTime,
        message: scheduleForm.message,
      });
      
      toast.success("Viewing scheduled successfully! We'll contact you soon to confirm.");
      setShowScheduleModal(false);
      setScheduleForm({
        name: "",
        email: "",
        phone: "",
        preferredDate: "",
        preferredTime: "",
        message: ""
      });
    } catch (error) {
      console.error("Error submitting viewing request:", error);
      toast.error(error instanceof Error ? error.message : "Failed to schedule viewing. Please try again.");
    }
  };

  const closeScheduleModal = () => {
    setShowScheduleModal(false);
    setScheduleForm({
      name: "",
      email: "",
      phone: "",
      preferredDate: "",
      preferredTime: "",
      message: ""
    });
  };

  const handleViewSavedProperties = () => {
    setShowSavedModal(true);
    toast.info("Opening saved properties...");
  };

  const handlePriceRangeQuickSelect = (range: string) => {
    let newRange: [number, number];
    switch (range) {
      case "Under 10M":
        newRange = [0, 10000000];
        break;
      case "10-25M":
        newRange = [10000000, 25000000];
        break;
      case "25-50M":
        newRange = [25000000, 50000000];
        break;
      case "50M+":
        newRange = [50000000, 100000000];
        break;
      default:
        newRange = [0, 100000000];
    }
    setFilters(prev => ({ ...prev, priceRange: newRange }));
    toast.success(`Price range set to ${range}`);
  };

  const handleLoadMore = async () => {
    try {
      toast.info("Loading more properties...");
      // For now, we'll just show a message since pagination is handled by the API
      // In the future, you can implement pagination with offset/limit
      toast.success("All available properties are displayed.");
    } catch (error) {
      toast.error("Failed to load more properties.");
    }
  };

  const handleMobileSearch = () => {
    toast.info("Opening search...");
    setShowFilters(true);
  };

  const handleMobileSaved = () => {
    handleViewSavedProperties();
  };

  const handleMobileCall = () => {
    window.open(`tel:+254797227734`, '_self');
    toast.success("Calling MiiZA Realtors...");
  };

  const handleMobileChat = () => {
    toast.info("Opening chat...");
    // In a real app, this would open a chat interface
  };

  // Photo gallery handlers
  const nextGalleryImage = () => {
    const property = properties.find(p => p.id === showPhotoGallery);
    if (property && property.images && property.images.length > 0) {
      setGalleryImageIndex(prev => (prev + 1) % property.images!.length);
    }
  };

  const prevGalleryImage = () => {
    const property = properties.find(p => p.id === showPhotoGallery);
    if (property && property.images && property.images.length > 0) {
      setGalleryImageIndex(prev => prev === 0 ? property.images!.length - 1 : prev - 1);
    }
  };

  const closePhotoGallery = () => {
    setShowPhotoGallery(null);
    setGalleryImageIndex(0);
  };

  // Apply filters and fetch from API
  useEffect(() => {
    if (initialLoad) return; // Wait for initial load
    
    const applyFilters = async () => {
      try {
        setLoading(true);
        
        // Build API params from filters
        const apiParams: Record<string, any> = {};
        
        if (filters.search) {
          apiParams.search = filters.search;
        }
        
        if (filters.country.length > 0) {
          apiParams.country = filters.country[0];
        }
        
        if (filters.city.length > 0) {
          apiParams.city = filters.city[0];
        }
        
        if (filters.propertyType.length > 0) {
          // Map frontend property types to backend property types
          const propertyTypeMap: Record<string, string> = {
            'apartment': 'apartment',
            'house': 'house',
            'villa': 'villa',
            'commercial': 'commercial',
            'office': 'office',
            'land': 'land',
            'airbnb': 'airbnb',
          };
          apiParams.property_type = propertyTypeMap[filters.propertyType[0]] || filters.propertyType[0];
        }
        
        // Buy/Sell filter
        if (filters.buySell === "buy" || filters.buySell === "sell") {
          apiParams.is_for_sale = true;
        } else if (filters.buySell === "rent") {
          apiParams.is_for_rent = true;
        }
        
        // Note: Neighbourhood and Development filters are handled client-side
        // to avoid conflicts with the main search query
        
        // Price range filters - convert to numbers for API
        if (filters.priceRange[0] > 0) {
          apiParams.min_price = filters.priceRange[0];
        }
        
        if (filters.priceRange[1] < 100000000) {
          apiParams.max_price = filters.priceRange[1];
        }
        
        if (filters.bedrooms.length > 0) {
          apiParams.bedrooms = filters.bedrooms[0];
        }
        
        if (filters.bathrooms.length > 0) {
          apiParams.min_bathrooms = filters.bathrooms[0];
        }
        
        // Add ordering
        const orderingMap: Record<string, string> = {
          'price-low': 'price',
          'price-high': '-price',
          'newest': '-created_at',
          'featured': '-featured',
        };
        apiParams.ordering = orderingMap[filters.sortBy] || '-created_at';
        
        // Fetch filtered properties
        const filtered = await propertiesApi.getAll(apiParams);
        
        // Apply client-side filters that aren't supported by API
        let finalFiltered = filtered;
        
        // Region filter (client-side as it's not in API)
        // Check if region name appears in location, city, or address fields
        if (filters.region.length > 0) {
          finalFiltered = finalFiltered.filter(property => 
            filters.region.some(region => {
              const regionLower = region.toLowerCase();
              const locationLower = property.location?.toLowerCase() || '';
              const cityLower = property.city?.toLowerCase() || '';
              const addressLower = property.address?.toLowerCase() || '';
              return (
                locationLower.includes(regionLower) ||
                cityLower.includes(regionLower) ||
                addressLower.includes(regionLower)
              );
            })
          );
        }
        
        // Neighbourhood filter (client-side refinement)
        // Check address and location fields for neighborhood name
        // This is the most specific filter, so it's always applied when selected
        if (filters.neighbourhood.length > 0) {
          finalFiltered = finalFiltered.filter(property => 
            filters.neighbourhood.some(neighbourhood => {
              const neighbourhoodLower = neighbourhood.toLowerCase().trim();
              const addressLower = (property.address?.toLowerCase() || '').trim();
              const locationLower = (property.location?.toLowerCase() || '').trim();
              // Check if neighborhood name appears in address or location
              // Match as substring for flexibility (e.g., "Ngong Road" matches "123 Ngong Road, Nairobi")
              return (
                addressLower.includes(neighbourhoodLower) ||
                locationLower.includes(neighbourhoodLower)
              );
            })
          );
        }
        
        // Development filter (client-side refinement)
        if (filters.development.length > 0) {
          finalFiltered = finalFiltered.filter(property => {
            const titleLower = property.title?.toLowerCase() || '';
            const descLower = property.description?.toLowerCase() || '';
            return filters.development.some(development => {
              const devLower = development.toLowerCase();
              return titleLower.includes(devLower) || descLower.includes(devLower);
            });
          });
        }
        
        setFilteredProperties(finalFiltered);
      } catch (error) {
        console.error("Error filtering properties:", error);
        toast.error("Failed to filter properties. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    applyFilters();
  }, [filters, initialLoad]);

  const PropertyCard = ({ property }: { property: Property }) => {
    const currentImage = currentImageIndex[property.id] || 0;
    const isSaved = savedProperties.includes(property.id);

    return (
      <Card className="group overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1 rounded-lg">
        <div className="relative overflow-hidden h-32 sm:h-36 bg-gray-200">
          <img
            src={getPropertyImageUrl(property, currentImage)}
            alt={property.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              // Fallback to placeholder if image fails to load
              const target = e.target as HTMLImageElement;
              console.error('Image failed to load:', {
                propertyId: property.id,
                attemptedUrl: target.src,
                imageField: property.image,
                mainImageField: property.main_image,
              });
              if (target.src !== '/placeholder.svg' && !target.src.includes('placeholder')) {
                target.src = '/placeholder.svg';
              }
            }}
          />
          
          {/* Image navigation dots */}
          {property.images && property.images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex gap-1">
              {property.images.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentImage ? "bg-white" : "bg-white/50"
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIndex(prev => ({ ...prev, [property.id]: index }));
                  }}
                />
              ))}
            </div>
          )}

          {/* Top badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {property.featured && (
              <Badge className="bg-yellow-500 text-white">
                Featured
              </Badge>
            )}
            {/* Check if property was created recently (within last 7 days) */}
            {property.created_at && new Date(property.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) && (
              <Badge className="bg-green-500 text-white">New</Badge>
            )}
          </div>

          {/* Heart icon */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleSaved(property.id);
            }}
            className="absolute top-3 right-3 p-2 bg-white/90 rounded-full hover:bg-white transition-colors"
          >
            {isSaved ? "✓" : "Save"}
          </button>

          {/* Quick view overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <Button 
              variant="secondary" 
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleQuickView(property.id);
              }}
            >
              Quick View
            </Button>
          </div>
        </div>

        <div className="p-3">
          <div className="mb-2">
            <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-1">
              {property.title}
            </h3>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <p className="text-xs text-gray-500 capitalize">
              {property.property_type?.replace('_', ' ') || property.type}
            </p>
              {property.status === 'development' && property.development_type && (
                <Badge variant="outline" className="text-xs">
                  {property.development_type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Badge>
              )}
            </div>
            <p className="text-xs text-gray-600 flex items-center">
              {property.location}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
            {property.bedrooms > 0 && (
              <span className="flex items-center">
                {property.bedrooms} beds
              </span>
            )}
            <span className="flex items-center">
              {property.area}
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <span className="text-sm font-bold text-blue-600">
              {formatPropertyPrice(property)}
            </span>
            <Button 
              size="sm" 
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/property/${property.id}`);
              }}
              className="text-xs h-8 px-3 bg-blue-600 hover:bg-blue-700"
            >
              Book Now
            </Button>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Find Your Perfect Property
            </h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Discover premium properties across Nairobi with our advanced search and filter system
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg p-4 shadow-lg">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Input
                      placeholder="Search by location, property type, or keywords..."
                      value={filters.search}
                      onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                      className="h-12 text-black"
                    />
                  </div>
                </div>
                <Button 
                  onClick={() => setShowFilters(!showFilters)}
                  variant="outline"
                  className={`h-12 px-6 transition-colors ${
                    showFilters || Object.values(filters).some(f => Array.isArray(f) ? f.length > 0 : f !== "" && f !== "newest")
                      ? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                      : "hover:bg-blue-50 hover:border-blue-300"
                  }`}
                >
                  Filters
                  {Object.values(filters).some(f => Array.isArray(f) ? f.length > 0 : f !== "" && f !== "newest") && (
                    <Badge className="ml-2 bg-white text-blue-600">Active</Badge>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      {showFilters && (
        <section className="bg-white border-b shadow-sm">
          <div className="container mx-auto px-4 py-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Country Filter */}
              <div className="relative">
                <div className="flex items-center border border-gray-300 rounded-lg bg-white px-3 py-3 hover:border-gray-400 transition-colors">
                  <select
                    value={filters.country[0] || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFilters(prev => ({ 
                        ...prev, 
                        country: value ? [value] : [],
                        region: [], // Reset region when country changes
                        city: [], // Reset city when country changes
                        neighbourhood: [] // Reset neighbourhood when country changes
                      }));
                    }}
                    className="flex-1 bg-transparent text-gray-900 text-sm font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="">Select Country</option>
                    {countries.map(country => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Region Filter */}
              <div className="relative">
                <div className="flex items-center border border-gray-300 rounded-lg bg-white px-3 py-3 hover:border-gray-400 transition-colors">
                  <MapPin className="h-5 w-5 mr-3 flex-shrink-0 text-teal-600" />
                  <select
                    value={filters.region[0] || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      const regionInfo = value ? locationHierarchy.regions[value] : null;
                      setFilters(prev => ({ 
                        ...prev, 
                        region: value ? [value] : [],
                        // If region is cleared, clear city and neighborhood
                        // If region is selected, update available cities but don't auto-select
                        city: value && prev.city[0] && regionInfo?.cities.includes(prev.city[0]) 
                          ? prev.city 
                          : [],
                        neighbourhood: value && prev.neighbourhood[0] && regionInfo?.neighbourhoods.includes(prev.neighbourhood[0])
                          ? prev.neighbourhood
                          : []
                      }));
                    }}
                    className="flex-1 bg-transparent text-gray-900 text-sm font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="">Select Region</option>
                    {availableRegions.map(region => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="h-4 w-4 flex-shrink-0 text-gray-500" />
                </div>
              </div>

              {/* City Filter */}
              <div className="relative">
                <div className="flex items-center border border-gray-300 rounded-lg bg-white px-3 py-3 hover:border-gray-400 transition-colors">
                  <MapPin className="h-5 w-5 mr-3 flex-shrink-0 text-teal-600" />
                  <select
                    value={filters.city[0] || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      const cityInfo = value ? locationHierarchy.cities[value] : null;
                      setFilters(prev => ({ 
                        ...prev, 
                        city: value ? [value] : [],
                        // Auto-fill region when city is selected
                        region: value && cityInfo ? [cityInfo.region] : prev.region,
                        // Clear neighborhood if it's not in the selected city
                        neighbourhood: value && prev.neighbourhood[0] && cityInfo?.neighbourhoods.includes(prev.neighbourhood[0])
                          ? prev.neighbourhood
                          : []
                      }));
                    }}
                    className="flex-1 bg-transparent text-gray-900 text-sm font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="">Select City</option>
                    {availableCities.map(city => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="h-4 w-4 flex-shrink-0 text-gray-500" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {/* Property Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {propertyTypes.map(type => {
                    return (
                      <button
                        key={type.id}
                        onClick={() => {
                          const newTypes = filters.propertyType.includes(type.id)
                            ? filters.propertyType.filter(t => t !== type.id)
                            : [...filters.propertyType, type.id];
                          setFilters(prev => ({ ...prev, propertyType: newTypes }));
                        }}
                        className={`p-2 rounded-lg text-sm transition-colors flex items-center ${
                          filters.propertyType.includes(type.id)
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Range
                </label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={filters.priceRange[0]}
                      onChange={(e) => setFilters(prev => ({
                        ...prev,
                        priceRange: [parseInt(e.target.value) || 0, prev.priceRange[1]]
                      }))}
                      className="text-sm"
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      value={filters.priceRange[1]}
                      onChange={(e) => setFilters(prev => ({
                        ...prev,
                        priceRange: [prev.priceRange[0], parseInt(e.target.value) || 100000000]
                      }))}
                      className="text-sm"
                    />
                  </div>
                  <div className="flex gap-1">
                    {["Under 10M", "10-25M", "25-50M", "50M+"].map(range => (
                      <button
                        key={range}
                        onClick={() => handlePriceRangeQuickSelect(range)}
                        className="px-2 py-1 text-xs bg-gray-100 rounded hover:bg-gray-200 transition-colors"
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sort By
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="newest">Newest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="most-viewed">Most Viewed</option>
                  <option value="featured">Featured First</option>
                </select>
              </div>
            </div>

            {/* New Filters Row: Buy/Sell, Neighbourhood, Development */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {/* Buy/Sell Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Buy / Sell / Rent
                </label>
                <div className="flex gap-2">
                  {[
                    { id: "buy", label: "Buy" },
                    { id: "sell", label: "Sell" },
                    { id: "rent", label: "Rent" }
                  ].map(option => (
                    <button
                      key={option.id}
                      onClick={() => {
                        setFilters(prev => ({ 
                          ...prev, 
                          buySell: prev.buySell === option.id ? "" : option.id as "buy" | "sell" | "rent"
                        }));
                      }}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                        filters.buySell === option.id
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Neighbourhood Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Neighbourhood
                </label>
                <div className="relative">
                  <div className="flex items-center border border-gray-300 rounded-lg bg-white px-3 py-2 hover:border-gray-400 transition-colors">
                    <MapPin className="h-4 w-4 text-teal-600 mr-2 flex-shrink-0" />
                    <select
                      value={filters.neighbourhood[0] || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        const neighbourhoodInfo = value ? locationHierarchy.neighbourhoods[value] : null;
                        setFilters(prev => ({ 
                          ...prev, 
                          neighbourhood: value ? [value] : [],
                          // Auto-fill city and region when neighborhood is selected
                          city: value && neighbourhoodInfo ? [neighbourhoodInfo.city] : prev.city,
                          region: value && neighbourhoodInfo ? [neighbourhoodInfo.region] : prev.region
                        }));
                      }}
                      className="flex-1 bg-transparent text-gray-900 text-sm font-medium focus:outline-none cursor-pointer"
                    >
                      <option value="">Select Neighbourhood</option>
                      {availableNeighbourhoods.map(neighbourhood => (
                        <option key={neighbourhood} value={neighbourhood}>
                          {neighbourhood}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Development Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Development
                </label>
                <div className="relative">
                  <div className="flex items-center border border-gray-300 rounded-lg bg-white px-3 py-2 hover:border-gray-400 transition-colors">
                    <Building2 className="h-4 w-4 text-teal-600 mr-2 flex-shrink-0" />
                    <select
                      value={filters.development[0] || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFilters(prev => ({ 
                          ...prev, 
                          development: value ? [value] : []
                        }));
                      }}
                      className="flex-1 bg-transparent text-gray-900 text-sm font-medium focus:outline-none cursor-pointer"
                    >
                      <option value="">Select Development</option>
                      {developments.map(development => (
                        <option key={development} value={development}>
                          {development}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Clear Filters */}
            <div className="mt-4 flex justify-between items-center">
              <Button
                variant="outline"
                onClick={() => setFilters({
                  search: "",
                  country: [],
                  region: [],
                  city: [],
                  propertyType: [],
                  priceRange: [0, 100000000],
                  bedrooms: [],
                  bathrooms: [],
                  amenities: [],
                  sortBy: "newest",
                  buySell: "",
                  neighbourhood: [],
                  development: []
                })}
              >
                Clear All Filters
              </Button>
              <span className="text-sm text-gray-600">
                Showing {filteredProperties.length} of {properties.length} properties
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* View Controls */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <div className="flex bg-white rounded-lg p-1 shadow-sm">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-600'}`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-gray-600'}`}
              >
                List
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-2 rounded ${viewMode === 'map' ? 'bg-blue-600 text-white' : 'text-gray-600'}`}
              >
                Map
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleViewSavedProperties}
            >
              Saved ({savedProperties.length})
            </Button>
            <Button 
              size="sm"
              onClick={handleScheduleViewing}
            >
              Schedule Viewing
            </Button>
          </div>
        </div>

        {/* Properties Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 max-w-7xl mx-auto">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="overflow-hidden rounded-lg">
                <div className="h-32 sm:h-36 bg-gray-200 animate-pulse" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-200 rounded animate-pulse" />
                  <div className="h-2 bg-gray-200 rounded animate-pulse w-1/2" />
                  <div className="h-2 bg-gray-200 rounded animate-pulse w-2/3" />
                </div>
              </Card>
            ))}
          </div>
        ) : filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 max-w-7xl mx-auto">
            {filteredProperties.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🏠</div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              No properties found
            </h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your filters or search terms
            </p>
            <Button
              onClick={() => setFilters({
                search: "",
                country: [],
                region: [],
                city: [],
                propertyType: [],
                priceRange: [0, 100000000],
                bedrooms: [],
                bathrooms: [],
                amenities: [],
                sortBy: "newest",
                buySell: "",
                neighbourhood: [],
                development: []
              })}
            >
              Clear All Filters
            </Button>
          </div>
        )}

        {/* Load More Button */}
        {filteredProperties.length > 0 && (
          <div className="text-center mt-12">
            <Button 
              variant="outline" 
              size="lg"
              onClick={handleLoadMore}
            >
              Load More Properties
            </Button>
          </div>
        )}
      </main>

      {/* Sticky Quick Actions (Mobile) */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 md:hidden">
        <div className="flex gap-2">
          <Button 
            size="sm" 
            className="flex-1"
            onClick={handleMobileSearch}
          >
            Search
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            className="flex-1"
            onClick={handleMobileSaved}
          >
            Saved
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            className="flex-1"
            onClick={handleMobileCall}
          >
            Call
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            className="flex-1"
            onClick={handleMobileChat}
          >
            Chat
          </Button>
        </div>
      </div>

      {/* Schedule Viewing Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Schedule Property Viewing</h2>
                <button
                  onClick={closeScheduleModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleScheduleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <Input
                    type="text"
                    value={scheduleForm.name}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter your full name"
                    required
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <Input
                    type="email"
                    value={scheduleForm.email}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter your email"
                    required
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <Input
                    type="tel"
                    value={scheduleForm.phone}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+254 700 000 000"
                    required
                    className="w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Preferred Date *
                    </label>
                    <Input
                      type="date"
                      value={scheduleForm.preferredDate}
                      onChange={(e) => setScheduleForm(prev => ({ ...prev, preferredDate: e.target.value }))}
                      required
                      className="w-full"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Preferred Time *
                    </label>
                    <select
                      value={scheduleForm.preferredTime}
                      onChange={(e) => setScheduleForm(prev => ({ ...prev, preferredTime: e.target.value }))}
                      required
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">Select time</option>
                      <option value="09:00">9:00 AM</option>
                      <option value="10:00">10:00 AM</option>
                      <option value="11:00">11:00 AM</option>
                      <option value="12:00">12:00 PM</option>
                      <option value="14:00">2:00 PM</option>
                      <option value="15:00">3:00 PM</option>
                      <option value="16:00">4:00 PM</option>
                      <option value="17:00">5:00 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Additional Message
                  </label>
                  <textarea
                    value={scheduleForm.message}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, message: e.target.value }))}
                    placeholder="Any specific requirements or questions..."
                    rows={3}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeScheduleModal}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    Schedule Viewing
                  </Button>
                </div>
              </form>

              {/* Contact Info */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-900 mb-2">Need immediate assistance?</h3>
                <div className="text-sm text-gray-600">
                  <p>Call us: <a href="tel:+254797227734" className="text-blue-600 hover:underline">+254-797-227-734</a></p>
                  <p>Email: <a href="mailto:info@miizarealtors.com" className="text-blue-600 hover:underline">info@miizarealtors.com</a></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Photo Gallery Modal */}
      {showPhotoGallery && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-full w-full">
            {/* Close button */}
            <button
              onClick={closePhotoGallery}
              className="absolute top-4 right-4 z-10 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors"
            >
              ✕
            </button>

            {/* Navigation arrows */}
            {properties.find(p => p.id === showPhotoGallery)?.images && properties.find(p => p.id === showPhotoGallery)!.images!.length > 1 && (
              <>
                <button
                  onClick={prevGalleryImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Prev
                </button>
                <button
                  onClick={nextGalleryImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Next
                </button>
              </>
            )}

            {/* Main image */}
            <div className="relative">
              <img
                src={getPropertyImageUrl(properties.find(p => p.id === showPhotoGallery)!, galleryImageIndex)}
                alt={`Property ${showPhotoGallery} - Image ${galleryImageIndex + 1}`}
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
              />
              
              {/* Image counter */}
              {properties.find(p => p.id === showPhotoGallery)?.images && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                  {galleryImageIndex + 1} / {properties.find(p => p.id === showPhotoGallery)!.images!.length}
                </div>
              )}
            </div>

            {/* Thumbnail navigation */}
            {properties.find(p => p.id === showPhotoGallery)?.images && properties.find(p => p.id === showPhotoGallery)!.images!.length > 1 && (
              <div className="flex gap-2 mt-4 justify-center overflow-x-auto">
                {properties.find(p => p.id === showPhotoGallery)!.images!.map((imageObj, index) => (
                  <button
                    key={index}
                    onClick={() => setGalleryImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                      index === galleryImageIndex ? "border-white" : "border-transparent opacity-60 hover:opacity-80"
                    }`}
                  >
                    <img
                      src={imageObj.image || getPropertyImageUrl(properties.find(p => p.id === showPhotoGallery)!, index)}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Property info */}
            <div className="mt-4 text-center text-white">
              <h3 className="text-xl font-semibold">
                {properties.find(p => p.id === showPhotoGallery)?.title}
              </h3>
              <p className="text-gray-300">
                {properties.find(p => p.id === showPhotoGallery)?.location}
              </p>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default PropertiesPage;
