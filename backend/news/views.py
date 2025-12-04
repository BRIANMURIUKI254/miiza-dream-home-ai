from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.pagination import PageNumberPagination
from django.shortcuts import get_object_or_404
from django.db.models import Q
from .models import Article
from .serializers import ArticleSerializer, ArticleListSerializer


class ArticlePagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100


class ArticleViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Article model.
    Provides list, retrieve, create, update, and delete operations.
    """
    queryset = Article.objects.all()
    pagination_class = ArticlePagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'content', 'excerpt', 'tags', 'author']
    ordering_fields = ['created_at', 'updated_at', 'title']
    ordering = ['-created_at']
    lookup_field = 'slug'
    
    def get_queryset(self):
        queryset = Article.objects.all()
        
        # Filter by published status (default: only published for public)
        published = self.request.query_params.get('published', None)
        if published is not None:
            queryset = queryset.filter(published=published.lower() == 'true')
        elif not self.request.user.is_staff:
            # Non-staff users only see published articles
            queryset = queryset.filter(published=True)
        
        # Filter by category
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category=category)
        
        # Filter by tags (comma-separated)
        tags = self.request.query_params.get('tags', None)
        if tags:
            tag_list = [tag.strip() for tag in tags.split(',')]
            queryset = queryset.filter(
                Q(tags__icontains=tag_list[0])
            )
            for tag in tag_list[1:]:
                queryset = queryset.filter(tags__icontains=tag)
        
        return queryset
    
    def get_serializer_class(self):
        if self.action == 'list':
            return ArticleListSerializer
        return ArticleSerializer
    
    def get_permissions(self):
        """
        Instantiates and returns the list of permissions that this view requires.
        """
        if self.action in ['list', 'retrieve', 'latest']:
            permission_classes = [AllowAny]
        elif self.action == 'create':
            permission_classes = [IsAuthenticated, IsAdminUser]
        else:
            permission_classes = [IsAuthenticated, IsAdminUser]
        return [permission() for permission in permission_classes]
    
    def get_object(self):
        """Get article by slug, with permission check"""
        obj = super().get_object()
        
        # Non-staff users can only see published articles
        if not self.request.user.is_staff and not obj.published:
            from django.http import Http404
            raise Http404
        
        return obj
    
    @action(detail=False, methods=['get'])
    def latest(self, request):
        """Get latest 5 published articles"""
        articles = Article.objects.filter(published=True).order_by('-created_at')[:5]
        serializer = ArticleListSerializer(articles, many=True, context={'request': request})
        return Response(serializer.data)
