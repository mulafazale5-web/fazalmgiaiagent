import {
  initializeApp,
  getApps,
  getApp,
  cert,
  type App,
  type ServiceAccount,
} from "firebase-admin/app";
import { getAuth, type DecodedIdToken } from "firebase-admin/auth";

const PROJECT_ID =
  process.env.FIREBASE_PROJECT_ID ||
  process.env.VITE_FIREBASE_PROJECT_ID ||
  "shining-semiotics-mf6jr";

const DATABASE_URL =
  process.env.FIREBASE_DATABASE_URL ||
  process.env.VITE_FIREBASE_DATABASE_URL ||
  `https://${PROJECT_ID}-default-rtdb.firebaseio.com`;

function getOrInitAdminApp(): App {
  if (getApps().length > 0) {
    return getApp();
  }

  const serviceAccountRaw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (serviceAccountRaw) {
    try {
      const parsed = JSON.parse(serviceAccountRaw) as ServiceAccount;
      return initializeApp({
        credential: cert(parsed),
        projectId: parsed.projectId || PROJECT_ID,
        databaseURL: DATABASE_URL,
      });
    } catch (err) {
      console.error("Invalid FIREBASE_SERVICE_ACCOUNT_JSON format:", err);
    }
  }

  // Fallback initialization: works for verifyIdToken(token) without IAM.
  return initializeApp({
    projectId: PROJECT_ID,
    databaseURL: DATABASE_URL,
  });
}

export function getAdminAuth() {
  const app = getOrInitAdminApp();
  return getAuth(app);
}

export async function verifyBearerToken(
  authHeader: string | null | undefined
): Promise<DecodedIdToken | null> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const idToken = authHeader.slice("Bearer ".length).trim();
  if (!idToken) return null;

  try {
    const adminAuth = getAdminAuth();
    return await adminAuth.verifyIdToken(idToken);
  } catch (err) {
    console.error("Firebase ID token verification failed:", err);
    return null;
  }
}

export { PROJECT_ID, DATABASE_URL };
