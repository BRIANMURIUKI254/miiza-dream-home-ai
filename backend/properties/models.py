from django.db import models
from django.core.validators import MinValueValidator
from config.firebase_storage_backend import FirebaseStorage


class Property(models.Model):
    PROPERTY_TYPE_CHOICES = [
        ('apartment', 'Apartment'),
        ('house', 'House'),
        ('airbnb', 'Airbnb'),
        ('commercial', 'Commercial'),
        ('office', 'Office'),
        ('traditional_home', 'Traditional Home'),
    ]
    
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('sold', 'Sold'),
        ('rented', 'Rented'),
        ('pending', 'Pending'),
        ('development', 'Development'),
    ]
    
    CURRENCY_CHOICES = [
        ('KSH', 'Kenyan Shilling'),
        ('USD', 'US Dollar'),
        ('EUR', 'Euro'),
        ('GBP', 'British Pound'),
    ]
    
    title = models.CharField(max_length=200)
    description = models.TextField()
    property_type = models.CharField(max_length=20, choices=PROPERTY_TYPE_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    
    # Location
    address = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100, blank=True)
    zip_code = models.CharField(max_length=20, blank=True)
    country = models.CharField(max_length=100, default='Kenya')
    
    # Property details
    bedrooms = models.IntegerField(validators=[MinValueValidator(0)])
    bathrooms = models.IntegerField(validators=[MinValueValidator(0)])
    square_feet = models.IntegerField(validators=[MinValueValidator(0)], blank=True, null=True)
    max_guests = models.IntegerField(validators=[MinValueValidator(1)], default=2, help_text="Maximum number of guests")
    
    # Pricing
    price = models.DecimalField(max_digits=12, decimal_places=2, validators=[MinValueValidator(0)], help_text="Sale price or base price")
    rental_price_per_night = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)], null=True, blank=True, help_text="Nightly rental rate")
    currency = models.CharField(max_length=3, choices=CURRENCY_CHOICES, default='KSH')
    is_for_sale = models.BooleanField(default=True)
    is_for_rent = models.BooleanField(default=False)
    
    # Amenities (stored as JSON)
    amenities = models.JSONField(default=list, blank=True, help_text="List of amenities like ['WiFi', 'Pool', 'Parking']")
    
    # Images - Using Firebase Storage
    main_image = models.ImageField(
        upload_to='properties/',
        storage=FirebaseStorage(location='properties'),
        blank=True,
        null=True
    )
    
    # Metadata
    featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = 'Properties'
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title
    
    def get_display_price(self):
        """Return formatted price string for frontend"""
        if self.is_for_rent and self.rental_price_per_night:
            return f"{self.currency} {self.rental_price_per_night:.0f} /night"
        return f"{self.currency} {self.price:.0f}"
    
    def get_price_range_category(self):
        """Categorize property by price for filtering"""
        price_ksh = self.price if self.currency == 'KSH' else self.price * 130  # Rough conversion
        if price_ksh < 10000000:
            return "under_10m"
        elif price_ksh < 25000000:
            return "10_25m"
        elif price_ksh < 50000000:
            return "25_50m"
        else:
            return "50m_plus"


class PropertyImage(models.Model):
    property = models.ForeignKey(Property, related_name='images', on_delete=models.CASCADE)
    image = models.ImageField(
        upload_to='properties/images/',
        storage=FirebaseStorage(location='properties/images')
    )
    alt_text = models.CharField(max_length=200, blank=True)
    order = models.IntegerField(default=0)
    
    class Meta:
        ordering = ['order']
    
    def __str__(self):
        return f"Image for {self.property.title}"


class HeroImage(models.Model):
    """Model for hero section images that can be managed from the backend"""
    image = models.ImageField(
        upload_to='hero/',
        storage=FirebaseStorage(location='hero'),
        help_text="Hero section image"
    )
    alt_text = models.CharField(
        max_length=200,
        blank=True,
        help_text="Alt text for accessibility"
    )
    order = models.IntegerField(
        default=0,
        help_text="Display order (lower numbers appear first)"
    )
    is_active = models.BooleanField(
        default=True,
        help_text="Whether this image should be displayed"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['order', 'created_at']
        verbose_name = 'Hero Image'
        verbose_name_plural = 'Hero Images'
    
    def __str__(self):
        return f"Hero Image {self.id} - Order {self.order}"
