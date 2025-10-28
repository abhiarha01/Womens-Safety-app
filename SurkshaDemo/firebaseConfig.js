import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyCoAm70T-wZaX-jO6fKjLBYXRBjihb_aHc",
  authDomain: "suraksha-50eeb.firebaseapp.com",
  projectId: "suraksha-50eeb",
  storageBucket: "suraksha-50eeb.firebasestorage.app",
  messagingSenderId: "763012014485",
  appId: "1:763012014485:android:13b91020a4dd16f776d69c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth with persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
const db = getFirestore(app);

export { auth, db };
export default app;