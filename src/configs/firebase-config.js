import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore, serverTimestamp } from 'firebase/firestore';
import appletFirebaseConfig from '../../firebase-applet-config.json';

const hasAppletConfig = Boolean(
  appletFirebaseConfig?.apiKey &&
    appletFirebaseConfig?.projectId &&
    appletFirebaseConfig.projectId !== 'remixed-project-id'
);

const firebaseConfig = hasAppletConfig
  ? appletFirebaseConfig
  : {
      apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
      authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
      storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.REACT_APP_FIREBASE_APP_ID,
      firestoreDatabaseId: process.env.REACT_APP_FIREBASE_DATABASE_ID,
    };

let app = null;
let db = null;
let auth = null;

try {
  if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId) {
    console.warn('Firebase is disabled: missing Firebase configuration.');
  } else {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    db = firebaseConfig.firestoreDatabaseId
      ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
      : getFirestore(app);
    auth = getAuth(app);
  }
} catch (error) {
  console.error('Firebase init failed:', error);
  db = null;
  auth = null;
}

export async function testConnection() {
  if (!db) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

if (typeof window !== 'undefined' && db) {
  testConnection();
}

export { app, auth, db, serverTimestamp };
export default db;
