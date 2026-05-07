import { auth } from "./firebase.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// Login function
export function login(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

// Logout function
export function logout() {
  return signOut(auth);
}

// Check if user is logged in
export function getCurrentUser() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      resolve(user);
    });
  });
}

// Real-time auth state listener
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}
