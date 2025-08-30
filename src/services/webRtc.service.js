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

// Function to capture a photo from the local video feed
export function capturePhoto() {
    const localVideo = document.getElementById('localVideo');
    const canvas = document.createElement('canvas');
    canvas.width = localVideo.videoWidth;
    canvas.height = localVideo.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(localVideo, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg'); // Returns a base64 encoded image
}

export function initPeerConnection(isCreator, roomId) {
    const socket = getSocket();
    peerConnection = new RTCPeerConnection(ICE_SERVERS);

    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });

    peerConnection.ontrack = (event) => {
        remoteVideo.srcObject = event.streams[0];
    };

    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            socket.emit('ice-candidate', { candidate: event.candidate, roomId });
        }
    };

    if (isCreator) {
        peerConnection.createOffer()
            .then(offer => peerConnection.setLocalDescription(offer))
            .then(() => {
                socket.emit('offer', { sdp: peerConnection.localDescription, roomId });
            });
    }
}

export function handleOffer(offer, roomId) {
    const socket = getSocket();
    peerConnection.setRemoteDescription(offer)
        .then(() => peerConnection.createAnswer())
        .then(answer => peerConnection.setLocalDescription(answer))
        .then(() => {
            socket.emit('answer', { sdp: peerConnection.localDescription, roomId });
        });
}

export function handleAnswer(answer) {
    peerConnection.setRemoteDescription(answer);
}

export function handleIceCandidate(candidate) {
    peerConnection.addIceCandidate(candidate);
}

export function closeConnection() {
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
    }
}