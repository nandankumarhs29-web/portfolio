import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// Firebase configuration - Updated with user credentials
const firebaseConfig = {
  apiKey: "AIzaSyD_Wfw7w-H1zMiHpzbjyZJ5N7wVz_j5J50",
  authDomain: "portfolio2-567a0.firebaseapp.com",
  databaseURL: "https://portfolio2-567a0-default-rtdb.firebaseio.com",
  projectId: "portfolio2-567a0",
  storageBucket: "portfolio2-567a0.firebasestorage.app",
  messagingSenderId: "897584418252",
  appId: "1:897584418252:web:befbec2d1de418411ca169",
  measurementId: "G-1HXR4FB46C"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const db = getDatabase(app);
export const auth = getAuth(app);
