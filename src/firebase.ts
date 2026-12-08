import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

export const firebaseConfig = {
  apiKey: "AIzaSyD0DiQZ6J_tB9xxqBTpVE2bDN0WL9NaafQ",
  authDomain: "professional-portfolio-a752e.firebaseapp.com",
  projectId: "professional-portfolio-a752e",
  storageBucket: "professional-portfolio-a752e.firebasestorage.app",
  messagingSenderId: "4963019209",
  appId: "1:4963019209:web:5a157139560859c73e6018",
  measurementId: "G-GHGP6Q0X1D"
};

// Initialize Firebase App
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore & Auth
export const db = getFirestore(app, 'default');
export const auth = getAuth(app);

// Guard analytics for browser environments only
export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {
    // Non-blocking in environments without analytics support
  });
}

export default app;
