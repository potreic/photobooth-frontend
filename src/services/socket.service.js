import { showScreen } from '../ui/ui.service.js';
import { initPeerConnection, handleOffer, handleAnswer, handleIceCandidate } from './webRtc.service.js';

let socket;

export function initSocket() {
    socket = io('http://localhost:3000');

    socket.on('connect', () => {
        console.log('Connected to backend with ID:', socket.id);
    });

    socket.on('room-created', (roomId) => {
        const displaySessionId = document.getElementById('displaySessionId');
        displaySessionId.textContent = roomId;
        showScreen(document.getElementById('lobby-screen'));
        initPeerConnection(true, roomId); 
    });

    socket.on('partner-connected', (roomId) => {
        const waitingMessage = document.getElementById('waitingMessage');
        const partnerConnectedMessage = document.getElementById('partnerConnectedMessage');
        const startSessionBtn = document.getElementById('startSessionBtn');
        waitingMessage.classList.add('hidden');
        partnerConnectedMessage.classList.remove('hidden');
        startSessionBtn.classList.remove('hidden');
        initPeerConnection(false, roomId);
    });

    socket.on('room-full', () => {
        alert('This room is full or does not exist. Please try again.');
        showScreen(document.getElementById('welcome-screen'));
    });

    socket.on('session-started', () => {
        showScreen(document.getElementById('session-screen'));
        // Logic to start the countdown will be in main.js
    });

    socket.on('session-expired', () => {
        alert('Your 5-minute session has ended.');
        showScreen(document.getElementById('final-screen'));
    });

    // === WebRTC Signaling ===
    socket.on('offer', (data) => {
        handleOffer(data.sdp, data.roomId);
    });

    socket.on('answer', (data) => {
        handleAnswer(data.sdp);
    });

    socket.on('ice-candidate', (data) => {
        handleIceCandidate(data.candidate);
    });
}

export function getSocket() {
    return socket;
}