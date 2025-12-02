import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Building2, X, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { dashboardApi } from '../services/dashboardApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface PropertyFormData {
  title: string;
  description: string;
  property_type: string;
  status: string;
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

export const AddProperty: React.FC = () => {
  const navigate = useNavigate();
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<PropertyFormData>({
    defaultValues: {
      property_type: 'apartment',
      status: 'available',
      country: 'Kenya',
      currency: 'KSH',
      bedrooms: 0,
      bathrooms: 0,
      square_feet: 0,
      max_guests: 2,
      price: 0,
      rental_price_per_night: 0,
      is_for_sale: true,
      is_for_rent: false,
      featured: false,
      amenities: [],
    },
  });

  const propertyType = watch('property_type');
  const isForSale = watch('is_for_sale');
  const isForRent = watch('is_for_rent');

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
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      
      // Add all property fields
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'amenities') {
          // Handle amenities array - append each as separate field with same name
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

      // Add images
      if (mainImage) {
        formData.append('main_image', mainImage);
      }

      images.forEach((image) => {
        formData.append('images', image);
      });

      const result = await dashboardApi.createProperty(formData);

      toast.success('Property created successfully!');
      navigate('/admin/properties');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create property. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableAmenities = [
    'WiFi', 'Parking', 'Pool', 'Gym', 'Garden', 'Balcony', 'Air Conditioning',
    'Security', 'Furnished', 'Pet-friendly', 'Elevator', 'Fireplace'
  ];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Add New Property</h1>
          <p className="text-gray-600">Create a new property listing</p>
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
                  <SelectItem value="house">House</SelectItem>
                  <SelectItem value="villa">Villa</SelectItem>
                  <SelectItem value="commercial">Commercial</SelectItem>
                  <SelectItem value="office">Office</SelectItem>
                  <SelectItem value="land">Land</SelectItem>
                  <SelectItem value="airbnb">Airbnb</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="status">Status *</Label>
              <Select
                onValueChange={(value) => setValue('status', value)}
                defaultValue="available"
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="sold">Sold</SelectItem>
                  <SelectItem value="rented">Rented</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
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
              <Input
                id="city"
                {...register('city', { required: 'City is required' })}
                placeholder="City"
              />
              {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>}
            </div>

            <div>
              <Label htmlFor="state">State/Region</Label>
              <Input
                id="state"
                {...register('state')}
                placeholder="State or region"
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
              <Label htmlFor="square_feet">Square Feet</Label>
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
                id="is_for_rent"
                checked={isForRent}
                onCheckedChange={(checked) => setValue('is_for_rent', checked as boolean)}
              />
              <Label htmlFor="is_for_rent">For Rent</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="featured"
                {...register('featured')}
              />
              <Label htmlFor="featured">Featured</Label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="currency">Currency *</Label>
              <Select
                onValueChange={(value) => setValue('currency', value)}
                defaultValue="KSH"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="KSH">KSh (Kenyan Shilling)</SelectItem>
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
                <Label htmlFor="rental_price_per_night">Rental Price per Night</Label>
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
            <Label htmlFor="main_image">Main Image</Label>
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
            <Label htmlFor="images">Additional Images</Label>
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
          <h2 className="text-xl font-semibold border-b pb-2">Amenities</h2>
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
                Creating...
              </>
            ) : (
              <>
                <Building2 className="w-4 h-4 mr-2" />
                Create Property
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

