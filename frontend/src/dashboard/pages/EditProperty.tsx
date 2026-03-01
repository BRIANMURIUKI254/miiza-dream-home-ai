import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import { Building2, X, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { API_BASE_URL, DASHBOARD_API_BASE_URL } from '../../config/api';
import { propertiesApi } from '@/services/api';
import { useFeaturedProperties } from '@/hooks/useFeaturedProperties';

interface PropertyFormData {
  title: string;
  description: string;
  property_type: string;
  status: string;
  development_type?: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  bedrooms: number;
  bathrooms: number;
  square_feet: number;
  max_guests: number;
  price: number;
  rental_price_per_night: number;
  currency: string;
  is_for_sale: boolean;
  is_for_rent: boolean;
  featured: boolean;
  amenities: string[];
}

export const EditProperty: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { invalidateFeaturedProperties } = useFeaturedProperties();
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<PropertyFormData>();

  const propertyType = watch('property_type');
  const status = watch('status');
  const isForSale = watch('is_for_sale');
  const isForRent = watch('is_for_rent');
  const isFeatured = watch('featured');
  const [isAirbnb, setIsAirbnb] = useState(false);
  const [cities, setCities] = useState<string[]>([]);
  const [loadingCities, setLoadingCities] = useState(true);

  // Auto-check Airbnb when property type is airbnb
  useEffect(() => {
    if (propertyType === 'airbnb') {
      setIsAirbnb(true);
      setValue('is_for_rent', true);
    } else {
      setIsAirbnb(false);
    }
  }, [propertyType, setValue]);

  // Fetch cities from backend
  useEffect(() => {
    const fetchCities = async () => {
      try {
        setLoadingCities(true);
        const citiesList = await propertiesApi.getCities();
        setCities(citiesList);
      } catch (error) {
        console.error('Error fetching cities:', error);
        toast.error('Failed to load cities');
      } finally {
        setLoadingCities(false);
      }
    };
    fetchCities();
  }, []);

  useEffect(() => {
    // Fetch property data
    const fetchProperty = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/properties/${id}/`, {
          credentials: 'include',
        });
        const property = await response.json();

        // Populate form
        setValue('title', property.title || '');
        setValue('description', property.description || '');
        setValue('property_type', property.property_type || 'apartment');
        setValue('status', property.status || 'available');
        setValue('development_type', property.development_type || '');
        setValue('address', property.address || '');
        setValue('city', property.city || '');
        setValue('state', property.state || '');
        setValue('zip_code', property.zip_code || '');
        setValue('country', property.country || 'Kenya');
        setValue('bedrooms', property.bedrooms || 0);
        setValue('bathrooms', property.bathrooms || 0);
        setValue('square_feet', property.square_feet || 0);
        setValue('max_guests', property.max_guests || 2);
        setValue('price', property.price || 0);
        setValue('rental_price_per_night', property.rental_price_per_night || 0);
        setValue('currency', property.currency || 'KSH');
        setValue('is_for_sale', property.is_for_sale || false);
        setValue('is_for_rent', property.is_for_rent || false);
        setValue('featured', property.featured || false);
        setValue('amenities', property.amenities || []);

        // Set Airbnb state if property type is airbnb
        if (property.property_type === 'airbnb') {
          setIsAirbnb(true);
        }
      } catch (error) {
        toast.error('Failed to load property');
        navigate('/admin/properties');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchProperty();
    }
  }, [id, setValue, navigate]);

  const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setMainImage(e.target.files[0]);
    }
  };

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: PropertyFormData) => {
    // Validate development_type when status is development
    if (data.status === 'development' && !data.development_type) {
      toast.error('Please select a development type when status is Development');
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();

      // Add all property fields
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'amenities') {
          if (Array.isArray(value) && value.length > 0) {
            value.forEach((amenity) => {
              formData.append('amenities', amenity);
            });
          }
        } else if (typeof value === 'boolean') {
          formData.append(key, value.toString());
        } else if (value !== null && value !== undefined && value !== '') {
          formData.append(key, value.toString());
        }
      });

      // Add images only if new ones are selected
      if (mainImage) {
        formData.append('main_image', mainImage);
      }

      images.forEach((image) => {
        formData.append('images', image);
      });

      const response = await fetch(`${DASHBOARD_API_BASE_URL}/properties/${id}/update/`, {
        method: 'PATCH',
        credentials: 'include',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        // Invalidate queries to refresh the properties list
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'properties'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'analytics'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'activity'] });
        
        // Invalidate featured properties cache to refresh the featured section
        invalidateFeaturedProperties();

        toast.success('Property updated successfully!');
        navigate('/admin/properties');
      } else {
        toast.error(result.error || 'Failed to update property');
      }
    } catch (error) {
      toast.error('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableAmenities = [
    'WiFi', 'Parking', 'Pool', 'Gym', 'Garden', 'Balcony', 'Air Conditioning',
    'Security', 'Furnished', 'Pet-friendly', 'Elevator', 'Fireplace', 'Water Heater',
    'Dishwasher', 'Microwave', 'Refrigerator', 'Washing Machine', 'Dryer', 'TV',
    'Cable TV', 'Satellite TV', 'Internet', 'Telephone', 'Central Heating', 'Ceiling Fans',
    'Walk-in Closet', 'Hardwood Floors', 'Carpet', 'Tile Floors', 'Marble Floors',
    'Kitchen Island', 'Granite Countertops', 'Stainless Steel Appliances', 'Built-in Wardrobes',
    'Study Room', 'Home Office', 'Playground', 'Tennis Court', 'Basketball Court',
    'Swimming Pool', 'Jacuzzi', 'Sauna', 'Steam Room', 'Spa', 'Concierge', 'Doorman',
    'Gated Community', '24/7 Security', 'CCTV', 'Alarm System', 'Intercom', 'Generator',
    'Solar Power', 'Water Tank', 'Borehole', 'Landscaped Garden', 'Barbecue Area',
    'Outdoor Kitchen', 'Patio', 'Deck', 'Terrace', 'Roof Terrace', 'Storage Room',
    'Maid\'s Quarters', 'Servant Quarters', 'Guest House', 'Garage', 'Carport',
    'Driveway', 'Fence', 'Gate', 'Electric Gate', 'Remote Gate', 'Water Feature',
    'Fountain', 'Pond', 'Gazebo', 'Pergola', 'Shed', 'Workshop',
    // New amenities added
    'Manicured Garden', 'Jogging/Walking Track', 'Children\'s Play Area', 'Toddler\'s Play Area',
    'Daycare Centre', 'Artcaffe', 'Convenience Store', 'Steam/Sauna - Gents',
    'Steam/Sauna - Ladies', 'Fully Equipped Gym', 'Yoga/Aerobics/Dance Hall',
    'Amphitheatre - Open to Sky', 'Pool Deck', 'Viewing Deck', 'Heated Infinity Pool',
    'Children\'s Pool', 'Meeting Rooms', 'Management Office', 'Meeting Nooks',
    'Social Hall Opening to Pool Deck', 'Social Hall Kitchen', 'Communal Restrooms',
    'Indoor Games Area', 'Putting Green', 'Eastern Tower', 'Movie Theatre'
  ].sort(); // Sort alphabetically for better UX

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Property</h1>
          <p className="text-gray-600">Update property information</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/admin/properties')}>
          Cancel
        </Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold border-b pb-2">Basic Information</h2>

          <div>
            <Label htmlFor="title">Property Title *</Label>
            <Input
              id="title"
              {...register('title', { required: 'Title is required' })}
              placeholder="e.g., Modern 3BR Apartment"
            />
            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              {...register('description', { required: 'Description is required' })}
              rows={4}
              placeholder="Describe the property..."
            />
            {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="property_type">Property Type *</Label>
              <Select
                value={propertyType}
                onValueChange={(value) => setValue('property_type', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apartment">Apartment</SelectItem>
                  <SelectItem value="house">Townhouses</SelectItem>
                  <SelectItem value="villa">Villa</SelectItem>
                  <SelectItem value="airbnb">Airbnb</SelectItem>
                  <SelectItem value="commercial">Commercial</SelectItem>
                  <SelectItem value="office">Office</SelectItem>
                  <SelectItem value="traditional_home">Traditional Home</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="status">Status *</Label>
              <Select
                value={status}
                onValueChange={(value) => {
                  setValue('status', value);
                  if (value !== 'development') {
                    setValue('development_type', '');
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                  <SelectItem value="rented">Rented</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="development">Development</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {status === 'development' && (
            <div>
              <Label htmlFor="development_type">Type of Development *</Label>
              <Select
                value={watch('development_type') || ''}
                onValueChange={(value) => setValue('development_type', value, { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select development type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new_development">New Development</SelectItem>
                  <SelectItem value="off_plan">Off-Plan</SelectItem>
                  <SelectItem value="pre_launch">Pre-Launch</SelectItem>
                  <SelectItem value="under_construction">Under Construction</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="gated_community">Gated Community</SelectItem>
                  <SelectItem value="mixed_use_development">Mixed-Use Development</SelectItem>
                </SelectContent>
              </Select>
              {errors.development_type && (
                <p className="text-red-500 text-sm mt-1">{errors.development_type.message}</p>
              )}
            </div>
          )}
        </div>

        {/* Location */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold border-b pb-2">Location</h2>

          <div>
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              {...register('address', { required: 'Address is required' })}
              placeholder="Street address"
            />
            {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="city">City *</Label>
              <Select
                value={watch('city')}
                onValueChange={(value) => setValue('city', value, { shouldValidate: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder={loadingCities ? "Loading cities..." : "Select city"} />
                </SelectTrigger>
                <SelectContent>
                  {cities.map((city) => (
                    <SelectItem key={city} value={city}>
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>}
            </div>

            <div>
              <Label htmlFor="state">Suburb/Neighbourhood</Label>
              <Input
                id="state"
                {...register('state')}
                placeholder="Suburb or neighbourhood"
              />
            </div>

            <div>
              <Label htmlFor="zip_code">Zip Code</Label>
              <Input
                id="zip_code"
                {...register('zip_code')}
                placeholder="Zip code"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="country">Country *</Label>
            <Input
              id="country"
              {...register('country', { required: 'Country is required' })}
              placeholder="Country"
            />
            {errors.country && <p className="text-red-500 text-sm mt-1">{errors.country.message}</p>}
          </div>
        </div>

        {/* Property Details */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold border-b pb-2">Property Details</h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="bedrooms">Bedrooms *</Label>
              <Input
                id="bedrooms"
                type="number"
                {...register('bedrooms', { required: true, min: 0, valueAsNumber: true })}
              />
            </div>

            <div>
              <Label htmlFor="bathrooms">Bathrooms *</Label>
              <Input
                id="bathrooms"
                type="number"
                {...register('bathrooms', { required: true, min: 0, valueAsNumber: true })}
              />
            </div>

            <div>
              <Label htmlFor="square_feet">Square Meters</Label>
              <Input
                id="square_feet"
                type="number"
                {...register('square_feet', { min: 0, valueAsNumber: true })}
              />
            </div>

            <div>
              <Label htmlFor="max_guests">Max Guests</Label>
              <Input
                id="max_guests"
                type="number"
                disabled={!isAirbnb}
                {...register('max_guests', { min: 1, valueAsNumber: true })}
              />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold border-b pb-2">Pricing</h2>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_for_sale"
                checked={isForSale}
                onCheckedChange={(checked) => setValue('is_for_sale', checked as boolean)}
              />
              <Label htmlFor="is_for_sale">For Sale</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="buy"
                checked={isForSale}
                onCheckedChange={(checked) => setValue('is_for_sale', checked as boolean)}
              />
              <Label htmlFor="buy">Buy</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_for_rent"
                checked={isForRent}
                onCheckedChange={(checked) => setValue('is_for_rent', checked as boolean)}
              />
              <Label htmlFor="is_for_rent">For Rent</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="featured"
                checked={isFeatured}
                onCheckedChange={(checked) => setValue('featured', checked as boolean)}
              />
              <Label htmlFor="featured">Featured</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="airbnb"
                checked={isAirbnb}
                onCheckedChange={(checked) => {
                  setIsAirbnb(checked as boolean);
                  if (checked) {
                    setValue('property_type', 'airbnb');
                    setValue('is_for_rent', true);
                  }
                }}
              />
              <Label htmlFor="airbnb">Airbnb</Label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="currency">Currency *</Label>
              <Select
                onValueChange={(value) => setValue('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="KSH">KSH (Kenyan Shilling)</SelectItem>
                  <SelectItem value="USD">USD (US Dollar)</SelectItem>
                  <SelectItem value="EUR">EUR (Euro)</SelectItem>
                  <SelectItem value="GBP">GBP (British Pound)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="price">Price *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                {...register('price', { required: true, min: 0, valueAsNumber: true })}
                placeholder="0.00"
              />
            </div>

            {isForRent && (
              <div>
                <Label htmlFor="rental_price_per_night">
                  {isAirbnb ? 'Rental Price per Night' : 'Rental Price per Month'}
                </Label>
                <Input
                  id="rental_price_per_night"
                  type="number"
                  step="0.01"
                  {...register('rental_price_per_night', { min: 0, valueAsNumber: true })}
                  placeholder="0.00"
                />
              </div>
            )}
          </div>
        </div>

        {/* Images */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold border-b pb-2">Images</h2>

          <div>
            <Label htmlFor="main_image">Update Main Image (optional)</Label>
            <div className="mt-2">
              <Input
                id="main_image"
                type="file"
                accept="image/*"
                onChange={handleMainImageChange}
              />
              {mainImage && (
                <div className="mt-2 flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-gray-400" />
                  <span className="text-sm text-gray-600">{mainImage.name}</span>
                  <button
                    type="button"
                    onClick={() => setMainImage(null)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="images">Add Additional Images (optional)</Label>
            <div className="mt-2">
              <Input
                id="images"
                type="file"
                accept="image/*"
                multiple
                onChange={handleImagesChange}
              />
              {images.length > 0 && (
                <div className="mt-2 space-y-2">
                  {images.map((image, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                      <ImageIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600 flex-1">{image.name}</span>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-xl font-semibold">Amenities</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const currentAmenities = watch('amenities') || [];
                // If all are selected, deselect all. Otherwise, select all.
                if (currentAmenities.length === availableAmenities.length) {
                  setValue('amenities', [] as any); // Cast to any to avoid type complaints if type definition is strict
                } else {
                  setValue('amenities', [...availableAmenities] as any);
                }
              }}
            >
              {(watch('amenities') || []).length === availableAmenities.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {availableAmenities.map((amenity) => (
              <div key={amenity} className="flex items-center space-x-2">
                <Checkbox
                  id={`amenity-${amenity}`}
                  onCheckedChange={(checked) => {
                    const currentAmenities = watch('amenities') || [];
                    if (checked) {
                      setValue('amenities', [...currentAmenities, amenity]);
                    } else {
                      setValue('amenities', currentAmenities.filter((a) => a !== amenity));
                    }
                  }}
                />
                <Label htmlFor={`amenity-${amenity}`} className="font-normal cursor-pointer">
                  {amenity}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-4 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/admin/properties')}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Updating...
              </>
            ) : (
              <>
                <Building2 className="w-4 h-4 mr-2" />
                Update Property
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

