const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
  ],
};

const TURN_URL = process.env.REACT_APP_TURN_URL;
const TURN_USER = process.env.REACT_APP_TURN_USER;
const TURN_CRED = process.env.REACT_APP_TURN_CREDENTIAL;

if (TURN_URL) {
  RTC_CONFIG.iceServers.push({
    urls: TURN_URL,
    username: TURN_USER || '',
    credential: TURN_CRED || '',
  });
}

export default RTC_CONFIG;
