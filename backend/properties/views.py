from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Property
from .serializers import PropertySerializer, PropertyListSerializer


class PropertyViewSet(viewsets.ModelViewSet):
    queryset = Property.objects.all()
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'address', 'city', 'country']
    ordering_fields = ['price', 'rental_price_per_night', 'created_at', 'bedrooms', 'bathrooms']
    ordering = ['-created_at']
    
    def get_queryset(self):
        queryset = Property.objects.all()
        
        # Property type filter
        property_type = self.request.query_params.get('property_type', None)
        if property_type:
            queryset = queryset.filter(property_type=property_type)
        
        # Status filter
        prop_status = self.request.query_params.get('status', None)
        if prop_status:
            queryset = queryset.filter(status=prop_status)
        
        # Sale/Rent filter
        is_for_sale = self.request.query_params.get('is_for_sale', None)
        if is_for_sale is not None:
            queryset = queryset.filter(is_for_sale=is_for_sale.lower() == 'true')
        
        is_for_rent = self.request.query_params.get('is_for_rent', None)
        if is_for_rent is not None:
            queryset = queryset.filter(is_for_rent=is_for_rent.lower() == 'true')
        
        # Location filters
        city = self.request.query_params.get('city', None)
        if city:
            queryset = queryset.filter(city__icontains=city)
        
        country = self.request.query_params.get('country', None)
        if country:
            queryset = queryset.filter(country__icontains=country)
        
        # Featured filter
        featured = self.request.query_params.get('featured', None)
        if featured is not None:
            queryset = queryset.filter(featured=featured.lower() == 'true')
        
        # Bedroom filter
        bedrooms = self.request.query_params.get('bedrooms', None)
        if bedrooms:
            try:
                queryset = queryset.filter(bedrooms=int(bedrooms))
            except ValueError:
                pass
        
        min_bedrooms = self.request.query_params.get('min_bedrooms', None)
        if min_bedrooms:
            try:
                queryset = queryset.filter(bedrooms__gte=int(min_bedrooms))
            except ValueError:
                pass
        
        # Bathroom filter
        min_bathrooms = self.request.query_params.get('min_bathrooms', None)
        if min_bathrooms:
            try:
                queryset = queryset.filter(bathrooms__gte=int(min_bathrooms))
            except ValueError:
                pass
        
        # Price range filters
        min_price = self.request.query_params.get('min_price', None)
        if min_price:
            try:
                queryset = queryset.filter(price__gte=float(min_price))
            except ValueError:
                pass
        
        max_price = self.request.query_params.get('max_price', None)
        if max_price:
            try:
                queryset = queryset.filter(price__lte=float(max_price))
            except ValueError:
                pass
        
        # Guest capacity filter
        min_guests = self.request.query_params.get('min_guests', None)
        if min_guests:
            try:
                queryset = queryset.filter(max_guests__gte=int(min_guests))
            except ValueError:
                pass
        
        return queryset
    
    def get_serializer_class(self):
        if self.action == 'list':
            return PropertyListSerializer
        return PropertySerializer
    
    @action(detail=False, methods=['get'])
    def featured(self, request):
        """Get featured properties"""
        featured_properties = self.get_queryset().filter(featured=True)
        serializer = PropertyListSerializer(featured_properties, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def search(self, request):
        """Advanced search with multiple criteria"""
        queryset = self.get_queryset()
        
        # Get search query
        query = request.query_params.get('q', None)
        if query:
            queryset = queryset.filter(
                Q(title__icontains=query) |
                Q(description__icontains=query) |
                Q(city__icontains=query) |
                Q(address__icontains=query)
            )
        
        serializer = PropertyListSerializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_location(self, request):
        """Get properties grouped by location"""
        city = request.query_params.get('city', None)
        if not city:
            return Response(
                {'error': 'City parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        properties = self.get_queryset().filter(city__iexact=city)
        serializer = PropertyListSerializer(properties, many=True)
        return Response(serializer.data)
