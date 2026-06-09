from cProfile import Profile
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import login, authenticate, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.contrib import messages
from django.http import JsonResponse
from django.utils import timezone
from django.db.models import Avg, Count
from .models import (
    UserProfile, Achievement, PracticeSession, 
    GroupDiscussion, GDParticipant, DailyChallenge, ChallengeAttempt
)
import json
from datetime import datetime, timedelta
import random


def index(request):
    """Landing page"""
    if request.user.is_authenticated:
        return redirect('dashboard')
    return render(request, 'index.html')


def signup_view(request):
    """User registration"""
    if request.user.is_authenticated:
        return redirect('dashboard')
    
    if request.method == 'POST':
        username = request.POST.get('username')
        email = request.POST.get('email')
        password = request.POST.get('password')
        password2 = request.POST.get('password2')
        
        if password != password2:
            messages.error(request, 'Passwords do not match')
            return render(request, 'signup.html')
        
        if User.objects.filter(username=username).exists():
            messages.error(request, 'Username already exists')
            return render(request, 'signup.html')
        
        if User.objects.filter(email=email).exists():
            messages.error(request, 'Email already registered')
            return render(request, 'signup.html')
        
        user = User.objects.create_user(username=username, email=email, password=password)
        UserProfile.objects.create(user=user)
        
        login(request, user)
        messages.success(request, 'Account created successfully!')
        return redirect('dashboard')
    
    return render(request, 'signup.html')


def login_view(request):
    """User login"""
    if request.user.is_authenticated:
        return redirect('dashboard')
    
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        
        user = authenticate(request, username=username, password=password)
        
        if user is not None:
            login(request, user)
            messages.success(request, f'Welcome back, {username}!')
            return redirect('dashboard')
        else:
            messages.error(request, 'Invalid username or password')
    
    return render(request, 'login.html')


@login_required
def logout_view(request):
    """User logout"""
    logout(request)
    messages.success(request, 'Logged out successfully')
    return redirect('index')


# @login_required
# def dashboard(request):
#     """Main dashboard"""
#     profile = request.user.profile
#     recent_sessions = PracticeSession.objects.filter(user=request.user).order_by('-created_at')[:5]
#     achievements = Achievement.objects.filter(user=request.user)
    
#     # Get today's challenge
#     today = timezone.now().date()
#     daily_challenge = DailyChallenge.objects.filter(date=today).first()
#     challenge_completed = False
#     if daily_challenge:
#         challenge_completed = ChallengeAttempt.objects.filter(
#             user=request.user, 
#             challenge=daily_challenge, 
#             completed=True
#         ).exists()
    
#     context = {
#         'profile': profile,
#         'recent_sessions': recent_sessions,
#         'achievements': achievements,
#         'daily_challenge': daily_challenge,
#         'challenge_completed': challenge_completed,
#     }
#     return render(request, 'dashboard.html', context)


# @login_required
# def profile_view(request):
#     """User profile page"""
#     profile = request.user.profile
    
#     # Calculate statistics
#     total_sessions = PracticeSession.objects.filter(user=request.user).count()
#     avg_score = PracticeSession.objects.filter(user=request.user).aggregate(
#         avg=Avg('overall_score')
#     )['avg'] or 0
    
#     achievements = Achievement.objects.filter(user=request.user)
#     recent_sessions = PracticeSession.objects.filter(user=request.user).order_by('-created_at')[:10]
    
#     # Get GD stats
#     gd_participations = GDParticipant.objects.filter(user=request.user).count()
    
#     context = {
#         'profile': profile,
#         'total_sessions': total_sessions,
#         'avg_score': round(avg_score, 2),
#         'achievements': achievements,
#         'recent_sessions': recent_sessions,
#         'gd_participations': gd_participations,
#     }
#     return render(request, 'profile.html', context)

@login_required
def dashboard(request):
    """Main dashboard"""
    # Ensure user has a profile
    profile, created = UserProfile.objects.get_or_create(user=request.user)

    # Recent practice sessions
    recent_sessions = PracticeSession.objects.filter(user=request.user).order_by('-created_at')[:5]

    # Achievements
    achievements = Achievement.objects.filter(user=request.user)

    # Today's challenge
    today = timezone.now().date()
    daily_challenge = DailyChallenge.objects.filter(date=today).first()
    challenge_completed = False
    if daily_challenge:
        challenge_completed = ChallengeAttempt.objects.filter(
            user=request.user,
            challenge=daily_challenge,
            completed=True
        ).exists()

    context = {
        'profile': profile,
        'recent_sessions': recent_sessions,
        'achievements': achievements,
        'daily_challenge': daily_challenge,
        'challenge_completed': challenge_completed,
    }
    return render(request, 'dashboard.html', context)


