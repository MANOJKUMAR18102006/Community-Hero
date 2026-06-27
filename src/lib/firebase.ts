import { initializeApp } from "firebase/app";
import { initializeFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  projectId: "watchful-star-j8gvj",
  appId: "1:1070751620570:web:089bbf6af012210bbeb4e3",
  apiKey: "AIzaSyAlCwaKPkw1U0AvufY42VdClUuFcJSstto",
  authDomain: "watchful-star-j8gvj.firebaseapp.com",
  storageBucket: "watchful-star-j8gvj.firebasestorage.app",
  messagingSenderId: "1070751620570"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with custom database ID and long polling to prevent network connection errors in sandwich environment
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, "ai-studio-2b7c8391-6ea0-496a-b122-52540db7f103");
export const auth = getAuth(app);

