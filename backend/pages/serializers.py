from rest_framework import serializers
from .models import Page, Article


class PageSerializer(serializers.ModelSerializer):
    """Serializer for Page model"""
    
    class Meta:
        model = Page
        fields = [
            'id', 'title', 'slug', 'page_type', 'content', 'excerpt',
            'meta_title', 'meta_description', 'is_published',
            'published_at', 'updated_at', 'order'
        ]
        read_only_fields = ['published_at', 'updated_at']


class ArticleSerializer(serializers.ModelSerializer):
    """Serializer for Article model"""
    featured_image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Article
        fields = [
            'id', 'title', 'slug', 'content', 'excerpt', 'featured_image',
            'featured_image_url', 'author', 'author_email', 'is_published',
            'published_at', 'updated_at', 'meta_title', 'meta_description',
            'tags', 'category'
        ]
        read_only_fields = ['published_at', 'updated_at']
    
    def get_featured_image_url(self, obj):
        """Return the full URL for the featured image"""
        if obj.featured_image:
            try:
                request = self.context.get('request')
                if request:
                    return request.build_absolute_uri(obj.featured_image.url)
                return obj.featured_image.url
            except:
                return str(obj.featured_image)
        return None


class ArticleListSerializer(serializers.ModelSerializer):
    """Simplified serializer for article lists"""
    featured_image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Article
        fields = [
            'id', 'title', 'slug', 'excerpt', 'featured_image_url',
            'author', 'published_at', 'category', 'tags'
        ]
    
    def get_featured_image_url(self, obj):
        """Return the full URL for the featured image"""
        if obj.featured_image:
            try:
                request = self.context.get('request')
                if request:
                    return request.build_absolute_uri(obj.featured_image.url)
                return obj.featured_image.url
            except:
                return str(obj.featured_image)
        return None

