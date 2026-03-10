from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PropertyViewSet, proxy_image, property_by_slug, property_by_slug_direct

router = DefaultRouter()
router.register(r'', PropertyViewSet)

# Slug routes must come before router so /api/properties/<slug>/ is not caught by viewset detail
urlpatterns = [
    path('slug/<slug:slug>/', property_by_slug, name='property_by_slug'),
    path('<slug:slug>/', property_by_slug_direct, name='property_by_slug_direct'),
    path('', include(router.urls)),
    path('images/<path:image_path>', proxy_image, name='proxy_image'),
]
