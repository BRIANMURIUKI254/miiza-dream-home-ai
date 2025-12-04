import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Image as ImageIcon, ArrowUp, ArrowDown } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const API_BASE_URL = 'http://localhost:8000/api/dashboard';

interface HeroImage {
  id: number;
  image: string;
  alt_text?: string;
  order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const ManageHeroImages: React.FC = () => {
  const [heroImages, setHeroImages] = useState<HeroImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedHeroImage, setSelectedHeroImage] = useState<HeroImage | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    alt_text: '',
    order: 0,
    is_active: true,
  });

  useEffect(() => {
    fetchHeroImages();
  }, []);

  const fetchHeroImages = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/hero-images/`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setHeroImages(data);
      } else {
        toast.error('Failed to load hero images');
      }
    } catch (error) {
      console.error('Error fetching hero images:', error);
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedHeroImage(null);
    setImageFile(null);
    setImagePreview(null);
    setFormData({
      alt_text: '',
      order: heroImages.length > 0 ? Math.max(...heroImages.map(img => img.order)) + 1 : 0,
      is_active: true,
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (heroImage: HeroImage) => {
    setSelectedHeroImage(heroImage);
    setImageFile(null);
    setImagePreview(heroImage.image || null);
    setFormData({
      alt_text: heroImage.alt_text || '',
      order: heroImage.order,
      is_active: heroImage.is_active,
    });
    setIsDialogOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = selectedHeroImage
        ? `${API_BASE_URL}/hero-images/${selectedHeroImage.id}/update/`
        : `${API_BASE_URL}/hero-images/create/`;
      
      const method = selectedHeroImage ? 'PATCH' : 'POST';
      
      // Use FormData for file uploads
      const formDataToSend = new FormData();
      formDataToSend.append('alt_text', formData.alt_text);
      formDataToSend.append('order', formData.order.toString());
      formDataToSend.append('is_active', formData.is_active.toString());
      
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }

      const response = await fetch(url, {
        method,
        credentials: 'include',
        body: formDataToSend,
      });

      if (response.ok) {
        toast.success(selectedHeroImage ? 'Hero image updated successfully' : 'Hero image created successfully');
        setIsDialogOpen(false);
        setImageFile(null);
        setImagePreview(null);
        fetchHeroImages();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to save hero image');
      }
    } catch (error) {
      toast.error('Network error. Please try again.');
    }
  };

  const handleDeleteClick = (heroImage: HeroImage) => {
    setSelectedHeroImage(heroImage);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedHeroImage) return;

    try {
      const response = await fetch(`${API_BASE_URL}/hero-images/${selectedHeroImage.id}/delete/`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        toast.success('Hero image deleted successfully');
        setIsDeleteDialogOpen(false);
        setSelectedHeroImage(null);
        fetchHeroImages();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to delete hero image');
      }
    } catch (error) {
      toast.error('Network error. Please try again.');
    }
  };

  const handleOrderChange = async (id: number, direction: 'up' | 'down') => {
    const image = heroImages.find(img => img.id === id);
    if (!image) return;

    const sortedImages = [...heroImages].sort((a, b) => a.order - b.order);
    const currentIndex = sortedImages.findIndex(img => img.id === id);
    
    if (direction === 'up' && currentIndex > 0) {
      const prevImage = sortedImages[currentIndex - 1];
      const newOrder = prevImage.order;
      prevImage.order = image.order;
      image.order = newOrder;
    } else if (direction === 'down' && currentIndex < sortedImages.length - 1) {
      const nextImage = sortedImages[currentIndex + 1];
      const newOrder = nextImage.order;
      nextImage.order = image.order;
      image.order = newOrder;
    } else {
      return;
    }

    try {
      // Update both images
      await Promise.all([
        fetch(`${API_BASE_URL}/hero-images/${image.id}/update/`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: image.order }),
        }),
        fetch(`${API_BASE_URL}/hero-images/${direction === 'up' ? sortedImages[currentIndex - 1].id : sortedImages[currentIndex + 1].id}/update/`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: direction === 'up' ? sortedImages[currentIndex - 1].order : sortedImages[currentIndex + 1].order }),
        }),
      ]);
      
      fetchHeroImages();
    } catch (error) {
      toast.error('Failed to update order');
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading hero images...</p>
          </div>
        </div>
      </div>
    );
  }

  const sortedImages = [...heroImages].sort((a, b) => a.order - b.order);

  return (
    <div className="p-8 space-y-6 min-h-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Hero Images</h1>
          <p className="text-gray-600">Create and manage hero section images displayed on the homepage</p>
        </div>
        <Button onClick={handleCreate} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Hero Image
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {sortedImages.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No hero images found.</p>
            <p className="text-gray-400 text-sm mt-2">Create your first hero image to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {sortedImages.map((heroImage, index) => (
              <div key={heroImage.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative aspect-video bg-gray-100">
                  <img
                    src={heroImage.image}
                    alt={heroImage.alt_text || `Hero image ${heroImage.id}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/placeholder.svg';
                    }}
                  />
                  {!heroImage.is_active && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <span className="text-white font-semibold">Inactive</span>
                    </div>
                  )}
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Order: {heroImage.order}
                      </p>
                      {heroImage.alt_text && (
                        <p className="text-xs text-gray-500 mt-1">{heroImage.alt_text}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOrderChange(heroImage.id, 'up')}
                        disabled={index === 0}
                        className={`p-1 rounded ${index === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}`}
                        title="Move up"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleOrderChange(heroImage.id, 'down')}
                        disabled={index === sortedImages.length - 1}
                        className={`p-1 rounded ${index === sortedImages.length - 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}`}
                        title="Move down"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      heroImage.is_active
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {heroImage.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(heroImage)}
                        className="text-blue-600 hover:text-blue-900 p-1"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(heroImage)}
                        className="text-red-600 hover:text-red-900 p-1"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedHeroImage ? 'Edit Hero Image' : 'Create Hero Image'}</DialogTitle>
            <DialogDescription>
              {selectedHeroImage ? 'Update the hero image details' : 'Add a new hero section image'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="image">Image *</Label>
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="cursor-pointer"
                required={!selectedHeroImage}
              />
              {imagePreview && (
                <div className="mt-2">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-w-full h-48 object-contain rounded-lg border border-gray-300"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => {
                      setImagePreview(null);
                      setImageFile(null);
                    }}
                  >
                    Remove Image
                  </Button>
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="alt_text">Alt Text (optional)</Label>
              <Input
                id="alt_text"
                value={formData.alt_text}
                onChange={(e) => setFormData({ ...formData, alt_text: e.target.value })}
                placeholder="Description for accessibility"
              />
            </div>
            <div>
              <Label htmlFor="order">Display Order</Label>
              <Input
                id="order"
                type="number"
                min="0"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Lower numbers appear first</p>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked as boolean })}
              />
              <Label htmlFor="is_active" className="cursor-pointer">
                Active (display on frontend)
              </Label>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {selectedHeroImage ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this hero image. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};



