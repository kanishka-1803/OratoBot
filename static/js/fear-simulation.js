// Fear Simulation Mode JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const practice = new SpeechPractice();
    const setupSection = document.getElementById('setupSection');
    const activeSection = document.getElementById('activeSection');
    const startSimulationBtn = document.getElementById('startSimulationBtn');
    const endSimulationBtn = document.getElementById('endSimulationBtn');
    const tryAgainBtn = document.getElementById('tryAgainBtn');
    
    let selectedDifficulty = '';
    let selectedScenario = '';
    let simulationInterval = null;

    // Difficulty selection
    document.querySelectorAll('.difficulty-card').forEach(card => {
        card.addEventListener('click', function() {
            document.querySelectorAll('.difficulty-card').forEach(c => 
                c.classList.remove('selected'));
            this.classList.add('selected');
            selectedDifficulty = this.dataset.level;
            checkStartReady();
        });
    });

    // Scenario selection
    const scenarioSelect = document.getElementById('scenarioSelect');
    if (scenarioSelect) {
        scenarioSelect.addEventListener('change', function() {
            selectedScenario = this.value;
            checkStartReady();
        });
    }

    function checkStartReady() {
        if (selectedDifficulty && selectedScenario) {
            startSimulationBtn.disabled = false;
        }
    }

    // Start simulation
    if (startSimulationBtn) {
        startSimulationBtn.addEventListener('click', async function() {
            setupSection.style.display = 'none';
            activeSection.style.display = 'block';
            
            document.getElementById('scenarioName').textContent = 
                scenarioSelect.options[scenarioSelect.selectedIndex].text;
            document.getElementById('difficultyBadge').textContent = 
                selectedDifficulty.charAt(0).toUpperCase() + selectedDifficulty.slice(1);
            document.getElementById('difficultyBadge').className = 
                `difficulty-badge difficulty-${selectedDifficulty}`;
            
            await practice.startCamera();
            practice.startRecording();
            
            startSimulation();
        });
    }

    // End simulation
    if (endSimulationBtn) {
        endSimulationBtn.addEventListener('click', function() {
            endSimulation();
        });
    }

    // Try again
    if (tryAgainBtn) {
        tryAgainBtn.addEventListener('click', function() {
            location.reload();
        });
    }

    function startSimulation() {
        const timeLimit = selectedDifficulty === 'easy' ? 180 : 
                         selectedDifficulty === 'medium' ? 120 : 90;
        let timeRemaining = timeLimit;
        
        // Countdown
        const countdownInterval = setInterval(() => {
            timeRemaining--;
            document.getElementById('countdown').textContent = utils.formatTime(timeRemaining);
            
            const progress = (timeRemaining / timeLimit) * 100;
            document.getElementById('pressureFill').style.width = (100 - progress) + '%';
            
            if (timeRemaining <= 0) {
                clearInterval(countdownInterval);
                endSimulation();
            }
        }, 1000);
        
        // Add stress elements based on difficulty
        simulationInterval = setInterval(() => {
            addStressElement();
        }, selectedDifficulty === 'easy' ? 15000 : 
           selectedDifficulty === 'medium' ? 8000 : 5000);
        
        // Simulate audience reactions
        simulateAudienceReactions();
    }

    function addStressElement() {
        const challenges = [
            'Remember to maintain eye contact',
            'Watch your posture',
            'Avoid filler words',
            'Speak clearly and slowly',
            'Engage with your audience'
        ];
        
        const challengeDiv = document.createElement('div');
        challengeDiv.className = 'live-challenge';
        challengeDiv.textContent = challenges[Math.floor(Math.random() * challenges.length)];
        
        document.getElementById('liveChallenges').appendChild(challengeDiv);
        
        setTimeout(() => challengeDiv.remove(), 5000);
    }

    function simulateAudienceReactions() {
        const reactions = ['😐', '😊', '🤔', '👍', '😴'];
        const audienceReactions = document.getElementById('audienceReactions');
        
        setInterval(() => {
            const reaction = reactions[Math.floor(Math.random() * reactions.length)];
            const reactionEl = document.createElement('div');
            reactionEl.textContent = reaction;
            reactionEl.className = 'audience-reaction';
            reactionEl.style.cssText = `
                position: absolute;
                left: ${Math.random() * 80 + 10}%;
                animation: fadeInOut 2s;
            `;
            audienceReactions.appendChild(reactionEl);
            setTimeout(() => reactionEl.remove(), 2000);
        }, 3000);
    }

    async function endSimulation() {
        if (simulationInterval) {
            clearInterval(simulationInterval);
        }
        
        utils.showLoading('Analyzing your performance under pressure...');
        
        const results = practice.stopRecording();
        practice.stopCamera();
        
        // Add stress resistance bonus
        results.stress_resistance = calculateStressResistance(results);
        
        await practice.saveSession('fear', selectedScenario);
        
        utils.hideLoading();
        displaySimulationResults(results);
    }

    function calculateStressResistance(results) {
        // Simple calculation based on maintaining good metrics under pressure
        let score = 100;
        if (results.wpm < 100 || results.wpm > 180) score -= 20;
        if (results.filler_count > 5) score -= 20;
        if (results.confidence_score < 70) score -= 20;
        return Math.max(0, score);
    }

    function displaySimulationResults(results) {
        const resultsContent = document.getElementById('resultsContent');
        resultsContent.innerHTML = `
            <div class="simulation-results">
                <div class="stress-score">
                    <h3>Stress Resistance</h3>
                    <div class="score-display">${results.stress_resistance}/100</div>
                </div>
                <div class="performance-summary">
                    <p><strong>Overall Score:</strong> ${Math.round(results.overall_score)}/100</p>
                    <p><strong>Speaking Speed:</strong> ${results.wpm} WPM</p>
                    <p><strong>Filler Words:</strong> ${results.filler_count}</p>
                    <p><strong>Duration:</strong> ${utils.formatTime(results.duration)}</p>
                </div>
                <div class="feedback">
                    <h4>💪 Strengths</h4>
                    <p>${results.strengths}</p>
                    <h4>📈 Areas for Improvement</h4>
                    <p>${results.improvements}</p>
                    <h4>💡 Tips for Handling Pressure</h4>
                    <p>Take deep breaths, focus on your message, and remember that nervousness is normal.</p>
                </div>
            </div>
        `;
        utils.showModal('resultsModal');
    }
});