from django.contrib import admin
from .models import Contact, ViewingRequest


@admin.register(Contact)
class ContactAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'subject', 'property', 'is_read', 'created_at']
    list_filter = ['subject', 'is_read', 'created_at']
    search_fields = ['name', 'email', 'message']
    readonly_fields = ['created_at']
    
    def mark_as_read(self, request, queryset):
        queryset.update(is_read=True)
    mark_as_read.short_description = "Mark selected contacts as read"
    actions = [mark_as_read]


@admin.register(ViewingRequest)
class ViewingRequestAdmin(admin.ModelAdmin):
    list_display = ['property', 'contact', 'preferred_date', 'preferred_time', 'status', 'reference_number', 'created_at']
    list_filter = ['status', 'preferred_date', 'created_at']
    search_fields = ['reference_number', 'contact__name', 'contact__email', 'property__title']
    readonly_fields = ['created_at', 'reference_number']
