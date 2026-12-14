// Bharat Furniture Firebase client configuration.
// This file contains the public web-app config; never put service-account credentials here.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAjx4q3YTeSQkVRTNBrJXE1pAMOpqW05lk",
  authDomain: "bharat-furniture-37d7a.firebaseapp.com",
  projectId: "bharat-furniture-37d7a",
  storageBucket: "bharat-furniture-37d7a.firebasestorage.app",
  messagingSenderId: "460883831244",
  appId: "1:460883831244:web:b6b7a7a0418d7f1fc6d569"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export { RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, signOut };
