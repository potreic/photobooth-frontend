import { setupUIListeners, showScreen, getSelectedFilter } from './ui/ui.service.js';
import { initSocket, getSocket } from './services/socket.service.js';
import { startCamera, initPeerConnection, capturePhoto } from './services/webRtc.service.js';
import { startSessionTimer, showInstruction } from './utils/timer.js';

let photoCounter = 0;
const capturedPhotos = [];

// Main orchestration
document.addEventListener('DOMContentLoaded', () => {
    initSocket();
    setupUIListeners();
    setupMainButtons();
});

// Setup event listeners for the main buttons
function setupMainButtons() {
    const createSessionBtn = document.getElementById('createSessionBtn');
    createSessionBtn.addEventListener('click', async () => {
        await startCamera();
        getSocket().emit('create-room');
    });
    
    const joinSessionBtn = document.getElementById('joinSessionBtn');
    joinSessionBtn.addEventListener('click', async () => {
        const roomId = document.getElementById('sessionIdInput').value.trim();
        if (roomId) {
            await startCamera();
            getSocket().emit('join-room', roomId);
        }
    });

    const startSessionBtn = document.getElementById('startSessionBtn');
    startSessionBtn.addEventListener('click', () => {
        const socket = getSocket();
        const roomId = document.getElementById('displaySessionId').textContent;
        socket.emit('start-session', roomId);
        showInstruction("Session starts in...", 3);
        setTimeout(() => {
            showScreen(document.getElementById('session-screen'));
            startSessionTimer();
            setupSnapButton();
        }, 3000); // Wait for instruction countdown to finish
    });
}

function setupSnapButton() {
    const snapButton = document.getElementById('snapButton');
    const socket = getSocket();
    snapButton.classList.remove('hidden');

    snapButton.addEventListener('click', async () => {
        showInstruction("3, 2, 1...", 3);

        setTimeout(async () => {
            const photoData = capturePhoto();
            capturedPhotos.push(photoData);
            photoCounter++;
            
            if (photoCounter >= 6) {
                // All photos captured, send to backend
                await sendPhotosToBackend();
            } else {
                showInstruction(`Next photo in...`, 3);
            }
        }, 3000); // Wait for snap countdown
    });
}

async function sendPhotosToBackend() {
    const formData = new FormData();
    const filter = getSelectedFilter();
    
    for (let i = 0; i < capturedPhotos.length; i++) {
        const blob = await fetch(capturedPhotos[i]).then(res => res.blob());
        formData.append('photos', blob, `photo${i}.jpeg`);
    }

    try {
        const response = await fetch('http://localhost:3000/process-photos', {
            method: 'POST',
            body: formData,
        });
        const data = await response.json();
        
        if (data.success) {
            const photoStrip = document.getElementById('photoStrip');
            photoStrip.src = `http://localhost:3000${data.url}`;
            showScreen(document.getElementById('final-screen'));
        } else {
            alert("Error processing photos. Please try again.");
        }
    } catch (error) {
        console.error('Error sending photos to backend:', error);
        alert('An error occurred. Please try again.');
    }
}