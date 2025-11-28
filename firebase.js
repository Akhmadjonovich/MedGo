// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase, ref, push, set, onValue, update } from "firebase/database";


const firebaseConfig = {
  apiKey: "AIzaSyBva-1BlxCK3cofgYxT0UW4fvaZk-_s3Pc",
  authDomain: "medgo-6ae27.firebaseapp.com",
  projectId: "medgo-6ae27",
  storageBucket: "medgo-6ae27.firebasestorage.app",
  messagingSenderId: "93512140884",
  appId: "1:93512140884:web:61aa7a9ecb7aaf9d3905c1",
  measurementId: "G-YSTNXWK8LK",
  databaseURL: "https://medgo-6ae27-default-rtdb.firebaseio.com/"   

};


const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export { db, ref, push, set, onValue, update };