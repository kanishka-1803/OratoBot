// Group Discussion Room JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const startGdBtn = document.getElementById('startGdBtn');
    const speakBtn = document.getElementById('speakBtn');
    const endTurnBtn = document.getElementById('endTurnBtn');
    const toggleVideo = document.getElementById('toggleVideo');
    const toggleAudio = document.getElementById('toggleAudio');
    const chatInput = document.getElementById('chatInput');
    const sendChatBtn = document.getElementById('sendChatBtn');
    
    let localStream = null;
    let isSpeaking = false;
    let gdTimer = null;
    let speakingTime = 0;
    let contributions = 0;

    // Initialize camera and audio
    initializeMedia();

    async function initializeMedia() {
        try {
            localStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });
            
            const localVideo = document.getElementById('localVideo');
            if (localVideo) {
                localVideo.srcObject = localStream;
            }
        } catch (error) {
            console.error('Error accessing media devices:', error);
            utils.showNotification('Please enable camera and microphone', 'error');
        }
    }

    // Toggle video
    if (toggleVideo) {
        toggleVideo.addEventListener('click', function() {
            if (localStream) {
                const videoTrack = localStream.getVideoTracks()[0];
                videoTrack.enabled = !videoTrack.enabled;
                this.textContent = videoTrack.enabled ? '📹' : '🚫';
            }
        });
    }

    // Toggle audio
    if (toggleAudio) {
        toggleAudio.addEventListener('click', function() {
            if (localStream) {
                const audioTrack = localStream.getAudioTracks()[0];
                audioTrack.enabled = !audioTrack.enabled;
                this.textContent = audioTrack.enabled ? '🎤' : '🔇';
            }
        });
    }

    // Start GD
    if (startGdBtn) {
        startGdBtn.addEventListener('click', function() {
            startDiscussion();
        });
    }

    // Request to speak
    if (speakBtn) {
        speakBtn.addEventListener('click', function() {
            if (!isSpeaking) {
                requestToSpeak();
            }
        });
    }

    // End turn
    if (endTurnBtn) {
        endTurnBtn.addEventListener('click', function() {
            endSpeakingTurn();
        });
    }

    // Chat functionality
    if (sendChatBtn) {
        sendChatBtn.addEventListener('click', function() {
            sendMessage();
        });
    }

    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }

    function startDiscussion() {
        utils.showNotification('Discussion started!', 'success');
        startGdBtn.style.display = 'none';
        
        // Start timer
        const duration = parseInt(document.getElementById('gdTimer').textContent.split(':')[0]) * 60;
        let timeRemaining = duration;
        
        gdTimer = setInterval(() => {
            timeRemaining--;
            const mins = Math.floor(timeRemaining / 60);
            const secs = timeRemaining % 60;
            document.getElementById('gdTimer').textContent = 
                `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            
            if (timeRemaining <= 0) {
                clearInterval(gdTimer);
                endDiscussion();
            }
        }, 1000);
        
        addModeratorMessage('Discussion has begun. Remember to listen actively and respect others!');
    }

    function requestToSpeak() {
        isSpeaking = true;
        speakBtn.style.display = 'none';
        endTurnBtn.style.display = 'block';
        contributions++;
        
        // Highlight speaking indicator
        const indicator = document.querySelector(`[data-user="${currentUserId}"]`);
        if (indicator) {
            indicator.textContent = '🎤 Speaking';
            indicator.style.color = '#4CAF50';
        }
        
        addToQueue(currentUserId);
        
        // Track speaking time
        const speakStart = Date.now();
        const speakTimer = setInterval(() => {
            if (!isSpeaking) {
                clearInterval(speakTimer);
                speakingTime += Math.floor((Date.now() - speakStart) / 1000);
            }
        }, 1000);
    }

    function endSpeakingTurn() {
        isSpeaking = false;
        speakBtn.style.display = 'block';
        endTurnBtn.style.display = 'none';
        
        // Remove speaking indicator
        const indicator = document.querySelector(`[data-user="${currentUserId}"]`);
        if (indicator) {
            indicator.textContent = '';
        }
        
        removeFromQueue(currentUserId);
        addModeratorMessage('Good point! Who would like to respond?');
    }

    function addToQueue(userId) {
        const queueList = document.getElementById('speakingQueue');
        const queueItem = document.createElement('div');
        queueItem.className = 'queue-item';
        queueItem.dataset.userId = userId;
        queueItem.textContent = 'You';
        queueList.appendChild(queueItem);
        
        const emptyMessage = queueList.querySelector('.empty-queue');
        if (emptyMessage) emptyMessage.remove();
    }

    function removeFromQueue(userId) {
        const queueItem = document.querySelector(`[data-user-id="${userId}"]`);
        if (queueItem) queueItem.remove();
        
        const queueList = document.getElementById('speakingQueue');
        if (queueList.children.length === 0) {
            queueList.innerHTML = '<p class="empty-queue">No one in queue</p>';
        }
    }

    function sendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;
        
        const chatMessages = document.getElementById('chatMessages');
        const messageEl = document.createElement('div');
        messageEl.className = 'user-message';
        messageEl.innerHTML = `<strong>You:</strong> ${message}`;
        chatMessages.appendChild(messageEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        chatInput.value = '';
    }

    function addModeratorMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        const messageEl = document.createElement('div');
        messageEl.className = 'system-message';
        messageEl.innerHTML = `AI Moderator: ${message}`;
        chatMessages.appendChild(messageEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function endDiscussion() {
        utils.showNotification('Discussion has ended!', 'success');
        
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
        }
        
        // Calculate scores
        const participationScore = Math.min(100, contributions * 20);
        const timePerContribution = contributions > 0 ? speakingTime / contributions : 0;
        const clarityScore = timePerContribution > 20 && timePerContribution < 60 ? 90 : 70;
        const leadershipScore = contributions > 2 ? 85 : 65;
        const listeningScore = 80; // Simplified
        const overallScore = (participationScore + clarityScore + leadershipScore + listeningScore) / 4;
        
        // Display results
        displayGDResults({
            participation: participationScore,
            clarity: clarityScore,
            leadership: leadershipScore,
            listening: listeningScore,
            overall: overallScore,
            contributions: contributions,
            speaking_time: speakingTime
        });
    }

    function displayGDResults(scores) {
        document.getElementById('participationScore').textContent = Math.round(scores.participation);
        document.getElementById('clarityScore').textContent = Math.round(scores.clarity);
        document.getElementById('leadershipScore').textContent = Math.round(scores.leadership);
        document.getElementById('listeningScore').textContent = Math.round(scores.listening);
        document.getElementById('overallScore').textContent = Math.round(scores.overall);
        
        document.getElementById('strengths').textContent = 
            scores.contributions > 2 ? 'Active participation, good engagement' : 'Present in discussion';
        document.getElementById('improvements').textContent = 
            scores.contributions < 3 ? 'Participate more actively' : 'Continue your great participation';
        
        utils.showModal('resultsModal');
    }

    // Cleanup on page unload
    window.addEventListener('beforeunload', function() {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
        }
        if (gdTimer) {
            clearInterval(gdTimer);
        }
    });
});