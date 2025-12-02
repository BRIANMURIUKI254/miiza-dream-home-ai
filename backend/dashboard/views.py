from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.db.models import Count, Sum, Avg, Min, Max, Q
from django.utils import timezone
from datetime import timedelta
from properties.models import Property, PropertyImage
from contacts.models import Contact, ViewingRequest
from accounts.models import User, Agent


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def dashboard_login(request):
    """Login endpoint for dashboard"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response(
            {'error': 'Username and password are required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    user = authenticate(request, username=username, password=password)
    
    if user is None:
        return Response(
            {'error': 'Invalid username or password'},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    if not (user.is_staff or user.is_superuser):
        return Response(
            {'error': 'You must be a staff member to access the dashboard'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    login(request, user)
    
    return Response({
        'success': True,
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'is_staff': user.is_staff,
            'is_superuser': user.is_superuser,
        }
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def dashboard_logout(request):
    """Logout endpoint for dashboard"""
    logout(request)
    return Response({'success': True})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_user(request):
    """Get current authenticated user"""
    if not (request.user.is_staff or request.user.is_superuser):
        return Response(
            {'error': 'You must be a staff member'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    return Response({
        'id': request.user.id,
        'username': request.user.username,
        'email': request.user.email,
        'first_name': request.user.first_name,
        'last_name': request.user.last_name,
        'is_staff': request.user.is_staff,
        'is_superuser': request.user.is_superuser,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """Get overall dashboard statistics"""
    # Check if user is staff or superuser
    if not (request.user.is_staff or request.user.is_superuser):
        return Response(
            {'error': 'You must be a staff member to access this endpoint'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    total_properties = Property.objects.count()
    available_properties = Property.objects.filter(status='available').count()
    sold_properties = Property.objects.filter(status='sold').count()
    rented_properties = Property.objects.filter(status='rented').count()
    featured_properties = Property.objects.filter(featured=True).count()
    
    total_contacts = Contact.objects.count()
    pending_viewings = ViewingRequest.objects.filter(status='pending').count()
    confirmed_viewings = ViewingRequest.objects.filter(status='confirmed').count()
    
    total_agents = Agent.objects.count()
    total_users = User.objects.count()
    
    # Revenue calculations
    total_sale_value = Property.objects.filter(
        is_for_sale=True, status='sold'
    ).aggregate(total=Sum('price'))['total'] or 0
    
    monthly_rental_revenue = Property.objects.filter(
        is_for_rent=True, status='rented'
    ).aggregate(total=Sum('rental_price_per_night'))['total'] or 0
    
    # Time-based stats
    this_month = timezone.now().replace(day=1)
    properties_this_month = Property.objects.filter(
        created_at__gte=this_month
    ).count()
    
    contacts_this_month = Contact.objects.filter(
        created_at__gte=this_month
    ).count()
    
    # Growth calculation
    last_month = this_month - timedelta(days=30)
    properties_last_month = Property.objects.filter(
        created_at__gte=last_month,
        created_at__lt=this_month
    ).count()
    
    property_growth = ((properties_this_month - properties_last_month) / 
                      max(properties_last_month, 1)) * 100 if properties_last_month > 0 else 0
    
    return Response({
        'properties': {
            'total': total_properties,
            'available': available_properties,
            'sold': sold_properties,
            'rented': rented_properties,
            'featured': featured_properties,
            'this_month': properties_this_month,
            'growth_percentage': round(property_growth, 2)
        },
        'contacts': {
            'total': total_contacts,
            'this_month': contacts_this_month,
            'pending_viewings': pending_viewings,
            'confirmed_viewings': confirmed_viewings
        },
        'users': {
            'total': total_users,
            'agents': total_agents
        },
        'revenue': {
            'total_sales': float(total_sale_value),
            'monthly_rentals': float(monthly_rental_revenue)
        }
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def property_analytics(request):
    """Get property analytics data"""
    # Check if user is staff or superuser
    if not (request.user.is_staff or request.user.is_superuser):
        return Response(
            {'error': 'You must be a staff member to access this endpoint'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Property type distribution
    property_types = Property.objects.values('property_type').annotate(
        count=Count('id')
    ).order_by('-count')
    
    # Status distribution
    status_distribution = Property.objects.values('status').annotate(
        count=Count('id')
    )
    
    # Properties by city
    properties_by_city = Property.objects.values('city').annotate(
        count=Count('id')
    ).order_by('-count')[:10]
    
    # Properties by country
    properties_by_country = Property.objects.values('country').annotate(
        count=Count('id')
    ).order_by('-count')
    
    # Price statistics
    price_stats = Property.objects.aggregate(
        avg_price=Avg('price'),
        min_price=Min('price'),
        max_price=Max('price')
    )
    
    # Monthly property creation trend (last 12 months)
    monthly_trend = []
    for i in range(11, -1, -1):
        month_start = (timezone.now() - timedelta(days=30*i)).replace(day=1)
        if month_start.day != 1:
            month_start = month_start.replace(day=1)
        try:
            month_end = (month_start + timedelta(days=32)).replace(day=1)
        except:
            month_end = month_start + timedelta(days=32)
        count = Property.objects.filter(
            created_at__gte=month_start,
            created_at__lt=month_end
        ).count()
        monthly_trend.append({
            'month': month_start.strftime('%Y-%m'),
            'count': count
        })
    
    return Response({
        'property_types': list(property_types),
        'status_distribution': list(status_distribution),
        'by_city': list(properties_by_city),
        'by_country': list(properties_by_country),
        'price_stats': {
            'avg_price': float(price_stats['avg_price'] or 0),
            'min_price': float(price_stats['min_price'] or 0),
            'max_price': float(price_stats['max_price'] or 0),
        },
        'monthly_trend': monthly_trend
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recent_activity(request):
    """Get recent activity feed"""
    # Check if user is staff or superuser
    if not (request.user.is_staff or request.user.is_superuser):
        return Response(
            {'error': 'You must be a staff member to access this endpoint'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    recent_properties = Property.objects.order_by('-created_at')[:10]
    recent_contacts = Contact.objects.order_by('-created_at')[:10]
    recent_viewings = ViewingRequest.objects.select_related('property').order_by('-created_at')[:10]
    
    return Response({
        'properties': [
            {
                'id': p.id,
                'title': p.title,
                'city': p.city,
                'status': p.status,
                'created_at': p.created_at.isoformat()
            } for p in recent_properties
        ],
        'contacts': [
            {
                'id': c.id,
                'name': c.name,
                'email': c.email,
                'subject': c.subject,
                'created_at': c.created_at.isoformat()
            } for c in recent_contacts
        ],
        'viewings': [
            {
                'id': v.id,
                'property_title': v.property.title if v.property else 'N/A',
                'preferred_date': str(v.preferred_date) if v.preferred_date else None,
                'status': v.status,
                'created_at': v.created_at.isoformat()
            } for v in recent_viewings
        ]
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def top_performers(request):
    """Get top performing properties and agents"""
    # Check if user is staff or superuser
    if not (request.user.is_staff or request.user.is_superuser):
        return Response(
            {'error': 'You must be a staff member to access this endpoint'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Top featured properties
    top_properties = Property.objects.filter(
        featured=True
    ).order_by('-created_at')[:5]
    
    # Top agents by property count (if agent relationship exists)
    # For now, we'll return all agents
    top_agents = Agent.objects.all()[:5]
    
    return Response({
        'top_properties': [
            {
                'id': p.id,
                'title': p.title,
                'city': p.city,
                'price': float(p.price),
                'status': p.status
            } for p in top_properties
        ],
        'top_agents': [
            {
                'id': a.id,
                'name': f"{a.user.first_name} {a.user.last_name}" if a.user.first_name or a.user.last_name else a.user.username,
                'email': a.user.email,
                'specialization': a.specialization
            } for a in top_agents
        ]
    })


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_property(request, property_id):
    """Update an existing property"""
    if not (request.user.is_staff or request.user.is_superuser):
        return Response(
            {'error': 'You must be a staff member to update properties'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        property_obj = Property.objects.get(id=property_id)
        
        # Update property fields
        if 'title' in request.data:
            property_obj.title = request.data.get('title')
        if 'description' in request.data:
            property_obj.description = request.data.get('description', '')
        if 'property_type' in request.data:
            property_obj.property_type = request.data.get('property_type')
        if 'status' in request.data:
            property_obj.status = request.data.get('status')
        if 'address' in request.data:
            property_obj.address = request.data.get('address')
        if 'city' in request.data:
            property_obj.city = request.data.get('city')
        if 'state' in request.data:
            property_obj.state = request.data.get('state', '')
        if 'zip_code' in request.data:
            property_obj.zip_code = request.data.get('zip_code', '')
        if 'country' in request.data:
            property_obj.country = request.data.get('country', 'Kenya')
        if 'bedrooms' in request.data:
            property_obj.bedrooms = int(request.data.get('bedrooms', 0))
        if 'bathrooms' in request.data:
            property_obj.bathrooms = int(request.data.get('bathrooms', 0))
        if 'square_feet' in request.data:
            square_feet = request.data.get('square_feet')
            property_obj.square_feet = int(square_feet) if square_feet else None
        if 'max_guests' in request.data:
            property_obj.max_guests = int(request.data.get('max_guests', 2))
        if 'price' in request.data:
            property_obj.price = float(request.data.get('price', 0))
        if 'rental_price_per_night' in request.data:
            rental_price = request.data.get('rental_price_per_night')
            property_obj.rental_price_per_night = float(rental_price) if rental_price else None
        if 'currency' in request.data:
            property_obj.currency = request.data.get('currency', 'KSH')
        if 'is_for_sale' in request.data:
            property_obj.is_for_sale = request.data.get('is_for_sale', 'true').lower() == 'true'
        if 'is_for_rent' in request.data:
            property_obj.is_for_rent = request.data.get('is_for_rent', 'false').lower() == 'true'
        if 'featured' in request.data:
            property_obj.featured = request.data.get('featured', 'false').lower() == 'true'
        
        # Handle amenities
        if 'amenities' in request.data:
            amenities = []
            if hasattr(request.data, 'getlist'):
                amenities = request.data.getlist('amenities')
            else:
                amenities_data = request.data.get('amenities', [])
                if isinstance(amenities_data, list):
                    amenities = amenities_data
                elif isinstance(amenities_data, str):
                    import json
                    try:
                        amenities = json.loads(amenities_data)
                    except:
                        amenities = [amenities_data] if amenities_data else []
            property_obj.amenities = amenities
        
        # Handle main image
        main_image = request.FILES.get('main_image')
        if main_image:
            property_obj.main_image = main_image
        
        property_obj.save()
        
        # Handle additional images
        images = request.FILES.getlist('images')
        for index, image in enumerate(images):
            PropertyImage.objects.create(
                property=property_obj,
                image=image,
                alt_text=f"{property_obj.title} - Image {index + 1}",
                order=PropertyImage.objects.filter(property=property_obj).count()
            )
        
        # Return updated property
        from properties.serializers import PropertySerializer
        serializer = PropertySerializer(property_obj)
        
        return Response({
            'success': True,
            'property': serializer.data
        })
        
    except Property.DoesNotExist:
        return Response(
            {'error': 'Property not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_property(request):
    """Create a new property with images"""
    if not (request.user.is_staff or request.user.is_superuser):
        return Response(
            {'error': 'You must be a staff member to create properties'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        # Extract property data
        property_data = {
            'title': request.data.get('title'),
            'description': request.data.get('description', ''),
            'property_type': request.data.get('property_type'),
            'status': request.data.get('status', 'available'),
            'address': request.data.get('address'),
            'city': request.data.get('city'),
            'state': request.data.get('state', ''),
            'zip_code': request.data.get('zip_code', ''),
            'country': request.data.get('country', 'Kenya'),
            'bedrooms': int(request.data.get('bedrooms', 0)),
            'bathrooms': int(request.data.get('bathrooms', 0)),
            'square_feet': int(request.data.get('square_feet', 0)) if request.data.get('square_feet') else None,
            'max_guests': int(request.data.get('max_guests', 2)),
            'price': float(request.data.get('price', 0)),
            'rental_price_per_night': float(request.data.get('rental_price_per_night', 0)) if request.data.get('rental_price_per_night') else None,
            'currency': request.data.get('currency', 'KSH'),
            'is_for_sale': request.data.get('is_for_sale', 'true').lower() == 'true',
            'is_for_rent': request.data.get('is_for_rent', 'false').lower() == 'true',
            'featured': request.data.get('featured', 'false').lower() == 'true',
        }
        
        # Handle amenities - FormData sends them as multiple fields with same name
        amenities = []
        if 'amenities' in request.data:
            # Django QueryDict has getlist method for multiple values
            if hasattr(request.data, 'getlist'):
                amenities = request.data.getlist('amenities')
            else:
                amenities_data = request.data.get('amenities', [])
                if isinstance(amenities_data, list):
                    amenities = amenities_data
                elif isinstance(amenities_data, str):
                    import json
                    try:
                        amenities = json.loads(amenities_data)
                    except:
                        amenities = [amenities_data] if amenities_data else []
        
        property_data['amenities'] = amenities
        
        # Handle main image
        main_image = request.FILES.get('main_image')
        if main_image:
            property_data['main_image'] = main_image
        
        # Create property
        property_obj = Property.objects.create(**property_data)
        
        # Handle multiple images
        images = request.FILES.getlist('images')
        for index, image in enumerate(images):
            PropertyImage.objects.create(
                property=property_obj,
                image=image,
                alt_text=f"{property_obj.title} - Image {index + 1}",
                order=index
            )
        
        # Return created property
        from properties.serializers import PropertySerializer
        serializer = PropertySerializer(property_obj)
        
        return Response({
            'success': True,
            'property': serializer.data
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_agent(request):
    """Create a new agent"""
    if not (request.user.is_staff or request.user.is_superuser):
        return Response(
            {'error': 'You must be a staff member to create agents'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        from django.contrib.auth import get_user_model
        User = get_user_model()
        
        # Create user first
        user_data = {
            'username': request.data.get('username'),
            'email': request.data.get('email'),
            'first_name': request.data.get('first_name', ''),
            'last_name': request.data.get('last_name', ''),
            'phone_number': request.data.get('phone_number', ''),
            'is_agent': True,
        }
        
        password = request.data.get('password')
        if not password:
            return Response(
                {'error': 'Password is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if user already exists
        if User.objects.filter(username=user_data['username']).exists():
            return Response(
                {'error': 'Username already exists'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if User.objects.filter(email=user_data['email']).exists():
            return Response(
                {'error': 'Email already exists'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create user
        user = User.objects.create_user(
            password=password,
            **user_data
        )
        
        # Create agent profile
        agent = Agent.objects.create(
            user=user,
            license_number=request.data.get('license_number', ''),
            years_experience=int(request.data.get('years_experience', 0)),
            specialization=request.data.get('specialization', ''),
        )
        
        from accounts.serializers import AgentSerializer
        serializer = AgentSerializer(agent)
        
        return Response({
            'success': True,
            'agent': serializer.data
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_agent(request, agent_id):
    """Update an existing agent"""
    if not (request.user.is_staff or request.user.is_superuser):
        return Response(
            {'error': 'You must be a staff member to update agents'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        agent = Agent.objects.get(id=agent_id)
        user = agent.user
        
        # Update user fields
        if 'email' in request.data:
            user.email = request.data['email']
        if 'first_name' in request.data:
            user.first_name = request.data.get('first_name', '')
        if 'last_name' in request.data:
            user.last_name = request.data.get('last_name', '')
        if 'phone_number' in request.data:
            user.phone_number = request.data.get('phone_number', '')
        user.save()
        
        # Update agent fields
        if 'license_number' in request.data:
            agent.license_number = request.data.get('license_number', '')
        if 'years_experience' in request.data:
            agent.years_experience = int(request.data.get('years_experience', 0))
        if 'specialization' in request.data:
            agent.specialization = request.data.get('specialization', '')
        agent.save()
        
        from accounts.serializers import AgentSerializer
        serializer = AgentSerializer(agent)
        
        return Response({
            'success': True,
            'agent': serializer.data
        })
        
    except Agent.DoesNotExist:
        return Response(
            {'error': 'Agent not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_agent(request, agent_id):
    """Delete an agent"""
    if not (request.user.is_staff or request.user.is_superuser):
        return Response(
            {'error': 'You must be a staff member to delete agents'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        agent = Agent.objects.get(id=agent_id)
        user = agent.user
        agent.delete()
        user.delete()  # Also delete the associated user
        
        return Response({'success': True})
        
    except Agent.DoesNotExist:
        return Response(
            {'error': 'Agent not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
