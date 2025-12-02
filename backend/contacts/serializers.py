from rest_framework import serializers
from .models import Contact, ViewingRequest
import uuid


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contact
        fields = ['id', 'name', 'email', 'phone', 'subject', 'message', 'property', 'created_at']
        read_only_fields = ['created_at']


class ViewingRequestSerializer(serializers.ModelSerializer):
    contact = ContactSerializer(read_only=True)
    property_title = serializers.CharField(source='property.title', read_only=True)
    
    class Meta:
        model = ViewingRequest
        fields = [
            'id', 'contact', 'property', 'property_title',
            'preferred_date', 'preferred_time', 'message',
            'status', 'reference_number', 'created_at'
        ]
        read_only_fields = ['status', 'reference_number', 'created_at']
    
    def create(self, validated_data):
        # Generate reference number
        validated_data['reference_number'] = f"VW-{uuid.uuid4().hex[:8].upper()}"
        return super().create(validated_data)


class ViewingRequestCreateSerializer(serializers.ModelSerializer):
    # Include contact fields for creation
    name = serializers.CharField(write_only=True)
    email = serializers.EmailField(write_only=True)
    phone = serializers.CharField(write_only=True, required=False, allow_blank=True)
    
    class Meta:
        model = ViewingRequest
        fields = [
            'property', 'preferred_date', 'preferred_time',
            'message', 'name', 'email', 'phone'
        ]
    
    def create(self, validated_data):
        name = validated_data.pop('name')
        email = validated_data.pop('email')
        phone = validated_data.pop('phone', '')
        
        # Create or get contact
        contact, _ = Contact.objects.get_or_create(
            email=email,
            defaults={'name': name, 'phone': phone, 'subject': 'viewing'}
        )
        
        # Generate reference number
        validated_data['contact'] = contact
        validated_data['reference_number'] = f"VW-{uuid.uuid4().hex[:8].upper()}"
        
        return super().create(validated_data)
