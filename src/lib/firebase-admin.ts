/**
 * Firebase Admin SDK – server-side only.
 * Uses application-default credentials or a service account JSON.
 * Falls back to the client project ID when no FIREBASE_SERVICE_ACCOUNT is set,
 * which works fine for Firestore with open security rules.
 */
import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let adminApp: App;
let adminDb: Firestore;

function initAdmin() {
  if (getApps().length > 0) {
    adminApp = getApps()[0];
  } else {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (serviceAccountJson) {
      try {
        const serviceAccount = JSON.parse(serviceAccountJson);
        adminApp = initializeApp({
          credential: cert(serviceAccount),
          projectId: serviceAccount.project_id,
        });
      } catch {
        // Fall through to default init
        adminApp = initializeApp({
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'codathon-28c2d',
        });
      }
    } else {
      // No service account – initialize with just projectId.
      // Works when Firestore rules allow read/write without auth.
      adminApp = initializeApp({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'codathon-28c2d',
      });
    }
  }

  adminDb = getFirestore(adminApp);
  // Use default Firestore database (not named)
  return adminDb;
}

export function getAdminDb(): Firestore {
  if (!adminDb) {
    return initAdmin();
  }
  return adminDb;
}

