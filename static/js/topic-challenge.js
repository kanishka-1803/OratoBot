// Topic Challenge Mode JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const practice = new SpeechPractice();
    const setupSection = document.getElementById('setupSection');
    const activeSection = document.getElementById('activeSection');
    const startChallengeBtn = document.getElementById('startChallengeBtn');
    const endChallengeBtn = document.getElementById('endChallengeBtn');
    const newTopicBtn = document.getElementById('newTopicBtn');
    const tryAgainBtn = document.getElementById('tryAgainBtn');
    
    let timeLimit = 120;
    let countdownInterval = null;
    let currentTopic = document.getElementById('currentTopic').textContent;

    // New topic
    if (newTopicBtn) {
        newTopicBtn.addEventListener('click', function() {
            location.reload();
        });
    }

    // Start challenge
    if (startChallengeBtn) {
        startChallengeBtn.addEventListener('click', async function() {
            timeLimit = parseInt(document.getElementById('timeLimit').value);
            const cameraEnabled = document.getElementById('cameraEnabled').checked;
            
            if (cameraEnabled) {
                await practice.startCamera();
            }
            
            setupSection.style.display = 'none';
            activeSection.style.display = 'block';
            
            practice.startRecording();
            startCountdown();
        });
    }

    // End challenge
    if (endChallengeBtn) {
        endChallengeBtn.addEventListener('click', function() {
            endChallenge();
        });
    }

    // Try again
    if (tryAgainBtn) {
        tryAgainBtn.addEventListener('click', function() {
            location.reload();
        });
    }

    function startCountdown() {
        let remaining = timeLimit;
        const countdownEl = document.getElementById('countdown');
        const progressCircle = document.getElementById('progressCircle');
        const circumference = 339.292; // 2 * PI * 54
        
        countdownInterval = setInterval(() => {
            remaining--;
            countdownEl.textContent = utils.formatTime(remaining);
            
            // Update progress circle
            const progress = (remaining / timeLimit);
            const offset = circumference * (1 - progress);
            progressCircle.style.strokeDashoffset = offset;
            
            if (remaining <= 0) {
                clearInterval(countdownInterval);
                endChallenge();
            }
        }, 1000);
    }

    async function endChallenge() {
        if (countdownInterval) {
            clearInterval(countdownInterval);
        }
        
        utils.showLoading('Analyzing your performance...');
        
        const results = practice.stopRecording();
        practice.stopCamera();
        
        await practice.saveSession('topic', currentTopic);
        
        utils.hideLoading();
        practice.displayResults(results);
    }
});