// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCJXcyr9COpPaA2wK-Fj-chaFM8UQappoE",
  authDomain: "k1-arena-gym.firebaseapp.com",
  projectId: "k1-arena-gym",
  storageBucket: "k1-arena-gym.firebasestorage.app",
  messagingSenderId: "775202268700",
  appId: "1:775202268700:web:214da906d02fd53704e1d9",
  measurementId: "G-X1LNWQDL4B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

let analytics; 

if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { analytics };