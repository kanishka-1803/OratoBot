# OratoBot - AI Virtual Public Speaking Trainer

A full-stack web application built with Python Django that helps users improve their public speaking, presentation, interview, and group discussion skills through AI-powered analysis and gamification.

## 🎯 Features

### Practice Modes
- **Mirror Mode**: Free speaking practice with real-time AI feedback
- **Topic Challenge**: Random topics with time limits for spontaneous speaking
- **Interview Mode**: Practice common HR and behavioral interview questions
- **Speech Builder**: Structured speech creation with guided practice
- **Fear Simulation**: Overcome stage fright with simulated pressure scenarios

### Group Discussion
- Join or create live group discussion sessions
- AI moderator manages turn-taking and provides feedback
- Individual performance reports after each session

### Gamification & Progress
- Experience points (XP) and level progression
- Achievement badges (No-Filler Champion, Confident Speaker, etc.)
- Daily practice streaks
- Detailed progress analytics with charts
- Daily challenges

### Analysis Features
- Speech-to-text transcription
- Real-time filler word detection
- Speaking speed (WPM) analysis
- Grammar and vocabulary assessment
- Body language analysis (when camera enabled)
- Confidence scoring

## 🛠️ Tech Stack

**Backend:**
- Python 3.8+
- Django 4.2.7
- SQLite database

**Frontend:**
- HTML5, CSS3, JavaScript (ES6+)
- Web Speech API for speech recognition
- MediaStream API for camera/microphone access
- Chart.js for analytics visualization

## 📋 Installation & Setup

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- A modern web browser (Chrome, Firefox, Edge)

### Step 1: Clone or Download the Project
```bash
cd oratobot
```

### Step 2: Create Virtual Environment (Recommended)
```bash
python -m venv venv

# On Windows:
venv\Scripts\activate

# On macOS/Linux:
source venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Run Database Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### Step 5: Create Superuser (Optional - for admin access)
```bash
python manage.py createsuperuser
```

### Step 6: Run the Development Server
```bash
python manage.py runserver
```

The application will be available at: `http://127.0.0.1:8000/`

## 🚀 Usage

### First Time Setup
1. Navigate to `http://127.0.0.1:8000/`
2. Click "Sign Up" to create a new account
3. Complete the registration form
4. You'll be automatically logged in and redirected to the dashboard

### Practice Sessions
1. From the dashboard, choose any practice mode
2. Grant camera and microphone permissions when prompted
3. Click "Start Practice" to begin
4. Speak naturally and the AI will analyze your performance
5. Click "Stop" to end the session and view your results

### Group Discussions
1. Navigate to "Group Discussion" from the menu
2. Either join an existing discussion or create a new one
3. Wait for other participants to join
4. Follow the AI moderator's guidance during the discussion
5. View your individual performance report at the end

### Progress Tracking
- View your analytics in the "Progress" section
- Check your achievements in your profile
- Complete daily challenges to maintain your streak

## 📁 Project Structure

```
oratobot/
├── manage.py                  # Django management script
├── requirements.txt           # Python dependencies
├── oratobot_project/         # Main project configuration
│   ├── settings.py           # Django settings
│   ├── urls.py               # URL routing
│   └── wsgi.py               # WSGI configuration
├── speaker/                   # Main application
│   ├── models.py             # Database models
│   ├── views.py              # View controllers
│   ├── urls.py               # App URL routing
│   └── admin.py              # Admin configuration
├── templates/                 # HTML templates
│   ├── base.html             # Base template
│   ├── index.html            # Landing page
│   ├── login.html            # Login page
│   ├── signup.html           # Registration page
│   ├── dashboard.html        # Main dashboard
│   ├── profile.html          # User profile
│   ├── progress.html         # Analytics page
│   ├── gd_lobby.html         # GD lobby
│   ├── gd_room.html          # GD room
│   ├── create_gd.html        # Create GD
│   ├── daily_challenge.html  # Daily challenge
│   └── modes/                # Practice mode templates
│       ├── mirror_mode.html
│       ├── topic_challenge.html
│       ├── interview_mode.html
│       ├── speech_builder.html
│       └── fear_simulation.html
└── static/                    # Static files
    ├── css/
    │   └── style.css         # Main stylesheet
    └── js/
        ├── main.js           # Common utilities
        ├── practice.js       # Core practice functionality
        ├── mirror-mode.js    # Mirror mode logic
        ├── topic-challenge.js
        ├── interview-mode.js
        ├── speech-builder.js
        ├── fear-simulation.js
        ├── gd-room.js        # Group discussion logic
        └── daily-challenge.js
```

## 🔑 Key Features Explained

### Speech Recognition
The app uses the Web Speech API for real-time speech-to-text conversion. It works best in Chrome and Edge browsers. Firefox has limited support.

### Scoring System
- **Fluency Score**: Based on speaking speed (optimal: 130-150 WPM)
- **Confidence Score**: Based on filler word usage and pauses
- **Grammar Score**: Simplified analysis of sentence structure
- **Body Language Score**: Optional, when camera is enabled

### Gamification
- **XP**: Earned based on session scores (1-10 XP per session)
- **Levels**: Beginner → Intermediate → Advanced → Pro Speaker
- **Achievements**: Unlocked by meeting specific criteria
- **Streaks**: Maintained by practicing daily

## 🔒 Privacy & Security

- User passwords are hashed and never stored in plain text
- Audio/video is processed locally in the browser
- Session data is only stored with user consent
- No recording storage without explicit permission
- Users can delete their data anytime

## 🎨 Browser Compatibility

**Recommended Browsers:**
- Chrome 90+ (Full support)
- Edge 90+ (Full support)
- Firefox 88+ (Limited speech recognition)
- Safari 14+ (Limited features)

**Required Permissions:**
- Microphone access (for all practice modes)
- Camera access (optional, for body language analysis)

## 📝 Database Models

### UserProfile
- Links to Django User model
- Stores XP, level, streak, and session count

### PracticeSession
- Records each practice session
- Stores scores, metrics, and feedback

### Achievement
- Tracks user achievements and badges

### GroupDiscussion & GDParticipant
- Manages group discussion sessions
- Tracks participant performance

### DailyChallenge & ChallengeAttempt
- Daily speaking challenges
- User challenge attempts

## 🐛 Troubleshooting

### Speech Recognition Not Working
- Ensure you're using Chrome or Edge browser
- Check microphone permissions in browser settings
- Try refreshing the page

### Camera Not Accessible
- Grant camera permissions when prompted
- Check if another application is using the camera
- Verify camera is properly connected

### Sessions Not Saving
- Ensure you're logged in
- Check browser console for errors
- Verify database migrations have run

## 🚀 Future Enhancements

- Real-time multiplayer GD with WebRTC
- Advanced NLP for better grammar analysis
- Computer vision for detailed body language analysis
- Mobile app version
- Export session reports as PDF
- Integration with calendar for scheduled practice
- AI-generated personalized improvement plans

## 📄 License

This project is open source and available for educational purposes.

## 👥 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 📞 Support

For questions or issues, please create an issue in the repository or contact the development team.

---

**Made with ❤️ for aspiring public speakers worldwide**
