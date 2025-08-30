import { getSocket } from './socket.service.js';

let peerConnection;
let localStream;
const remoteVideo = document.getElementById('remoteVideo');

const ICE_SERVERS = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
    ],
};

// Function to start the camera and get the local stream
export async function startCamera() {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        const localVideo = document.getElementById('localVideo');
        localVideo.srcObject = localStream;
        return localStream;
    } catch (err) {
        console.error('Error accessing media devices.', err);
    }
}

// Function to initialize the peer connection
export function initPeerConnection(isCreator, roomId) {
    const socket = getSocket();
    peerConnection = new RTCPeerConnection(ICE_SERVERS);

    // Add local stream tracks to the peer connection
    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });

    // Event listener to receive remote streams
    peerConnection.ontrack = (event) => {
        remoteVideo.srcObject = event.streams[0];
    };

    // Event listener to get ICE candidates and send them to the backend
    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            socket.emit('ice-candidate', { candidate: event.candidate, roomId });
        }
    };

    // If this user is the room creator, create an offer
    if (isCreator) {
        peerConnection.createOffer()
            .then(offer => peerConnection.setLocalDescription(offer))
            .then(() => {
                socket.emit('offer', { sdp: peerConnection.localDescription, roomId });
            });
    }
}

// Function to handle a received offer
export function handleOffer(offer, roomId) {
    const socket = getSocket();
    peerConnection.setRemoteDescription(offer)
        .then(() => peerConnection.createAnswer())
        .then(answer => peerConnection.setLocalDescription(answer))
        .then(() => {
            socket.emit('answer', { sdp: peerConnection.localDescription, roomId });
        });
}

// Function to handle a received answer
export function handleAnswer(answer) {
    peerConnection.setRemoteDescription(answer);
}

// Function to handle a received ICE candidate
export function handleIceCandidate(candidate) {
    peerConnection.addIceCandidate(candidate);
}

// Clean up the peer connection and streams
export function closeConnection() {
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
    }
}