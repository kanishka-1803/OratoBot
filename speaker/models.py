from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
# Create your models here.

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    bio = models.TextField(blank=True, null=True)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    experience_points = models.IntegerField(default=0)
    level = models.CharField(max_length=20, default='Beginner')
    streak_days = models.IntegerField(default=0)
    last_practice_date = models.DateField(null=True, blank=True)
    total_sessions = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.level}"
    
    def add_xp(self, points):
        self.experience_points += points
        self.update_level()
        self.save()
    
    def update_level(self):
        if self.experience_points >= 5000:
            self.level = 'Pro Speaker'
        elif self.experience_points >= 2000:
            self.level = 'Advanced'
        elif self.experience_points >= 500:
            self.level = 'Intermediate'
        else:
            self.level = 'Beginner'
    
    def update_streak(self):
        today = timezone.now().date()
        if self.last_practice_date:
            days_diff = (today - self.last_practice_date).days
            if days_diff == 1:
                self.streak_days += 1
            elif days_diff > 1:
                self.streak_days = 1
        else:
            self.streak_days = 1
        self.last_practice_date = today
        self.save()


class Achievement(models.Model):
    BADGE_CHOICES = [
        ('no_filler', 'No-Filler Champion'),
        ('confident', 'Confident Speaker'),
        ('eye_contact', 'Eye-Contact Master'),
        ('speed', 'Perfect Pace'),
        ('vocabulary', 'Word Wizard'),
        ('streak_7', '7-Day Streak'),
        ('streak_30', '30-Day Streak'),
        ('first_gd', 'First GD Participant'),
        ('gd_leader', 'GD Leader'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='achievements')
    badge_type = models.CharField(max_length=20, choices=BADGE_CHOICES)
    earned_date = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'badge_type')
    
    def __str__(self):
        return f"{self.user.username} - {self.get_badge_type_display()}"


class PracticeSession(models.Model):
    MODE_CHOICES = [
        ('mirror', 'Mirror Mode'),
        ('topic', 'Topic Challenge'),
        ('interview', 'Interview Mode'),
        ('builder', 'Speech Builder'),
        ('fear', 'Fear Simulation'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sessions')
    mode = models.CharField(max_length=20, choices=MODE_CHOICES)
    topic = models.CharField(max_length=255, blank=True, null=True)
    duration_seconds = models.IntegerField(default=0)
    
    # Scores
    fluency_score = models.FloatField(default=0.0)
    confidence_score = models.FloatField(default=0.0)
    grammar_score = models.FloatField(default=0.0)
    body_language_score = models.FloatField(default=0.0, null=True, blank=True)
    overall_score = models.FloatField(default=0.0)
    
    # Metrics
    words_per_minute = models.FloatField(default=0.0)
    filler_word_count = models.IntegerField(default=0)
    pause_count = models.IntegerField(default=0)
    
    # Feedback
    strengths = models.TextField(blank=True)
    improvements = models.TextField(blank=True)
    tips = models.TextField(blank=True)
    
    # Metadata
    camera_enabled = models.BooleanField(default=False)
    transcript = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.get_mode_display()} - {self.created_at}"
    
    def calculate_overall_score(self):
        scores = [self.fluency_score, self.confidence_score, self.grammar_score]
        if self.camera_enabled and self.body_language_score:
            scores.append(self.body_language_score)
        self.overall_score = sum(scores) / len(scores)
        self.save()


class GroupDiscussion(models.Model):
    STATUS_CHOICES = [
        ('waiting', 'Waiting for Participants'),
        ('active', 'Active'),
        ('completed', 'Completed'),
    ]
    
    topic = models.CharField(max_length=500)
    category = models.CharField(max_length=50, default='General')
    max_participants = models.IntegerField(default=6)
    duration_minutes = models.IntegerField(default=15)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='waiting')
    created_at = models.DateTimeField(auto_now_add=True)
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return f"GD: {self.topic[:50]} - {self.status}"


class GDParticipant(models.Model):
    gd = models.ForeignKey(GroupDiscussion, on_delete=models.CASCADE, related_name='participants')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='gd_participations')
    
    # Scores
    participation_score = models.FloatField(default=0.0)
    clarity_score = models.FloatField(default=0.0)
    leadership_score = models.FloatField(default=0.0)
    listening_score = models.FloatField(default=0.0)
    overall_score = models.FloatField(default=0.0)
    
    # Metrics
    speaking_time_seconds = models.IntegerField(default=0)
    interruptions = models.IntegerField(default=0)
    contributions = models.IntegerField(default=0)
    
    # Feedback
    strengths = models.TextField(blank=True)
    improvements = models.TextField(blank=True)
    
    joined_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('gd', 'user')
    
    def __str__(self):
        return f"{self.user.username} in {self.gd.topic[:30]}"


class DailyChallenge(models.Model):
    date = models.DateField(unique=True)
    topic = models.CharField(max_length=300)
    difficulty = models.CharField(max_length=20, default='Medium')
    time_limit_seconds = models.IntegerField(default=120)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.date} - {self.topic}"


class ChallengeAttempt(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='challenge_attempts')
    challenge = models.ForeignKey(DailyChallenge, on_delete=models.CASCADE, related_name='attempts')
    score = models.FloatField(default=0.0)
    completed = models.BooleanField(default=False)
    attempted_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'challenge')
    
    def __str__(self):
        return f"{self.user.username} - {self.challenge.date}"
