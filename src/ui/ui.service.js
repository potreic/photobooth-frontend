import { getSocket } from '../services/socket.service.js';

// Get references to all the UI elements
const welcomeScreen = document.getElementById('welcome-screen');
const lobbyScreen = document.getElementById('lobby-screen');
const sessionScreen = document.getElementById('session-screen');
const finalScreen = document.getElementById('final-screen');

const displaySessionId = document.getElementById('displaySessionId');
const copyCodeBtn = document.getElementById('copyCodeBtn');

// Function to handle screen transitions
export function showScreen(screen) {
    welcomeScreen.classList.add('hidden');
    lobbyScreen.classList.add('hidden');
    sessionScreen.classList.add('hidden');
    finalScreen.classList.add('hidden');
    screen.classList.remove('hidden');
}

// Sets up all the button click listeners
export function setupUIListeners() {
    // Buttons are now handled in main.js
    const socket = getSocket();

    // Copy code to clipboard
    copyCodeBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(displaySessionId.textContent);
        alert('Session code copied to clipboard!');
    });
}