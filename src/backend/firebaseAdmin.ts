import { initializeApp, getApps, cert, applicationDefault, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin with credentials from environment variables or Application Default Credentials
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
      projectId,
      storageBucket: `${projectId}.firebasestorage.app`,
    });
  } else {
    // Initialise with Application Default Credentials (ADC) for Google Cloud Shell / GCP
    adminApp = initializeApp({
      credential: applicationDefault(),
      projectId,
      storageBucket: `${projectId}.firebasestorage.app`,
    });
  }
} else {
  adminApp = getApps()[0]!;
}

export const adminAuth: Auth = getAuth(adminApp);
export const adminDb: Firestore = getFirestore(adminApp, 'default');
export { adminApp };
export default adminApp;
