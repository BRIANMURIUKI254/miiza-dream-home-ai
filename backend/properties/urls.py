from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PropertyViewSet, proxy_image, property_by_slug

router = DefaultRouter()
router.register(r'', PropertyViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('slug/<slug:slug>', property_by_slug, name='property_by_slug'),
    path('images/<path:image_path>', proxy_image, name='proxy_image'),
]
