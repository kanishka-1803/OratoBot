// Interview Mode JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const practice = new SpeechPractice();
    const setupSection = document.getElementById('setupSection');
    const activeSection = document.getElementById('activeSection');
    const startInterviewBtn = document.getElementById('startInterviewBtn');
    const recordAnswerBtn = document.getElementById('recordAnswerBtn');
    const stopRecordingBtn = document.getElementById('stopRecordingBtn');
    const prevQuestion = document.getElementById('prevQuestion');
    const nextQuestion = document.getElementById('nextQuestion');
    const finishInterview = document.getElementById('finishInterview');
    
    let currentQuestionIndex = 0;
    let selectedType = '';
    let answers = [];
    const questions = interviewQuestions || [];

    // Interview type selection
    document.querySelectorAll('.interview-type-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.interview-type-btn').forEach(b => 
                b.classList.remove('selected'));
            this.classList.add('selected');
            selectedType = this.dataset.type;
            startInterviewBtn.style.display = 'block';
        });
    });

    // Start interview
    if (startInterviewBtn) {
        startInterviewBtn.addEventListener('click', async function() {
            setupSection.style.display = 'none';
            activeSection.style.display = 'block';
            showQuestion(0);
            await practice.startCamera();
        });
    }

    // Record answer
    if (recordAnswerBtn) {
        recordAnswerBtn.addEventListener('click', function() {
            practice.startRecording();
            recordAnswerBtn.style.display = 'none';
            stopRecordingBtn.style.display = 'block';
        });
    }

    // Stop recording
    if (stopRecordingBtn) {
        stopRecordingBtn.addEventListener('click', function() {
            const results = practice.stopRecording();
            answers[currentQuestionIndex] = {
                question: questions[currentQuestionIndex],
                transcript: results.transcript,
                duration: results.duration,
                wpm: results.wpm,
                filler_count: results.filler_count
            };
            
            stopRecordingBtn.style.display = 'none';
            recordAnswerBtn.style.display = 'block';
            
            if (currentQuestionIndex === questions.length - 1) {
                finishInterview.style.display = 'block';
                nextQuestion.style.display = 'none';
            }
        });
    }

    // Navigation
    if (prevQuestion) {
        prevQuestion.addEventListener('click', function() {
            if (currentQuestionIndex > 0) {
                showQuestion(currentQuestionIndex - 1);
            }
        });
    }

    if (nextQuestion) {
        nextQuestion.addEventListener('click', function() {
            if (currentQuestionIndex < questions.length - 1) {
                showQuestion(currentQuestionIndex + 1);
            }
        });
    }

    if (finishInterview) {
        finishInterview.addEventListener('click', async function() {
            utils.showLoading('Analyzing your interview...');
            
            // Calculate overall results
            const overallResults = calculateOverallResults();
            practice.stopCamera();
            
            await practice.saveSession('interview', 'Interview Practice');
            
            utils.hideLoading();
            displayInterviewResults(overallResults);
        });
    }

    function showQuestion(index) {
        currentQuestionIndex = index;
        document.getElementById('questionText').textContent = questions[index];
        document.getElementById('currentQuestion').textContent = index + 1;
        document.getElementById('totalQuestions').textContent = questions.length;
        document.getElementById('transcript').textContent = answers[index]?.transcript || '';
        
        prevQuestion.disabled = index === 0;
        
        const progressFill = document.getElementById('progressFill');
        progressFill.style.width = ((index + 1) / questions.length * 100) + '%';
    }

    function calculateOverallResults() {
        let totalWords = 0;
        let totalDuration = 0;
        let totalFillers = 0;
        
        answers.forEach(answer => {
            if (answer) {
                totalWords += answer.transcript.split(' ').length;
                totalDuration += answer.duration;
                totalFillers += answer.filler_count;
            }
        });
        
        return {
            total_questions: questions.length,
            answered_questions: answers.filter(a => a).length,
            avg_wpm: utils.calculateWPM(totalWords, totalDuration),
            total_fillers: totalFillers,
            total_duration: totalDuration
        };
    }

    function displayInterviewResults(results) {
        const resultsContent = document.getElementById('resultsContent');
        resultsContent.innerHTML = `
            <div class="interview-results">
                <h3>Interview Summary</h3>
                <div class="result-stats">
                    <div class="stat">
                        <strong>Questions Answered:</strong> 
                        ${results.answered_questions}/${results.total_questions}
                    </div>
                    <div class="stat">
                        <strong>Average WPM:</strong> ${results.avg_wpm}
                    </div>
                    <div class="stat">
                        <strong>Total Filler Words:</strong> ${results.total_fillers}
                    </div>
                    <div class="stat">
                        <strong>Total Duration:</strong> ${utils.formatTime(results.total_duration)}
                    </div>
                </div>
                <div class="feedback">
                    <h4>Overall Feedback</h4>
                    <p>${results.avg_wpm > 120 ? 'Good speaking pace.' : 'Try to speak a bit faster.'}</p>
                    <p>${results.total_fillers < 5 ? 'Excellent control of filler words!' : 'Work on reducing filler words.'}</p>
                </div>
            </div>
        `;
        utils.showModal('resultsModal');
    }
});