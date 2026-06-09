from django.urls import path
from . import views

urlpatterns = [
    # Authentication
    path('', views.index, name='index'),
    path('signup/', views.signup_view, name='signup'),
    path('login/', views.login_view, name='login'),
    path('login.html', views.login_view, name='login_html'),
    path('logout/', views.logout_view, name='logout'),
    
    # Dashboard and Profile
    path('dashboard/', views.dashboard, name='dashboard'),
    path('profile/', views.profile_view, name='profile'),
    path('progress/', views.progress_analytics, name='progress'),
    
    # Practice Modes
    path('practice/mirror/', views.mirror_mode, name='mirror_mode'),
    path('practice/topic/', views.topic_challenge, name='topic_challenge'),
    path('practice/interview/', views.interview_mode, name='interview_mode'),
    path('practice/builder/', views.speech_builder, name='speech_builder'),
    path('practice/fear/', views.fear_simulation, name='fear_simulation'),
    
    # Group Discussion
    path('gd/', views.group_discussion_lobby, name='group_discussion_lobby'),
    path('gd/create/', views.create_gd, name='create_gd'),
    path('gd/<int:gd_id>/join/', views.join_gd, name='join_gd'),
    path('gd/<int:gd_id>/', views.gd_room, name='gd_room'),
    
    # Daily Challenge
    path('challenge/', views.daily_challenge_view, name='daily_challenge'),
    
    # API Endpoints
    path('api/save-session/', views.save_session, name='save_session'),
]