// Mirror Mode JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const practice = new SpeechPractice();
    const startBtn = document.getElementById('startBtn');
    const stopBtn = document.getElementById('stopBtn');
    const toggleCamera = document.getElementById('toggleCamera');
    const toggleMic = document.getElementById('toggleMic');
    let cameraEnabled = false;

    // Toggle camera
    if (toggleCamera) {
        toggleCamera.addEventListener('click', async function() {
            if (!cameraEnabled) {
                const success = await practice.startCamera();
                if (success) {
                    cameraEnabled = true;
                    this.textContent = 'Disable Camera';
                    this.classList.remove('btn-outline');
                    this.classList.add('btn-primary');
                    document.getElementById('videoOverlay').style.display = 'none';
                }
            } else {
                practice.stopCamera();
                cameraEnabled = false;
                this.textContent = 'Enable Camera';
                this.classList.remove('btn-primary');
                this.classList.add('btn-outline');
                document.getElementById('videoOverlay').style.display = 'flex';
            }
        });
    }

    // Start practice
    if (startBtn) {
        startBtn.addEventListener('click', function() {
            const started = practice.startRecording();
            if (started) {
                startBtn.style.display = 'none';
                stopBtn.style.display = 'block';
                document.getElementById('recordingIndicator').classList.add('active');
                document.getElementById('liveFeedback').style.display = 'block';
            }
        });
    }

    // Stop practice
    if (stopBtn) {
        stopBtn.addEventListener('click', async function() {
            utils.showLoading('Analyzing your speech...');
            
            const results = practice.stopRecording();
            practice.stopCamera();
            
            // Save session
            await practice.saveSession('mirror');
            
            utils.hideLoading();
            practice.displayResults(results);
            
            // Reset UI
            stopBtn.style.display = 'none';
            startBtn.style.display = 'block';
            document.getElementById('recordingIndicator').classList.remove('active');
        });
    }
});