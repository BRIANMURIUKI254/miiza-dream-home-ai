import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  MapPin,
  Bed,
  Bath,
  Square,
  Car,
  Calendar,
  Home,
  Phone,
  Mail,
  MessageCircle,
  Check,
  Wifi,
  Wind,
  Shield,
  Droplet,
  Zap,
  Trees,
  Dumbbell,
  Camera,
  Lock,
  Eye,
  User,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import PropertyCard from "@/components/PropertyCard";

// Helper function to format price
const formatPrice = (price: number, currency: string, type: string) => {
  const currencySymbol = currency === 'KSH' ? 'KSh' : currency;
  if (type === "rent") {
    return `${currencySymbol} ${price.toLocaleString()}/month`;
  }
  return `${currencySymbol} ${price.toLocaleString()}`;
};

// Helper function to get full image URL
const getImageUrl = (imageUrl: string | null | undefined): string => {
  if (!imageUrl) return '';
  // If it's already a full URL, return as is
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  // If it's a relative URL, prepend the backend URL
  if (imageUrl.startsWith('/')) {
    return `http://localhost:8000${imageUrl}`;
  }
  // Otherwise, assume it's a relative path
  return `http://localhost:8000/media/${imageUrl}`;
};

// Interface for backend property data
interface BackendProperty {
  id: number;
  title: string;
  description: string;
  property_type: string;
  status: string;
  address: string;
  city: string;
  state: string;
  country: string;
  location: string;
  bedrooms: number;
  bathrooms: number;
  square_feet: number | null;
  area: string;
  max_guests: number;
  price: string;
  rental_price_per_night: string | null;
  currency: string;
  display_price: string;
  is_for_sale: boolean;
  is_for_rent: boolean;
  type: 'sale' | 'rent';
  amenities: string[];
  main_image: string | null;
  images: Array<{
    id: number;
    image: string;
    alt_text: string;
    order: number;
  }>;
  featured: boolean;
  created_at: string;
}

// Generate property description based on property data
const generateDescription = (property: BackendProperty) => {
  const typeLabels: Record<string, string> = {
    apartment: "apartment",
    house: "house",
    villa: "villa",
    office: "office space",
    commercial: "commercial property",
    traditional_home: "traditional home",
  };

  const typeLabel = typeLabels[property.property_type] || property.property_type;
  const bedroomText = property.bedrooms > 0 
    ? `${property.bedrooms} bedroom${property.bedrooms > 1 ? 's' : ''}` 
    : '';
  const bathroomText = property.bathrooms > 0 
    ? `${property.bathrooms} bathroom${property.bathrooms > 1 ? 's' : ''}` 
    : '';

  return `Discover this exceptional ${typeLabel} located in the heart of ${property.location}. 
  
This ${property.featured ? 'featured ' : ''}property offers ${bedroomText ? bedroomText + ' and ' : ''}${bathroomText ? bathroomText : 'modern amenities'}, spanning ${property.area} of thoughtfully designed space.

This property combines modern design with practical functionality, making it perfect for ${property.property_type === 'office' || property.property_type === 'commercial' ? 'business' : 'comfortable living'}.

The property features high-quality finishes, ${property.bedrooms > 0 ? 'spacious rooms' : 'flexible layouts'}, and is situated in a prime location with easy access to essential amenities, shopping centers, schools, and transportation networks.

${property.property_type === 'apartment' || property.property_type === 'house' || property.property_type === 'villa' ? 'The interior is designed for modern living with attention to detail and comfort.' : ''}
${property.property_type === 'office' || property.property_type === 'commercial' ? 'The space is ideal for businesses looking for a professional environment in a strategic location.' : ''}
${property.property_type === 'traditional_home' ? 'This traditional home offers a blend of cultural heritage and modern comfort.' : ''}

Don't miss this opportunity to ${property.type === 'sale' ? 'own' : 'rent'} this outstanding property in ${property.location}.`;
};

