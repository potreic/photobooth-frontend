import { setupUIListeners } from './ui/ui.service.js';
import { initSocket, getSocket } from './services/socket.service.js';
import { startCamera, initPeerConnection } from './services/webRtc.service.js';

// Initialize the WebSocket connection
initSocket();

// Set up all the UI event listeners
setupUIListeners();

// Handle "create session" button click
const createSessionBtn = document.getElementById('createSessionBtn');
createSessionBtn.addEventListener('click', async () => {
    await startCamera();
    getSocket().emit('create-room');
});

// Handle "join session" button click
const joinSessionBtn = document.getElementById('joinSessionBtn');
joinSessionBtn.addEventListener('click', async () => {
    const roomId = document.getElementById('sessionIdInput').value.trim();
    if (roomId) {
        await startCamera();
        getSocket().emit('join-room', roomId);
    }
});