@login_required
def profile_view(request):
    """User profile page"""
    # Ensure user has a profile
    profile, created = UserProfile.objects.get_or_create(user=request.user)

    # Practice session stats
    total_sessions = PracticeSession.objects.filter(user=request.user).count()
    avg_score = PracticeSession.objects.filter(user=request.user).aggregate(avg=Avg('overall_score'))['avg'] or 0

    # Achievements and recent sessions
    achievements = Achievement.objects.filter(user=request.user)
    recent_sessions = PracticeSession.objects.filter(user=request.user).order_by('-created_at')[:10]

    # GD participation stats
    gd_participations = GDParticipant.objects.filter(user=request.user).count()

    context = {
        'profile': profile,
        'total_sessions': total_sessions,
        'avg_score': round(avg_score, 2),
        'achievements': achievements,
        'recent_sessions': recent_sessions,
        'gd_participations': gd_participations,
    }
    return render(request, 'profile.html', context)

@login_required
def mirror_mode(request):
    """Mirror Mode - Free speaking practice"""
    return render(request, 'modes/mirror_mode.html')


@login_required
def topic_challenge(request):
    """Topic Challenge Mode"""
    topics = [
        "The impact of social media on society",
        "Climate change and individual responsibility",
        "Remote work vs office work",
        "Artificial Intelligence in education",
        "The importance of mental health awareness",
        "Should college education be free?",
        "The role of technology in healthcare",
        "Work-life balance in modern times",
        "The future of renewable energy",
        "Privacy in the digital age"
    ]
    random_topic = random.choice(topics)
    return render(request, 'modes/topic_challenge.html', {'topic': random_topic})


@login_required
def interview_mode(request):
    """Interview Mode - HR questions"""
    interview_questions = [
        "Tell me about yourself",
        "What are your greatest strengths?",
        "What are your weaknesses?",
        "Why do you want to work for our company?",
        "Where do you see yourself in 5 years?",
        "Describe a challenging situation you faced and how you handled it",
        "Why should we hire you?",
        "What motivates you?",
        "How do you handle stress and pressure?",
        "What are your salary expectations?"
    ]
    return render(request, 'modes/interview_mode.html', {'questions': interview_questions})


@login_required
def speech_builder(request):
    """Speech Builder Mode"""
    return render(request, 'modes/speech_builder.html')


@login_required
def fear_simulation(request):
    """Fear Simulation Mode"""
    return render(request, 'modes/fear_simulation.html')


@login_required
def group_discussion_lobby(request):
    """Group Discussion Lobby"""
    active_gds = GroupDiscussion.objects.filter(status='waiting').order_by('-created_at')
    user_gds = GDParticipant.objects.filter(user=request.user).select_related('gd')
    
    context = {
        'active_gds': active_gds,
        'user_gds': user_gds,
    }
    return render(request, 'gd_lobby.html', context)


@login_required
def create_gd(request):
    """Create new Group Discussion"""
    if request.method == 'POST':
        topic = request.POST.get('topic')
        category = request.POST.get('category', 'General')
        max_participants = int(request.POST.get('max_participants', 6))
        
        gd = GroupDiscussion.objects.create(
            topic=topic,
            category=category,
            max_participants=max_participants
        )
        
        # Creator joins automatically
        GDParticipant.objects.create(gd=gd, user=request.user)
        
        messages.success(request, 'Group Discussion created!')
        return redirect('gd_room', gd_id=gd.id)
    
    return render(request, 'create_gd.html')


@login_required
def join_gd(request, gd_id):
    """Join a Group Discussion"""
    gd = get_object_or_404(GroupDiscussion, id=gd_id)
    
    if gd.participants.count() >= gd.max_participants:
        messages.error(request, 'This discussion is full')
        return redirect('group_discussion_lobby')
    
    if GDParticipant.objects.filter(gd=gd, user=request.user).exists():
        return redirect('gd_room', gd_id=gd.id)
    
    GDParticipant.objects.create(gd=gd, user=request.user)
    messages.success(request, 'Joined discussion!')
    return redirect('gd_room', gd_id=gd.id)


