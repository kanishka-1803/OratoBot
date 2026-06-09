// OratoBot - Main JavaScript

// Alert close functionality
document.addEventListener('DOMContentLoaded', function() {
    // Close alerts
    const closeButtons = document.querySelectorAll('.close-alert');
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            this.parentElement.style.display = 'none';
        });
    });

    // Auto-hide alerts after 5 seconds
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        setTimeout(() => {
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 300);
        }, 5000);
    });

    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            this.classList.toggle('active');
        });
    }
});

// Utility Functions
const utils = {
    // Format time in seconds to MM:SS
    formatTime: function(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    },

    // Calculate WPM (Words Per Minute)
    calculateWPM: function(wordCount, seconds) {
        if (seconds === 0) return 0;
        return Math.round((wordCount / seconds) * 60);
    },

    // Count filler words in text
    countFillerWords: function(text) {
        const fillerWords = ['um', 'uh', 'like', 'you know', 'so', 'basically', 'actually', 'literally'];
        let count = 0;
        const lowerText = text.toLowerCase();
        
        fillerWords.forEach(word => {
            const regex = new RegExp(`\\b${word}\\b`, 'gi');
            const matches = lowerText.match(regex);
            if (matches) count += matches.length;
        });
        
        return count;
    },

    // Get CSRF token for Django
    getCookie: function(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    },

    // Show modal
    showModal: function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
        }
    },

    // Hide modal
    hideModal: function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    },

    // Show loading indicator
    showLoading: function(message = 'Loading...') {
        const loading = document.createElement('div');
        loading.id = 'loading-indicator';
        loading.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                        background: rgba(0,0,0,0.7); display: flex; align-items: center; 
                        justify-content: center; z-index: 3000;">
                <div style="background: white; padding: 30px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 2rem; margin-bottom: 15px;">⏳</div>
                    <p>${message}</p>
                </div>
            </div>
        `;
        document.body.appendChild(loading);
    },

    // Hide loading indicator
    hideLoading: function() {
        const loading = document.getElementById('loading-indicator');
        if (loading) loading.remove();
    },

    // Show notification
    showNotification: function(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type}`;
        notification.innerHTML = `
            ${message}
            <span class="close-alert">&times;</span>
        `;
        
        const container = document.querySelector('.messages-container') || (() => {
            const newContainer = document.createElement('div');
            newContainer.className = 'messages-container';
            document.body.appendChild(newContainer);
            return newContainer;
        })();
        
        container.appendChild(notification);
        
        notification.querySelector('.close-alert').addEventListener('click', function() {
            notification.remove();
        });
        
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }
};

// Modal close handlers
document.addEventListener('DOMContentLoaded', function() {
    const closeModalButtons = document.querySelectorAll('.close-modal');
    closeModalButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.classList.remove('active');
            }
        });
    });

    // Close modal when clicking outside
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
});

// Export utils for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = utils;
}