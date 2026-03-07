// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCuADslYUJBKCDAZNXZPzVy8dNyL1xs04o",
  authDomain: "hacksphere-project.firebaseapp.com",
  projectId: "hacksphere-project",
  storageBucket: "hacksphere-project.firebasestorage.app",
  messagingSenderId: "596592140465",
  appId: "1:596592140465:web:7196507be6bbd00376c290"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);