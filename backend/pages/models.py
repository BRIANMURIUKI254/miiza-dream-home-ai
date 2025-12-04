from django.db import models
from django.utils.text import slugify


class Page(models.Model):
    """Model for managing static pages like Careers, Articles, Legal Notice"""
    
    PAGE_TYPE_CHOICES = [
        ('careers', 'Careers'),
        ('articles', 'Articles & News'),
        ('legal', 'Legal Notice'),
        ('help_center', 'Help Center'),
        ('faq', 'FAQ'),
        ('forum', 'Forum'),
        ('custom', 'Custom Page'),
    ]
    
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    page_type = models.CharField(max_length=20, choices=PAGE_TYPE_CHOICES, default='custom')
    content = models.TextField(help_text="HTML content supported")
    excerpt = models.TextField(blank=True, help_text="Short description for previews")
    meta_title = models.CharField(max_length=200, blank=True, help_text="SEO meta title")
    meta_description = models.TextField(blank=True, help_text="SEO meta description")
    
    # Publishing
    is_published = models.BooleanField(default=True)
    published_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Ordering
    order = models.IntegerField(default=0, help_text="Order for display in navigation")
    
    class Meta:
        ordering = ['order', 'title']
        verbose_name = 'Page'
        verbose_name_plural = 'Pages'
    
    def __str__(self):
        return self.title
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)
    
    def get_absolute_url(self):
        """Return the URL for this page"""
        return f"/{self.slug}"


class Article(models.Model):
    """Model for individual articles/news items"""
    
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    content = models.TextField(help_text="HTML content supported")
    excerpt = models.TextField(blank=True, help_text="Short description for previews")
    featured_image = models.ImageField(upload_to='articles/', blank=True, null=True)
    
    # Author
    author = models.CharField(max_length=100, blank=True)
    author_email = models.EmailField(blank=True)
    
    # Publishing
    is_published = models.BooleanField(default=True)
    published_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # SEO
    meta_title = models.CharField(max_length=200, blank=True)
    meta_description = models.TextField(blank=True)
    
    # Tags/Categories
    tags = models.CharField(max_length=500, blank=True, help_text="Comma-separated tags")
    category = models.CharField(max_length=100, blank=True)
    
    class Meta:
        ordering = ['-published_at']
        verbose_name = 'Article'
        verbose_name_plural = 'Articles'
    
    def __str__(self):
        return self.title
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)
    
    def get_absolute_url(self):
        """Return the URL for this article"""
        return f"/articles/{self.slug}"
