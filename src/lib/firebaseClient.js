import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDS-l3rxDR-kcsTYxrq0YEcOufH67NPTzU",
  authDomain: "netchat-332f9.firebaseapp.com",
  projectId: "netchat-332f9",
  storageBucket: "netchat-332f9.firebasestorage.app",
  messagingSenderId: "926733241063",
  appId: "1:926733241063:web:898ad1d7e1d9df1f9e3042",
  measurementId: "G-Q95MSVLL1J"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
