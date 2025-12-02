import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
} from "lucide-react";
import PropertyCard from "@/components/PropertyCard";
import { mockProperties } from "@/data/mockProperties";

// Helper function to format price
const formatPrice = (price: number, type: string) => {
  if (type === "rent") {
    return `KSh ${price.toLocaleString()}/month`;
  }
  return `KSh ${price.toLocaleString()}`;
};

// Generate property description based on property data
const generateDescription = (property: typeof mockProperties[0]) => {
  const typeLabels: Record<string, string> = {
    apartment: "apartment",
    house: "house",
    villa: "villa",
    office: "office space",
    commercial: "commercial property",
    land: "land",
    airbnb: "short-term rental property"
  };

  const typeLabel = typeLabels[property.type] || property.type;
  const bedroomText = property.bedrooms > 0 
    ? `${property.bedrooms} bedroom${property.bedrooms > 1 ? 's' : ''}` 
    : '';
  const bathroomText = property.bathrooms > 0 
    ? `${property.bathrooms} bathroom${property.bathrooms > 1 ? 's' : ''}` 
    : '';

  return `Discover this exceptional ${typeLabel} located in the heart of ${property.location}. 
  
This ${property.featured ? 'featured ' : ''}${property.new ? 'newly ' : ''}property offers ${bedroomText ? bedroomText + ' and ' : ''}${bathroomText ? bathroomText : 'modern amenities'}, spanning ${property.area} of thoughtfully designed space.

${property.yearBuilt ? `Built in ${property.yearBuilt}, ` : ''}This property combines modern design with practical functionality, making it perfect for ${property.type === 'office' || property.type === 'commercial' ? 'business' : property.type === 'airbnb' ? 'short-term stays' : 'comfortable living'}.

The property features high-quality finishes, ${property.bedrooms > 0 ? 'spacious rooms' : 'flexible layouts'}, and is situated in a prime location with easy access to essential amenities, shopping centers, schools, and transportation networks.

${property.type === 'apartment' || property.type === 'house' || property.type === 'villa' ? 'The interior is designed for modern living with attention to detail and comfort.' : ''}
${property.type === 'office' || property.type === 'commercial' ? 'The space is ideal for businesses looking for a professional environment in a strategic location.' : ''}
${property.type === 'land' ? 'This prime land offers excellent development potential and investment opportunities.' : ''}
${property.type === 'airbnb' ? 'Perfect for travelers seeking a comfortable and convenient stay with all modern amenities.' : ''}

Don't miss this opportunity to ${property.priceType === 'sale' ? 'own' : 'rent'} this outstanding property in ${property.location}.`;
};

// Generate features based on property type
const generateFeatures = (property: typeof mockProperties[0]) => {
  const baseFeatures = [
    { icon: Wifi, label: "High-Speed WiFi" },
    { icon: Shield, label: "24/7 Security" },
    { icon: Camera, label: "CCTV Surveillance" },
  ];

  if (property.type === 'apartment' || property.type === 'house' || property.type === 'villa' || property.type === 'airbnb') {
    baseFeatures.push(
      { icon: Wind, label: "Air Conditioning" },
      { icon: Home, label: "Balcony" },
      { icon: Car, label: "Parking Available" }
    );
  }

  if (property.bedrooms > 0) {
    baseFeatures.push({ icon: Bed, label: `${property.bedrooms} Bedroom${property.bedrooms > 1 ? 's' : ''}` });
  }

  if (property.bathrooms > 0) {
    baseFeatures.push({ icon: Bath, label: `${property.bathrooms} Bathroom${property.bathrooms > 1 ? 's' : ''}` });
  }

  if (property.type === 'apartment' || property.type === 'villa') {
    baseFeatures.push(
      { icon: Droplet, label: "Swimming Pool" },
      { icon: Dumbbell, label: "Fitness Center" }
    );
  }

  if (property.type === 'office' || property.type === 'commercial') {
    baseFeatures.push(
      { icon: Zap, label: "Backup Generator" },
      { icon: Lock, label: "Secure Access" }
    );
  }

  if (property.type === 'airbnb') {
    baseFeatures.push(
      { icon: Wind, label: "Fully Furnished" },
      { icon: Wifi, label: "Free WiFi" }
    );
  }

  return baseFeatures;
};

