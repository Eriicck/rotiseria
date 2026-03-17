import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCiymF8VaRWbKexOpM7kLQvwh7PzP2kgkE",
  authDomain: "rotiserias-react.firebaseapp.com",
  projectId: "rotiserias-react",
  storageBucket: "rotiserias-react.firebasestorage.app",
  messagingSenderId: "113354389545",
  appId: "1:113354389545:web:b3378a1f9f2116b09b8438",
  measurementId: "G-NPS9SJFNX4"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
