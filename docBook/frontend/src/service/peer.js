const iceServers = [
  {
    urls: ["stun:stun.l.google.com:19302", "stun:global.stun.twilio.com:3478"],
  },
];

// Optional TURN relay for users behind strict NATs / corporate firewalls.
if (import.meta.env.VITE_TURN_URL) {
  iceServers.push({
    urls: import.meta.env.VITE_TURN_URL.split(","),
    username: import.meta.env.VITE_TURN_USERNAME,
    credential: import.meta.env.VITE_TURN_CREDENTIAL,
  });
}

/**
 * Creates a fresh RTCPeerConnection for one call.
 * A closed connection can't be reused, so every call gets its own.
 */
export function createPeerConnection() {
  return new RTCPeerConnection({ iceServers });
}