// Generate neighborhood info
const generateNeighborhood = (property: typeof mockProperties[0]) => {
  const locationParts = property.location.split(',');
  const city = locationParts[locationParts.length - 1].trim();
  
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

  // Get property data from mockProperties by ID
  const property = id ? mockProperties.find(p => p.id === parseInt(id)) : null;

  useEffect(() => {
    window.scrollTo(0, 0);
    setCurrentImageIndex(0); // Reset to first image when property changes
  }, [id]);

  if (!property) {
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
    setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Your inquiry has been sent! We'll get back to you soon.");
    setFormData({
      name: "",
      email: "",
      phone: "",
      message: "I'm interested in this property. Please contact me with more details.",
      viewingDate: "",
    });
  };

  const handleWhatsApp = () => {
    if (!property) return;
    const whatsappNumber = property.agent === "MiiZA International" ? "+254700000000" : "+254700000000";
    const message = encodeURIComponent(
      `Hi, I'm interested in ${property.title} located in ${property.location}. Can you provide more information?`
    );
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
  };

  // Get similar properties (same type, different ID)
  const similarProperties = property 
    ? mockProperties
        .filter(p => p.id !== property.id && p.type === property.type)
        .slice(0, 3)
        .map(p => ({
          id: p.id,
          image: p.images[0],
          title: p.title,
          location: p.location,
          price: formatPrice(p.price, p.priceType),
          bedrooms: p.bedrooms,
          bathrooms: p.bathrooms,
          area: p.area,
          type: p.priceType as "sale" | "rent",
          propertyType: p.type.charAt(0).toUpperCase() + p.type.slice(1),
        }))
    : [];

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
            <img
              src={property.images[currentImageIndex]}
              alt={`${property.title} - Image ${currentImageIndex + 1}`}
              className="w-full h-full object-cover"
            />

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
            <div className="absolute bottom-4 right-4 bg-black/70 text-white px-4 py-2 rounded-full text-sm">
              {currentImageIndex + 1} / {property.images.length}
            </div>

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
          <div className="flex gap-2 p-4 overflow-x-auto bg-white">
            {property.images.map((image, index) => (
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
                    {formatPrice(property.price, property.priceType)}
                  </div>
                  {property.priceType === "rent" && (
                    <div className="text-sm text-gray-500">per month</div>
                  )}
                </div>
              </div>

              {/* Badges */}
              <div className="flex gap-2 flex-wrap">
                <Badge variant="secondary" className="text-sm">
                  {property.type.charAt(0).toUpperCase() + property.type.slice(1)}
                </Badge>
                {property.featured && (
                  <Badge className="bg-yellow-500 text-white text-sm">
                    Featured
                  </Badge>
                )}
                {property.new && (
                  <Badge className="bg-green-500 text-white text-sm">
                    New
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
                  <Car className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-2xl font-bold text-gray-900">{property.parking}</div>
                  <div className="text-sm text-gray-600">Parking</div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 pt-6 border-t">
                {property.type === 'apartment' && (
                  <div>
                    <div className="text-sm text-gray-600">Property Type</div>
                    <div className="text-lg font-semibold capitalize">{property.type}</div>
                  </div>
                )}
                {property.yearBuilt && (
                  <div>
                    <div className="text-sm text-gray-600">Year Built</div>
                    <div className="text-lg font-semibold">{property.yearBuilt}</div>
                  </div>
                )}
              </div>
            </Card>

            {/* Description */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">About This Property</h2>
              <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                {generateDescription(property)}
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
                  <h3 className="text-xl font-bold">{property.agent}</h3>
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

