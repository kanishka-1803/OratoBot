from django.contrib import admin
from .models import (
    UserProfile, Achievement, PracticeSession,
    GroupDiscussion, GDParticipant, DailyChallenge, ChallengeAttempt
)

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'level', 'experience_points', 'streak_days', 'total_sessions')
    search_fields = ('user__username', 'user__email')
    list_filter = ('level',)

@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ('user', 'badge_type', 'earned_date')
    search_fields = ('user__username',)
    list_filter = ('badge_type', 'earned_date')

@admin.register(PracticeSession)
class PracticeSessionAdmin(admin.ModelAdmin):
    list_display = ('user', 'mode', 'overall_score', 'duration_seconds', 'created_at')
    search_fields = ('user__username', 'topic')
    list_filter = ('mode', 'created_at')

@admin.register(GroupDiscussion)
class GroupDiscussionAdmin(admin.ModelAdmin):
    list_display = ('topic', 'status', 'max_participants', 'created_at')
    list_filter = ('status', 'category')

@admin.register(GDParticipant)
class GDParticipantAdmin(admin.ModelAdmin):
    list_display = ('user', 'gd', 'overall_score', 'contributions')
    search_fields = ('user__username',)

@admin.register(DailyChallenge)
class DailyChallengeAdmin(admin.ModelAdmin):
    list_display = ('date', 'topic', 'difficulty')
    list_filter = ('difficulty', 'date')

@admin.register(ChallengeAttempt)
class ChallengeAttemptAdmin(admin.ModelAdmin):
    list_display = ('user', 'challenge', 'score', 'completed', 'attempted_at')
    list_filter = ('completed', 'attempted_at')

