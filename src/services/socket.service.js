import { showScreen } from '../ui/ui.service.js';
import { initPeerConnection, handleOffer, handleAnswer, handleIceCandidate } from './webRtc.service.js';

let socket;

// Initializes the socket connection
export function initSocket() {
    socket = io('http://localhost:3000');

    socket.on('connect', () => {
        console.log('Connected to backend with ID:', socket.id);
    });

    socket.on('room-created', (roomId) => {
        console.log('Room created with ID:', roomId);
        const displaySessionId = document.getElementById('displaySessionId');
        displaySessionId.textContent = roomId;
        showScreen(document.getElementById('lobby-screen'));
        initPeerConnection(true, roomId); // The creator initiates the offer
    });

    socket.on('partner-connected', (roomId) => {
        console.log('Partner has connected!');
        const waitingMessage = document.getElementById('waitingMessage');
        const partnerConnectedMessage = document.getElementById('partnerConnectedMessage');
        const startSessionBtn = document.getElementById('startSessionBtn');
        waitingMessage.classList.add('hidden');
        partnerConnectedMessage.classList.remove('hidden');
        startSessionBtn.classList.remove('hidden');

        // The joiner initiates the peer connection after the creator
        // A better approach is to only run this if the current user is the "joiner"
        initPeerConnection(false, roomId); 
    });

    socket.on('room-full', () => {
        alert('This room is full or does not exist. Please try again.');
        showScreen(document.getElementById('welcome-screen'));
    });
    
    // === WebRTC Signaling ===
    socket.on('offer', (data) => {
        console.log('Received offer:', data.sdp);
        handleOffer(data.sdp, data.roomId);
    });

    socket.on('answer', (data) => {
        console.log('Received answer:', data.sdp);
        handleAnswer(data.sdp);
    });

    socket.on('ice-candidate', (data) => {
        console.log('Received ICE candidate:', data.candidate);
        handleIceCandidate(data.candidate);
    });
}

export function getSocket() {
    return socket;
}