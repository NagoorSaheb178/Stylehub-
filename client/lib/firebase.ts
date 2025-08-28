import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Validate Firebase environment variables
const validateFirebaseConfig = () => {
  const requiredVars = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };

  const missingVars = Object.entries(requiredVars)
    .filter(([_, value]) => !value || value.includes('demo'))
    .map(([key]) => key);

  if (missingVars.length > 0) {
    console.warn('⚠️ Firebase Configuration Warning:');
    console.warn('The following Firebase environment variables are missing or using demo values:');
    missingVars.forEach(varName => {
      console.warn(`- VITE_FIREBASE_${varName.toUpperCase()}`);
    });
    console.warn('\nUsing inline Firebase config fallback. Consider moving these to env vars.');

    // Fallback to provided inline config
    return {
      apiKey: "AIzaSyA1iyLXW6AMG1VO0c5QGYz5mXlZDfi6IVs",
      authDomain: "stylehub-183ea.firebaseapp.com",
      projectId: "stylehub-183ea",
      storageBucket: "stylehub-183ea.firebasestorage.app",
      messagingSenderId: "27822822579",
      appId: "1:27822822579:web:9aaf50d32b8f3ea6f1ccc6",
      measurementId: "G-0Z8SNF7EQJ",
    } as any;
  }

  return requiredVars;
};

const firebaseConfig = validateFirebaseConfig();

let app: any = null;
let auth: any = null;
let googleProvider: any = null;
let db: any = null;
let analytics: any = null;

try {
  // Initialize Firebase
  app = initializeApp(firebaseConfig);

  // Initialize Firebase Authentication and get a reference to the service
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();

  // Initialize Cloud Firestore and get a reference to the service
  db = getFirestore(app);

  // Only show success message if using real config
  if (!firebaseConfig.apiKey?.includes('demo')) {
    console.log('✅ Firebase initialized successfully');
  }

  // Initialize Analytics only in browser environments and when measurementId exists
  if (typeof window !== 'undefined' && (firebaseConfig as any).measurementId) {
    try {
      analytics = getAnalytics(app);
    } catch (_) {
      // ignore analytics init errors (e.g., unsupported environment)
    }
  }
} catch (error) {
  console.error('❌ Firebase initialization failed:', error);

  // Create mock objects to prevent app crashes
  auth = {
    currentUser: null,
    onAuthStateChanged: () => () => {},
    signInWithEmailAndPassword: () => Promise.reject(new Error('Firebase not configured')),
    createUserWithEmailAndPassword: () => Promise.reject(new Error('Firebase not configured')),
    signInWithPopup: () => Promise.reject(new Error('Firebase not configured')),
    signOut: () => Promise.reject(new Error('Firebase not configured')),
  };

  googleProvider = {};

  db = {
    collection: () => ({}),
    doc: () => ({}),
  };
}

export { auth, googleProvider, db, analytics };
export default app;
