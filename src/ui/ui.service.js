import { getSocket } from '../services/socket.service.js';

const welcomeScreen = document.getElementById('welcome-screen');
const lobbyScreen = document.getElementById('lobby-screen');
const sessionScreen = document.getElementById('session-screen');
const finalScreen = document.getElementById('final-screen');

const displaySessionId = document.getElementById('displaySessionId');
const copyCodeBtn = document.getElementById('copyCodeBtn');

export function showScreen(screen) {
    welcomeScreen.classList.add('hidden');
    lobbyScreen.classList.add('hidden');
    sessionScreen.classList.add('hidden');
    finalScreen.classList.add('hidden');
    screen.classList.remove('hidden');
}

export function setupUIListeners() {
    const socket = getSocket();

    copyCodeBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(displaySessionId.textContent);
        alert('Session code copied to clipboard!');
    });
}

// Function to get the selected filter
export function getSelectedFilter() {
    const filterSelect = document.getElementById('filter-select');
    return filterSelect.value;
}