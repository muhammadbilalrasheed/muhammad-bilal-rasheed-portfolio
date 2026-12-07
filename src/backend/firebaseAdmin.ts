import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin with credentials from environment variables only
// Do NOT hardcode service account private keys
const projectId = process.env.FIREBASE_PROJECT_ID || 'professional-portfolio-a752e';
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

let adminApp: App;

if (getApps().length === 0) {
  if (clientEmail && privateKey) {
    adminApp = initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      storageBucket: `${projectId}.firebasestorage.app`,
    });
  } else {
    // Placeholder initialization without credentials until environment variables are supplied
    adminApp = initializeApp({
      projectId,
    });
  }
} else {
  adminApp = getApps()[0]!;
}

export const adminAuth: Auth = getAuth(adminApp);
export const adminDb: Firestore = getFirestore(adminApp);
export { adminApp };
export default adminApp;
