import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCiymF8VaRwBkexOpM7kLQvwh7PzP2kgkE",
  authDomain: "rotiserias-react.firebaseapp.com",
  projectId: "rotiserias-react",
  storageBucket: "rotiserias-react.firebasestorage.app",
  messagingSenderId: "113354389545",
  appId: "1:113354389545:web:b3378a1f9f2116b09b8438",
  measurementId: "G-NPS9SJFNX4"
};

// Reusa la app si ya existe (evita el error "duplicate-app")
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
