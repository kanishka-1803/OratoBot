// Daily Challenge JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const practice = new SpeechPractice();
    const startChallengeBtn = document.getElementById('startChallengeBtn');
    const endChallengeBtn = document.getElementById('endChallengeBtn');
    const practiceSection = document.getElementById('practiceSection');
    const toggleCamera = document.getElementById('toggleCamera');
    const toggleMic = document.getElementById('toggleMic');
    
    let challengeTimeLimit = 0;
    let countdownInterval = null;
    let cameraEnabled = false;

    // Start challenge
    if (startChallengeBtn) {
        startChallengeBtn.addEventListener('click', async function() {
            // Get time limit from challenge
            challengeTimeLimit = parseInt(document.querySelector('.challenge-card .time-limit').textContent);
            
            // Show practice section
            document.querySelector('.challenge-card').style.display = 'none';
            practiceSection.style.display = 'block';
            
            // Start practice
            if (cameraEnabled) {
                await practice.startCamera();
            }
            practice.startRecording();
            startCountdown();
        });
    }

    // Toggle camera
    if (toggleCamera) {
        toggleCamera.addEventListener('click', async function() {
            if (!cameraEnabled) {
                const success = await practice.startCamera();
                if (success) {
                    cameraEnabled = true;
                    this.textContent = '📹 Camera On';
                }
            } else {
                practice.stopCamera();
                cameraEnabled = false;
                this.textContent = '📹 Camera';
            }
        });
    }

    // End challenge
    if (endChallengeBtn) {
        endChallengeBtn.addEventListener('click', function() {
            endChallenge();
        });
    }

    function startCountdown() {
        let remaining = challengeTimeLimit;
        const countdownEl = document.getElementById('countdown');
        
        countdownInterval = setInterval(() => {
            remaining--;
            countdownEl.textContent = remaining;
            
            // Warning when time is running out
            if (remaining <= 10) {
                countdownEl.style.color = '#F44336';
            }
            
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
        
        utils.showLoading('Evaluating your challenge performance...');
        
        const results = practice.stopRecording();
        practice.stopCamera();
        
        // Save as challenge attempt
        const csrftoken = utils.getCookie('csrftoken');
        try {
            await fetch('/api/save-session/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrftoken
                },
                body: JSON.stringify({
                    mode: 'challenge',
                    topic: document.querySelector('.topic-display').textContent,
                    ...results
                })
            });
        } catch (error) {
            console.error('Error saving challenge:', error);
        }
        
        utils.hideLoading();
        displayChallengeResults(results);
    }

    function displayChallengeResults(results) {
        const resultsContent = document.getElementById('resultsContent');
        resultsContent.innerHTML = `
            <div class="challenge-results">
                <div class="score-display-large">
                    <h3>Your Score</h3>
                    <div class="score-circle">${Math.round(results.overall_score)}</div>
                    <p class="score-label">/100</p>
                </div>
                
                <div class="challenge-stats">
                    <div class="stat-row">
                        <span>Words Spoken:</span>
                        <strong>${results.word_count}</strong>
                    </div>
                    <div class="stat-row">
                        <span>Speaking Speed:</span>
                        <strong>${results.wpm} WPM</strong>
                    </div>
                    <div class="stat-row">
                        <span>Filler Words:</span>
                        <strong>${results.filler_count}</strong>
                    </div>
                    <div class="stat-row">
                        <span>Duration:</span>
                        <strong>${utils.formatTime(results.duration)}</strong>
                    </div>
                </div>
                
                <div class="xp-earned">
                    <h4>🎉 Challenge Complete!</h4>
                    <p>You earned XP and maintained your streak!</p>
                </div>
                
                <div class="feedback-section">
                    <h4>💪 Strengths</h4>
                    <p>${results.strengths}</p>
                    <h4>📈 Keep Improving</h4>
                    <p>${results.improvements}</p>
                </div>
            </div>
        `;
        utils.showModal('resultsModal');
    }
});