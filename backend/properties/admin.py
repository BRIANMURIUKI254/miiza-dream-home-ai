from django.contrib import admin
from .models import Property, PropertyImage


class PropertyImageInline(admin.TabularInline):
    model = PropertyImage
    extra = 1


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = ['title', 'property_type', 'status', 'city', 'price', 'rental_price_per_night', 'is_for_sale', 'is_for_rent', 'featured', 'created_at']
    list_filter = ['property_type', 'status', 'featured', 'is_for_sale', 'is_for_rent', 'city', 'currency']
    search_fields = ['title', 'description', 'address', 'city', 'country']
    inlines = [PropertyImageInline]
    readonly_fields = ['created_at', 'updated_at']
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'description', 'property_type', 'status', 'featured')
        }),
        ('Location', {
            'fields': ('address', 'city', 'state', 'zip_code', 'country')
        }),
        ('Property Details', {
            'fields': ('bedrooms', 'bathrooms', 'square_feet', 'max_guests', 'amenities')
        }),
        ('Pricing', {
            'fields': ('price', 'rental_price_per_night', 'currency', 'is_for_sale', 'is_for_rent')
        }),
        ('Images', {
            'fields': ('main_image',)
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
