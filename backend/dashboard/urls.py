from django.urls import path
from .views import (
    dashboard_login,
    dashboard_logout,
    get_current_user,
    dashboard_stats,
    property_analytics,
    recent_activity,
    top_performers,
    create_property,
    update_property,
    create_agent,
    update_agent,
    delete_agent,
)

urlpatterns = [
    path('login/', dashboard_login, name='dashboard-login'),
    path('logout/', dashboard_logout, name='dashboard-logout'),
    path('user/', get_current_user, name='current-user'),
    path('stats/', dashboard_stats, name='dashboard-stats'),
    path('analytics/', property_analytics, name='property-analytics'),
    path('activity/', recent_activity, name='recent-activity'),
    path('top-performers/', top_performers, name='top-performers'),
    path('properties/create/', create_property, name='create-property'),
    path('properties/<int:property_id>/update/', update_property, name='update-property'),
    path('agents/create/', create_agent, name='create-agent'),
    path('agents/<int:agent_id>/update/', update_agent, name='update-agent'),
    path('agents/<int:agent_id>/delete/', delete_agent, name='delete-agent'),
]