// Generate features based on property type and amenities
const generateFeatures = (property: BackendProperty) => {
  const featureMap: Record<string, { icon: any; label: string }> = {
    'WiFi': { icon: Wifi, label: "High-Speed WiFi" },
    'Parking': { icon: Car, label: "Parking Available" },
    'Pool': { icon: Droplet, label: "Swimming Pool" },
    'Gym': { icon: Dumbbell, label: "Fitness Center" },
    'Garden': { icon: Trees, label: "Garden" },
    'Balcony': { icon: Home, label: "Balcony" },
    'Air Conditioning': { icon: Wind, label: "Air Conditioning" },
    'Security': { icon: Shield, label: "24/7 Security" },
    'Furnished': { icon: Home, label: "Fully Furnished" },
    'Pet-friendly': { icon: Home, label: "Pet-friendly" },
    'Elevator': { icon: Home, label: "Elevator" },
    'Fireplace': { icon: Home, label: "Fireplace" },
  };

  const features: Array<{ icon: any; label: string }> = [];

  // Add amenities from backend
  if (property.amenities && Array.isArray(property.amenities)) {
    property.amenities.forEach((amenity: string) => {
      if (featureMap[amenity]) {
        features.push(featureMap[amenity]);
      } else {
        features.push({ icon: Check, label: amenity });
      }
    });
  }

  // Add basic features if not already included
  if (!property.amenities?.includes('Security')) {
    features.push({ icon: Shield, label: "24/7 Security" });
  }
  if (!property.amenities?.includes('WiFi')) {
    features.push({ icon: Wifi, label: "High-Speed WiFi" });
  }

  // Add property details
  if (property.bedrooms > 0) {
    features.push({ icon: Bed, label: `${property.bedrooms} Bedroom${property.bedrooms > 1 ? 's' : ''}` });
  }

  if (property.bathrooms > 0) {
    features.push({ icon: Bath, label: `${property.bathrooms} Bathroom${property.bathrooms > 1 ? 's' : ''}` });
  }

  return features;
};

// Generate neighborhood info
const generateNeighborhood = (property: BackendProperty) => {
  return {
    description: `Located in ${property.location}, this property is situated in a prime area with excellent connectivity and access to essential services. The neighborhood offers a perfect blend of convenience and lifestyle amenities.`,
    nearby: [
      { name: "Shopping Centers", distance: "2-5 km", type: "shopping" },
      { name: "Schools & Universities", distance: "3-7 km", type: "education" },
      { name: "Hospitals & Clinics", distance: "2-4 km", type: "healthcare" },
      { name: "Public Transport", distance: "500 m - 1 km", type: "transport" },
      { name: "Restaurants & Cafes", distance: "1-3 km", type: "dining" },
      { name: "Parks & Recreation", distance: "2-5 km", type: "recreation" },
    ],
  };
};

const PropertyDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "I'm interested in this property. Please contact me with more details.",
    viewingDate: "",
  });

  // Fetch property data from backend
  const { data: property, isLoading, error } = useQuery<BackendProperty>({
    queryKey: ['property', id],
    queryFn: async () => {
      if (!id) throw new Error('Property ID is required');
      const response = await fetch(`http://localhost:8000/api/properties/${id}/`, {
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Property not found');
      }
      return response.json();
    },
    enabled: !!id,
  });

  // Get similar properties (same type, different ID) - MUST be before early returns
  const { data: similarPropertiesData } = useQuery({
    queryKey: ['similar-properties', property?.property_type, property?.id],
    queryFn: async () => {
      const response = await fetch(
        `http://localhost:8000/api/properties/?property_type=${property?.property_type}&limit=4`,
        { credentials: 'include' }
      );
      const data = await response.json();
      return (data.results || data).filter((p: any) => p.id !== property?.id).slice(0, 3);
    },
    enabled: !!property,
  });

  // Get all images (main_image + additional images) with full URLs
  const allImages = property ? [
    ...(property.main_image ? [getImageUrl(property.main_image)] : []),
    ...property.images.map(img => getImageUrl(img.image))
  ].filter(Boolean) : [];

  useEffect(() => {
    window.scrollTo(0, 0);
    setCurrentImageIndex(0); // Reset to first image when property changes
  }, [id, property]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navigation />
        <div className="container mx-auto px-4 py-20 text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading property details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-white">
        <Navigation />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Property Not Found</h1>
          <p className="text-gray-600 mb-8">The property you're looking for doesn't exist.</p>
          <Button onClick={() => navigate("/properties")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Properties
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const nextImage = () => {
    if (allImages.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
    }
  };

  const prevImage = () => {
    if (allImages.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    }
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
    toast.success(isSaved ? "Removed from favorites" : "Added to favorites");
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: `Check out this property: ${property.title}`,
          url: window.location.href,
        });
      } catch (err) {
        console.log("Error sharing:", err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // If viewing date is provided, use viewing request endpoint (which creates contact automatically)
      if (formData.viewingDate) {
        const viewingResponse = await fetch('http://localhost:8000/api/contacts/viewing-requests/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            property: property.id,
            preferred_date: formData.viewingDate,
            preferred_time: '10:00',
            message: formData.message,
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
          }),
        });

        if (!viewingResponse.ok) {
          throw new Error('Failed to submit viewing request');
        }

        toast.success("Your viewing request has been submitted! We'll get back to you soon.");
      } else {
        // Otherwise, just create a contact inquiry
        const contactResponse = await fetch('http://localhost:8000/api/contacts/contacts/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            subject: 'inquiry',
            message: formData.message,
            property: property.id,
          }),
        });

        if (!contactResponse.ok) {
          throw new Error('Failed to submit inquiry');
        }

        toast.success("Your inquiry has been sent! We'll get back to you soon.");
      }

      setFormData({
        name: "",
        email: "",
        phone: "",
        message: "I'm interested in this property. Please contact me with more details.",
        viewingDate: "",
      });
    } catch (error) {
      toast.error("Failed to send inquiry. Please try again.");
    }
  };

  const handleWhatsApp = () => {
    const whatsappNumber = "+254700000000";
    const message = encodeURIComponent(
      `Hi, I'm interested in ${property.title} located in ${property.location}. Can you provide more information?`
    );
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
  };

  const similarProperties = similarPropertiesData?.map((p: any) => ({
    id: p.id,
    image: getImageUrl(p.main_image || p.image || ''),
    title: p.title,
    location: p.location,
    price: p.display_price || formatPrice(parseFloat(p.price), p.currency || 'KSH', p.type),
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    area: p.area,
    type: p.type as "sale" | "rent",
    propertyType: p.property_type.charAt(0).toUpperCase() + p.property_type.slice(1),
  })) || [];

  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Back Button */}
      <div className="container mx-auto px-4 sm:px-6 pt-24 pb-4">
        <Button
          variant="ghost"
          onClick={() => navigate("/properties")}
          className="text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Properties
        </Button>
      </div>

      {/* Image Gallery / Hero Section */}
      <div className="container mx-auto px-4 sm:px-6 pb-8">
        <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-gray-100">
          {/* Main Image */}
          <div className="relative h-[400px] md:h-[600px]">
            {allImages.length > 0 ? (
              <img
                src={allImages[currentImageIndex]}
                alt={`${property.title} - Image ${currentImageIndex + 1}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <Camera className="h-16 w-16 text-gray-400" />
              </div>
            )}

            {/* Navigation Arrows */}
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg transition-all"
            >
              <ChevronLeft className="h-6 w-6 text-gray-800" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg transition-all"
            >
              <ChevronRight className="h-6 w-6 text-gray-800" />
            </button>

            {/* Image Counter */}
            {allImages.length > 0 && (
              <div className="absolute bottom-4 right-4 bg-black/70 text-white px-4 py-2 rounded-full text-sm">
                {currentImageIndex + 1} / {allImages.length}
              </div>
            )}

            {/* Action Buttons */}
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                onClick={handleSave}
                className={`bg-white/90 hover:bg-white p-3 rounded-full shadow-lg transition-all ${
                  isSaved ? "text-red-500" : "text-gray-700"
                }`}
              >
                <Heart className="h-5 w-5" fill={isSaved ? "currentColor" : "none"} />
              </button>
              <button
                onClick={handleShare}
                className="bg-white/90 hover:bg-white p-3 rounded-full shadow-lg transition-all text-gray-700"
              >
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Thumbnail Strip */}
          {allImages.length > 0 && (
            <div className="flex gap-2 p-4 overflow-x-auto bg-white">
              {allImages.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                    currentImageIndex === index ? "border-blue-600 scale-105" : "border-gray-200"
                  }`}
                >
                  <img src={image} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Property Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Property Title & Price */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{property.title}</h1>
                  <div className="flex items-center text-gray-600 text-lg">
                    <MapPin className="h-5 w-5 mr-2" />
                    {property.location}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl md:text-4xl font-bold text-blue-600">
                    {formatPrice(parseFloat(property.price), property.currency, property.type)}
                  </div>
                  {property.type === "rent" && (
                    <div className="text-sm text-gray-500">per month</div>
                  )}
                </div>
              </div>

              {/* Badges */}
              <div className="flex gap-2 flex-wrap">
                <Badge variant="secondary" className="text-sm">
                  {property.property_type.charAt(0).toUpperCase() + property.property_type.slice(1).replace('_', ' ')}
                </Badge>
                {property.featured && (
                  <Badge className="bg-yellow-500 text-white text-sm">
                    Featured
                  </Badge>
                )}
                {property.status && (
                  <Badge className={`text-sm ${
                    property.status === 'available' ? 'bg-green-500 text-white' :
                    property.status === 'sold' ? 'bg-red-500 text-white' :
                    property.status === 'rented' ? 'bg-blue-500 text-white' :
                    'bg-gray-500 text-white'
                  }`}>
                    {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
                  </Badge>
                )}
              </div>
            </div>

            {/* Quick Facts */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Quick Facts</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Bed className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-2xl font-bold text-gray-900">{property.bedrooms}</div>
                  <div className="text-sm text-gray-600">Bedrooms</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Bath className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-2xl font-bold text-gray-900">{property.bathrooms}</div>
                  <div className="text-sm text-gray-600">Bathrooms</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Square className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-2xl font-bold text-gray-900">{property.area}</div>
                  <div className="text-sm text-gray-600">Total Area</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <User className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-2xl font-bold text-gray-900">{property.max_guests}</div>
                  <div className="text-sm text-gray-600">Max Guests</div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 pt-6 border-t">
                <div>
                  <div className="text-sm text-gray-600">Property Type</div>
                  <div className="text-lg font-semibold capitalize">{property.property_type.replace('_', ' ')}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Status</div>
                  <div className="text-lg font-semibold capitalize">{property.status}</div>
                </div>
              </div>
            </Card>

            {/* Description */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">About This Property</h2>
              <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                {property.description || generateDescription(property)}
              </div>
            </Card>

            {/* Features & Amenities */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Features & Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {generateFeatures(property).map((feature, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <feature.icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-800">{feature.label}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Neighborhood */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Neighborhood & Surroundings</h2>
              <p className="text-gray-700 mb-6 leading-relaxed">
                {generateNeighborhood(property).description}
              </p>

              <div className="space-y-3">
                {generateNeighborhood(property).nearby.map((place, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="font-medium text-gray-900">{place.name}</div>
                        <div className="text-sm text-gray-500 capitalize">{place.type}</div>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-blue-600">{place.distance}</div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Map Section (Optional - Placeholder) */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Location</h2>
              <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MapPin className="h-12 w-12 mx-auto mb-2" />
                  <p>Map View</p>
                  <p className="text-sm">{property.location}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column - Contact Form */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Agent Card */}
              <Card className="p-6">
                <div className="text-center mb-4">
                  <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <User className="h-10 w-10 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold">MiiZA Realtors</h3>
                  <p className="text-sm text-gray-600">Licensed Real Estate Agent</p>
                </div>

                {/* Quick Contact Buttons */}
                <div className="space-y-3 mb-6">
                  <Button className="w-full" size="lg" onClick={handleWhatsApp}>
                    <MessageCircle className="mr-2 h-5 w-5" />
                    WhatsApp
                  </Button>
                  <Button variant="outline" className="w-full" size="lg" asChild>
                    <a href="tel:+254700000000">
                      <Phone className="mr-2 h-5 w-5" />
                      Call Now
                    </a>
                  </Button>
                </div>
              </Card>

              {/* Inquiry Form */}
              <Card className="p-6">
                <h3 className="text-xl font-bold mb-4">Request Information</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Your Name *</label>
                    <Input
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Email Address *</label>
                    <Input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@example.com"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Phone Number *</label>
                    <Input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+254 700 000 000"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Preferred Viewing Date</label>
                    <Input
                      type="date"
                      value={formData.viewingDate}
                      onChange={(e) => setFormData({ ...formData, viewingDate: e.target.value })}
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Message</label>
                    <Textarea
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      rows={4}
                      placeholder="Tell us about your requirements..."
                    />
                  </div>
                  <Button type="submit" className="w-full" size="lg">
                    <Mail className="mr-2 h-5 w-5" />
                    Send Inquiry
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </div>

        {/* Similar Properties Section */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold mb-8 text-center">Similar Properties</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarProperties.map((prop) => (
              <PropertyCard key={prop.id} {...prop} />
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PropertyDetailsPage;

