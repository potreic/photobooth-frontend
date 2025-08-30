let countdownInterval;
let sessionTimer;

const timerDisplay = document.querySelector('.timer');
const inSessionMessage = document.getElementById('inSessionMessage');

export function startSessionTimer() {
    let timeLeft = 5 * 60;
    
    // Clear any existing timer
    if (sessionTimer) {
        clearInterval(sessionTimer);
    }

    sessionTimer = setInterval(() => {
        timeLeft--;
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerDisplay.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

        if (timeLeft <= 0) {
            clearInterval(sessionTimer);
            // Signal the end of the session, handled by main.js
        }
    }, 1000);
}

export function showInstruction(message, duration) {
    inSessionMessage.classList.remove('hidden');
    inSessionMessage.textContent = message;

    if (countdownInterval) {
        clearInterval(countdownInterval);
    }
    
    let countdown = duration;
    countdownInterval = setInterval(() => {
        inSessionMessage.textContent = `${message} ${countdown}`;
        countdown--;
        if (countdown < 0) {
            clearInterval(countdownInterval);
            inSessionMessage.classList.add('hidden');
        }
    }, 1000);
}