@login_required
def gd_room(request, gd_id):
    """Group Discussion Room"""
    gd = get_object_or_404(GroupDiscussion, id=gd_id, user=request.user)
    participant = get_object_or_404(GDParticipant, gd=gd, user=request.user)
    participants = gd.participants.all()
    
    context = {
        'gd': gd,
        'user': request.user,
        'participant': participant,
        'participants': participants,
    }
    return render(request, 'gd_room.html', context)


@login_required
def save_session(request):
    """API endpoint to save practice session"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            
            session = PracticeSession.objects.create(
                user=request.user,
                mode=data.get('mode'),
                topic=data.get('topic', ''),
                duration_seconds=data.get('duration', 0),
                fluency_score=data.get('fluency_score', 0),
                confidence_score=data.get('confidence_score', 0),
                grammar_score=data.get('grammar_score', 0),
                body_language_score=data.get('body_language_score'),
                words_per_minute=data.get('wpm', 0),
                filler_word_count=data.get('filler_count', 0),
                pause_count=data.get('pause_count', 0),
                camera_enabled=data.get('camera_enabled', False),
                transcript=data.get('transcript', ''),
                strengths=data.get('strengths', ''),
                improvements=data.get('improvements', ''),
                tips=data.get('tips', '')
            )
            
            session.calculate_overall_score()
            
            # Update profile
            profile = request.user.profile
            profile.total_sessions += 1
            profile.update_streak()
            
            # Add XP based on score
            xp_earned = int(session.overall_score * 10)
            profile.add_xp(xp_earned)
            
            # Check for achievements
            check_achievements(request.user, session)
            
            return JsonResponse({
                'success': True,
                'session_id': session.id,
                'xp_earned': xp_earned,
                'overall_score': session.overall_score
            })
        
        except Exception as e:
            return JsonResponse({'success': False, 'error': str(e)}, status=400)
    
    return JsonResponse({'success': False, 'error': 'Invalid request'}, status=400)


def check_achievements(user, session):
    """Check and award achievements"""
    profile = user.profile
    
    # No-Filler Champion (0 filler words)
    if session.filler_word_count == 0 and session.duration_seconds > 60:
        Achievement.objects.get_or_create(user=user, badge_type='no_filler')
    
    # Confident Speaker (confidence score > 90)
    if session.confidence_score > 90:
        Achievement.objects.get_or_create(user=user, badge_type='confident')
    
    # Perfect Pace (WPM between 130-150)
    if 130 <= session.words_per_minute <= 150:
        Achievement.objects.get_or_create(user=user, badge_type='speed')
    
    # Streak achievements
    if profile.streak_days >= 7:
        Achievement.objects.get_or_create(user=user, badge_type='streak_7')
    if profile.streak_days >= 30:
        Achievement.objects.get_or_create(user=user, badge_type='streak_30')


@login_required
def progress_analytics(request):
    """Progress and analytics page"""
    sessions = PracticeSession.objects.filter(user=request.user).order_by('created_at')
    
    # Prepare data for charts
    dates = [s.created_at.strftime('%Y-%m-%d') for s in sessions]
    scores = [s.overall_score for s in sessions]
    
    # Mode distribution
    mode_counts = {}
    for session in sessions:
        mode = session.get_mode_display()
        mode_counts[mode] = mode_counts.get(mode, 0) + 1
    
    context = {
        'sessions': sessions,
        'dates': json.dumps(dates),
        'scores': json.dumps(scores),
        'mode_counts': json.dumps(mode_counts),
    }
    return render(request, 'progress.html', context)


@login_required
def daily_challenge_view(request):
    """Daily Challenge"""
    today = timezone.now().date()
    challenge = DailyChallenge.objects.filter(date=today).first()
    
    if not challenge:
        # Create today's challenge if it doesn't exist
        topics = [
            "The importance of continuous learning",
            "How technology is changing communication",
            "The value of teamwork",
            "Overcoming fear of failure",
            "The role of creativity in problem-solving"
        ]
        challenge = DailyChallenge.objects.create(
            date=today,
            topic=random.choice(topics),
            difficulty='Medium'
        )
    
    # Check if user has completed today's challenge
    attempt = ChallengeAttempt.objects.filter(
        user=request.user,
        challenge=challenge
    ).first()
    
    context = {
        'challenge': challenge,
        'attempt': attempt,
    }
    return render(request, 'daily_challenge.html', context)
