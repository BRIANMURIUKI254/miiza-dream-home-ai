import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FileText, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

const API_BASE_URL = 'http://localhost:8000/api/dashboard';

interface PageFormData {
  title: string;
  slug: string;
  page_type: string;
  content: string;
  excerpt: string;
  meta_title: string;
  meta_description: string;
  is_published: boolean;
  order: number;
}

export const EditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<PageFormData>({
    title: '',
    slug: '',
    page_type: 'custom',
    content: '',
    excerpt: '',
    meta_title: '',
    meta_description: '',
    is_published: true,
    order: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPage();
  }, [id]);

  const fetchPage = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE_URL}/pages/${id}/`, {
        credentials: 'include',
      });

      if (response.ok) {
        const page = await response.json();
        setFormData({
          title: page.title || '',
          slug: page.slug || '',
          page_type: page.page_type || 'custom',
          content: page.content || '',
          excerpt: page.excerpt || '',
          meta_title: page.meta_title || '',
          meta_description: page.meta_description || '',
          is_published: page.is_published ?? true,
          order: page.order || 0,
        });
      } else {
        toast.error('Failed to load page');
        navigate('/admin/pages');
      }
    } catch (error) {
      console.error('Error fetching page:', error);
      toast.error('Network error. Please try again.');
      navigate('/admin/pages');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof PageFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/pages/${id}/update/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success('Page updated successfully');
        navigate('/admin/pages');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update page');
      }
    } catch (error) {
      console.error('Error updating page:', error);
      toast.error('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading page...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Page</h1>
          <p className="text-gray-600 mt-1">Update page details</p>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/admin/pages')}
        >
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
              placeholder="Page title"
            />
          </div>

          <div>
            <Label htmlFor="slug">Slug *</Label>
            <Input
              id="slug"
              value={formData.slug}
              onChange={(e) => handleChange('slug', e.target.value)}
              required
              placeholder="page-slug"
            />
            <p className="text-xs text-gray-500 mt-1">URL-friendly identifier</p>
          </div>

          <div>
            <Label htmlFor="page_type">Page Type *</Label>
            <Select
              value={formData.page_type}
              onValueChange={(value) => handleChange('page_type', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select page type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="careers">Careers</SelectItem>
                <SelectItem value="articles">Articles & News</SelectItem>
                <SelectItem value="legal">Legal Notice</SelectItem>
                <SelectItem value="help_center">Help Center</SelectItem>
                <SelectItem value="faq">FAQ</SelectItem>
                <SelectItem value="forum">Forum</SelectItem>
                <SelectItem value="custom">Custom Page</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="order">Order</Label>
            <Input
              id="order"
              type="number"
              value={formData.order}
              onChange={(e) => handleChange('order', parseInt(e.target.value) || 0)}
              placeholder="0"
            />
            <p className="text-xs text-gray-500 mt-1">Display order (lower numbers appear first)</p>
          </div>
        </div>

        <div>
          <Label htmlFor="excerpt">Excerpt</Label>
          <Textarea
            id="excerpt"
            value={formData.excerpt}
            onChange={(e) => handleChange('excerpt', e.target.value)}
            placeholder="Short description for previews"
            rows={3}
          />
        </div>

        <div>
          <Label htmlFor="content">Content *</Label>
          <Textarea
            id="content"
            value={formData.content}
            onChange={(e) => handleChange('content', e.target.value)}
            required
            placeholder="HTML content supported"
            rows={12}
            className="font-mono text-sm"
          />
          <p className="text-xs text-gray-500 mt-1">HTML content is supported</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="meta_title">SEO Meta Title</Label>
            <Input
              id="meta_title"
              value={formData.meta_title}
              onChange={(e) => handleChange('meta_title', e.target.value)}
              placeholder="SEO title"
            />
          </div>

          <div>
            <Label htmlFor="meta_description">SEO Meta Description</Label>
            <Textarea
              id="meta_description"
              value={formData.meta_description}
              onChange={(e) => handleChange('meta_description', e.target.value)}
              placeholder="SEO description"
              rows={2}
            />
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="is_published"
            checked={formData.is_published}
            onCheckedChange={(checked) => handleChange('is_published', checked)}
          />
          <Label htmlFor="is_published" className="cursor-pointer">
            Published
          </Label>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/admin/pages')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isSubmitting ? 'Updating...' : 'Update Page'}
          </Button>
        </div>
      </form>
    </div>
  );
};
