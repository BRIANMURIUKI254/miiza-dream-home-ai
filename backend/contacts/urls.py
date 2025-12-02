from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ContactViewSet, ViewingRequestViewSet

router = DefaultRouter()
router.register(r'contacts', ContactViewSet)
router.register(r'viewing-requests', ViewingRequestViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
