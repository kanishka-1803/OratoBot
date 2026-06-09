// Speech Builder Mode JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const practice = new SpeechPractice();
    const startPracticeBtn = document.getElementById('startPracticeBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const nextSectionBtn = document.getElementById('nextSectionBtn');
    const stopBtn = document.getElementById('stopBtn');
    
    let currentSection = 'opening';
    let isPracticing = false;

    // Practice section buttons
    document.querySelectorAll('.practice-section-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.closest('.structure-section').dataset.section;
            currentSection = section;
            startPractice();
        });
    });

    // Start full practice
    if (startPracticeBtn) {
        startPracticeBtn.addEventListener('click', async function() {
            const mode = document.getElementById('practiceMode').value;
            if (mode === 'full') {
                currentSection = 'opening';
            }
            await startPractice();
        });
    }

    async function startPractice() {
        isPracticing = true;
        await practice.startCamera();
        practice.startRecording();
        
        document.getElementById('videoContainer').style.display = 'block';
        document.getElementById('practiceActions').style.display = 'flex';
        document.getElementById('currentSection').textContent = 
            `Practicing: ${currentSection.charAt(0).toUpperCase() + currentSection.slice(1)}`;
        
        updateSectionStatus(currentSection, 'In Progress');
        showTips(currentSection);
    }

    // Pause
    if (pauseBtn) {
        pauseBtn.addEventListener('click', function() {
            if (practice.isPaused) {
                practice.resumeRecording();
                this.textContent = 'Pause';
            } else {
                practice.pauseRecording();
                this.textContent = 'Resume';
            }
        });
    }

    // Next section
    if (nextSectionBtn) {
        nextSectionBtn.addEventListener('click', function() {
            updateSectionStatus(currentSection, 'Completed');
            
            if (currentSection === 'opening') {
                currentSection = 'body';
            } else if (currentSection === 'body') {
                currentSection = 'conclusion';
            } else {
                finishPractice();
                return;
            }
            
            document.getElementById('currentSection').textContent = 
                `Practicing: ${currentSection.charAt(0).toUpperCase() + currentSection.slice(1)}`;
            updateSectionStatus(currentSection, 'In Progress');
            showTips(currentSection);
        });
    }

    // Stop
    if (stopBtn) {
        stopBtn.addEventListener('click', function() {
            finishPractice();
        });
    }

    async function finishPractice() {
        utils.showLoading('Analyzing your speech...');
        
        const results = practice.stopRecording();
        practice.stopCamera();
        
        await practice.saveSession('builder', 'Speech Building Practice');
        
        utils.hideLoading();
        practice.displayResults(results);
        
        isPracticing = false;
        document.getElementById('practiceActions').style.display = 'none';
    }

    function updateSectionStatus(section, status) {
        const sectionEl = document.querySelector(`[data-section="${section}"]`);
        if (sectionEl) {
            const statusEl = sectionEl.querySelector('.section-status');
            statusEl.textContent = status;
            statusEl.className = `section-status status-${status.toLowerCase().replace(' ', '-')}`;
        }
    }

    function showTips(section) {
        const tips = {
            opening: [
                'Start with a compelling hook',
                'Introduce yourself clearly',
                'Preview your main points'
            ],
            body: [
                'Present one point at a time',
                'Use examples and evidence',
                'Connect ideas smoothly'
            ],
            conclusion: [
                'Summarize key points',
                'Restate your main message',
                'End with a strong call to action'
            ]
        };
        
        const tipsList = document.getElementById('tipsList');
        tipsList.innerHTML = tips[section].map(tip => `<li>${tip}</li>`).join('');
    }
});