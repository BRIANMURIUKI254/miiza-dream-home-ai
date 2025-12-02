from rest_framework import serializers
from .models import Property, PropertyImage


class PropertyImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PropertyImage
        fields = ['id', 'image', 'alt_text', 'order']


class PropertySerializer(serializers.ModelSerializer):
    images = PropertyImageSerializer(many=True, read_only=True)
    display_price = serializers.SerializerMethodField()
    location = serializers.SerializerMethodField()
    area = serializers.SerializerMethodField()
    guests = serializers.IntegerField(source='max_guests', read_only=True)
    type = serializers.SerializerMethodField()
    
    class Meta:
        model = Property
        fields = [
            'id', 'title', 'description', 'property_type', 'status',
            'address', 'city', 'state', 'zip_code', 'country', 'location',
            'bedrooms', 'bathrooms', 'square_feet', 'area', 'max_guests', 'guests',
            'price', 'rental_price_per_night', 'currency', 'display_price',
            'is_for_sale', 'is_for_rent', 'type',
            'amenities', 'main_image', 'images',
            'featured', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def get_display_price(self, obj):
        """Return formatted price for frontend"""
        return obj.get_display_price()
    
    def get_location(self, obj):
        """Return formatted location string"""
        return f"{obj.city}, {obj.country}"
    
    def get_area(self, obj):
        """Return formatted area string"""
        if obj.square_feet:
            return f"{obj.square_feet:,} sqft"
        return "N/A"
    
    def get_type(self, obj):
        """Return type for frontend compatibility"""
        return 'rent' if obj.is_for_rent else 'sale'


class PropertyListSerializer(serializers.ModelSerializer):
    """Simplified serializer for list views"""
    display_price = serializers.SerializerMethodField()
    location = serializers.SerializerMethodField()
    area = serializers.SerializerMethodField()
    guests = serializers.IntegerField(source='max_guests', read_only=True)
    type = serializers.SerializerMethodField()
    image = serializers.ImageField(source='main_image', read_only=True)
    
    class Meta:
        model = Property
        fields = [
            'id', 'title', 'property_type', 'status',
            'city', 'location', 'bedrooms', 'bathrooms', 'area',
            'price', 'display_price', 'is_for_sale', 'is_for_rent', 'type',
            'image', 'main_image', 'featured', 'guests'
        ]
    
    def get_display_price(self, obj):
        return obj.get_display_price()
    
    def get_location(self, obj):
        return f"{obj.city}, {obj.country}"
    
    def get_area(self, obj):
        if obj.square_feet:
            return f"{obj.square_feet:,} sqft"
        return "N/A"
    
    def get_type(self, obj):
        return 'rent' if obj.is_for_rent else 'sale'
