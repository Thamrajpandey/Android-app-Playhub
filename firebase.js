import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB0tA8Z9nydjzilv2JSopPtvhw7U2Fom10",
  authDomain: "playhub-9d739.firebaseapp.com",
  projectId: "playhub-9d739",
  storageBucket: "playhub-9d739.firebasestorage.app",
  messagingSenderId: "1028284371098",
  appId: "1:1028284371098:web:71e8b03bfefd13f63a4f23",
  measurementId: "G-GK54RWB573"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);