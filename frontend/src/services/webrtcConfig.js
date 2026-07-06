const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'turn:57.156.67.91:3478' },
    { urls: 'turn:57.156.67.91:3478?transport=tcp' },
  ],
};

export default RTC_CONFIG;
