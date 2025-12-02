from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Contact, ViewingRequest
from .serializers import (
    ContactSerializer,
    ViewingRequestSerializer,
    ViewingRequestCreateSerializer
)


class ContactViewSet(viewsets.ModelViewSet):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    
    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        """Mark a contact as read"""
        contact = self.get_object()
        contact.is_read = True
        contact.save()
        return Response({'success': True, 'is_read': True})


class ViewingRequestViewSet(viewsets.ModelViewSet):
    queryset = ViewingRequest.objects.all()
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ViewingRequestCreateSerializer
        return ViewingRequestSerializer
