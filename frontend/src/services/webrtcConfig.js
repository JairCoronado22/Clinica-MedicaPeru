const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'turn:57.156.67.91:3478', username: 'clinica', credential: 'Clinica2024Turn' },
    { urls: 'turn:57.156.67.91:3478?transport=tcp', username: 'clinica', credential: 'Clinica2024Turn' },
  ],
};

export default RTC_CONFIG;
