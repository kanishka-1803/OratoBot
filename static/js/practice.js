// OratoBot - Practice Mode Core Functionality

class SpeechPractice {
    constructor() {
        this.recognition = null;
        this.mediaStream = null;
        this.isRecording = false;
        this.isPaused = false;
        this.startTime = null;
        this.transcript = '';
        this.wordCount = 0;
        this.fillerCount = 0;
        this.duration = 0;
        this.timer = null;
        
        this.initializeSpeechRecognition();
    }

    initializeSpeechRecognition() {
        // Check if browser supports speech recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            console.warn('Speech recognition not supported');
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

        this.recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript + ' ';
                } else {
                    interimTranscript += transcript;
                }
            }

            if (finalTranscript) {
                this.transcript += finalTranscript;
                this.updateMetrics();
            }

            this.displayTranscript(this.transcript + interimTranscript);
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (event.error === 'no-speech') {
                // Restart recognition if it stops due to silence
                if (this.isRecording) {
                    setTimeout(() => {
                        if (this.isRecording) {
                            this.recognition.start();
                        }
                    }, 1000);
                }
            }
        };

        this.recognition.onend = () => {
            if (this.isRecording && !this.isPaused) {
                this.recognition.start();
            }
        };
    }

    async startCamera() {
        try {
            this.mediaStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });

            const videoElement = document.getElementById('userVideo');
            if (videoElement) {
                videoElement.srcObject = this.mediaStream;
            }

            return true;
        } catch (error) {
            console.error('Error accessing camera:', error);
            utils.showNotification('Camera access denied', 'error');
            return false;
        }
    }

    stopCamera() {
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }
    }

    startRecording() {
        if (!this.recognition) {
            utils.showNotification('Speech recognition not available', 'error');
            return false;
        }

        this.isRecording = true;
        this.startTime = Date.now();
        this.transcript = '';
        this.wordCount = 0;
        this.fillerCount = 0;
        
        try {
            this.recognition.start();
        } catch (error) {
            console.error('Error starting recognition:', error);
        }

        this.startTimer();
        return true;
    }

    stopRecording() {
        this.isRecording = false;
        this.isPaused = false;
        
        if (this.recognition) {
            this.recognition.stop();
        }
        
        this.stopTimer();
        return this.getResults();
    }

    pauseRecording() {
        if (!this.isRecording) return;
        
        this.isPaused = true;
        if (this.recognition) {
            this.recognition.stop();
        }
        this.stopTimer();
    }

    resumeRecording() {
        if (!this.isRecording || !this.isPaused) return;
        
        this.isPaused = false;
        if (this.recognition) {
            this.recognition.start();
        }
        this.startTimer();
    }

    startTimer() {
        this.timer = setInterval(() => {
            this.duration++;
            this.updateTimerDisplay();
        }, 1000);
    }

    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    updateTimerDisplay() {
        const timerElement = document.getElementById('timer');
        if (timerElement) {
            timerElement.textContent = utils.formatTime(this.duration);
        }
    }

    displayTranscript(text) {
        const transcriptElement = document.getElementById('transcript');
        if (transcriptElement) {
            transcriptElement.textContent = text;
            transcriptElement.scrollTop = transcriptElement.scrollHeight;
        }
    }

    updateMetrics() {
        // Count words
        this.wordCount = this.transcript.trim().split(/\s+/).filter(word => word.length > 0).length;
        
        // Count filler words
        this.fillerCount = utils.countFillerWords(this.transcript);
        
        // Calculate WPM
        const wpm = utils.calculateWPM(this.wordCount, this.duration);

        // Update UI
        const wordCountEl = document.getElementById('wordCount');
        const wpmEl = document.getElementById('wpm');
        const fillerCountEl = document.getElementById('fillerCount');

        if (wordCountEl) wordCountEl.textContent = this.wordCount;
        if (wpmEl) wpmEl.textContent = wpm + ' WPM';
        if (fillerCountEl) fillerCountEl.textContent = this.fillerCount;
    }

    calculateScores() {
        // Fluency score (based on WPM - optimal is 130-150)
        const wpm = utils.calculateWPM(this.wordCount, this.duration);
        let fluencyScore = 100;
        if (wpm < 100) {
            fluencyScore = (wpm / 100) * 80;
        } else if (wpm > 180) {
            fluencyScore = Math.max(60, 100 - ((wpm - 180) / 2));
        } else if (wpm < 130 || wpm > 150) {
            fluencyScore = 90;
        }

        // Confidence score (based on filler words and pauses)
        const fillerRatio = this.wordCount > 0 ? (this.fillerCount / this.wordCount) : 0;
        let confidenceScore = Math.max(0, 100 - (fillerRatio * 500));

        // Grammar score (simplified - would use NLP in production)
        const grammarScore = Math.max(70, 100 - (this.fillerCount * 2));

        // Overall score
        const overallScore = (fluencyScore + confidenceScore + grammarScore) / 3;

        return {
            fluency_score: fluencyScore,
            confidence_score: confidenceScore,
            grammar_score: grammarScore,
            overall_score: overallScore
        };
    }

    generateFeedback(scores) {
        const wpm = utils.calculateWPM(this.wordCount, this.duration);
        
        let strengths = [];
        let improvements = [];
        let tips = [];

        // Analyze WPM
        if (wpm >= 130 && wpm <= 150) {
            strengths.push('Perfect speaking pace');
        } else if (wpm < 100) {
            improvements.push('Speaking too slowly');
            tips.push('Try to increase your speaking speed slightly');
        } else if (wpm > 180) {
            improvements.push('Speaking too fast');
            tips.push('Slow down and take breaths between sentences');
        }

        // Analyze filler words
        if (this.fillerCount === 0) {
            strengths.push('No filler words detected!');
        } else if (this.fillerCount < 3) {
            strengths.push('Very few filler words');
        } else {
            improvements.push(`Too many filler words (${this.fillerCount})`);
            tips.push('Practice pausing instead of using filler words');
        }

        // Analyze confidence
        if (scores.confidence_score > 85) {
            strengths.push('Confident delivery');
        } else {
            improvements.push('Work on confidence');
            tips.push('Practice more to build confidence');
        }

        return {
            strengths: strengths.join(', ') || 'Keep practicing!',
            improvements: improvements.join(', ') || 'Excellent performance!',
            tips: tips.join('. ') || 'Continue practicing to maintain your skills.'
        };
    }

    getResults() {
        const scores = this.calculateScores();
        const feedback = this.generateFeedback(scores);

        return {
            duration: this.duration,
            transcript: this.transcript,
            word_count: this.wordCount,
            wpm: utils.calculateWPM(this.wordCount, this.duration),
            filler_count: this.fillerCount,
            ...scores,
            ...feedback
        };
    }

    async saveSession(mode, topic = '') {
        const results = this.getResults();
        const csrftoken = utils.getCookie('csrftoken');

        try {
            const response = await fetch('/api/save-session/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrftoken
                },
                body: JSON.stringify({
                    mode: mode,
                    topic: topic,
                    ...results
                })
            });

            const data = await response.json();
            
            if (data.success) {
                utils.showNotification(`Session saved! Earned ${data.xp_earned} XP`, 'success');
                return data;
            } else {
                throw new Error(data.error || 'Failed to save session');
            }
        } catch (error) {
            console.error('Error saving session:', error);
            utils.showNotification('Failed to save session', 'error');
            return null;
        }
    }

    displayResults(results) {
        const resultsContent = document.getElementById('resultsContent');
        if (!resultsContent) return;

        resultsContent.innerHTML = `
            <div class="results-summary">
                <div class="overall-score-display">
                    <h3>Overall Score</h3>
                    <div class="score-circle">${Math.round(results.overall_score)}</div>
                </div>
                
                <div class="detailed-scores">
                    <div class="score-item">
                        <span>Fluency:</span>
                        <span>${Math.round(results.fluency_score)}/100</span>
                    </div>
                    <div class="score-item">
                        <span>Confidence:</span>
                        <span>${Math.round(results.confidence_score)}/100</span>
                    </div>
                    <div class="score-item">
                        <span>Grammar:</span>
                        <span>${Math.round(results.grammar_score)}/100</span>
                    </div>
                </div>

                <div class="session-stats">
                    <div class="stat">
                        <strong>Duration:</strong> ${utils.formatTime(results.duration)}
                    </div>
                    <div class="stat">
                        <strong>Words:</strong> ${results.word_count}
                    </div>
                    <div class="stat">
                        <strong>WPM:</strong> ${results.wpm}
                    </div>
                    <div class="stat">
                        <strong>Filler Words:</strong> ${results.filler_count}
                    </div>
                </div>

                <div class="feedback-section">
                    <h3>💪 Strengths</h3>
                    <p>${results.strengths}</p>
                    
                    <h3>📈 Areas for Improvement</h3>
                    <p>${results.improvements}</p>
                    
                    <h3>💡 Tips</h3>
                    <p>${results.tips}</p>
                </div>
            </div>
        `;

        utils.showModal('resultsModal');
    }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SpeechPractice;
}