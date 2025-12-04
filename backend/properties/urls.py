from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PropertyViewSet, HeroImageViewSet, proxy_image

router = DefaultRouter()
router.register(r'', PropertyViewSet)
router.register(r'hero-images', HeroImageViewSet, basename='hero-image')

urlpatterns = [
    path('', include(router.urls)),
    path('images/<path:image_path>', proxy_image, name='proxy_image'),
]
