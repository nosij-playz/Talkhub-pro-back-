import { Platform } from 'react-native';

const HOSTED_API_BASE = 'https://talkhub-pro-back.onrender.com';

const LOCAL_API_BASE = Platform.select({
  ios: 'http://localhost:5000',
  android: 'http://10.0.2.2:5000',
  default: 'http://localhost:5000'
});

// ✅ Toggle to switch between local and hosted backend
const USE_HOSTED = true;

export const API_BASE = USE_HOSTED
  ? (process.env.EXPO_PUBLIC_API_BASE || HOSTED_API_BASE)
  : LOCAL_API_BASE;

export const SOCKET_BASE = USE_HOSTED ? HOSTED_API_BASE : LOCAL_API_BASE;
export const HOSTED_BACKEND = HOSTED_API_BASE;

export default {
  API_BASE,
  SOCKET_BASE,
  HOSTED_BACKEND,
};
