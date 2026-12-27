import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD5CfF8PVNQ3RST_UHP46pK8ZIIQ8Nz4mc",
  authDomain: "clube-do-ando.firebaseapp.com",
  projectId: "clube-do-ando",
  storageBucket: "clube-do-ando.firebasestorage.app",
  messagingSenderId: "49060417295",
  appId: "1:49060417295:web:5ee82685e6dacf2a87387a",
  measurementId: "G-FJCTZ23GKE"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
