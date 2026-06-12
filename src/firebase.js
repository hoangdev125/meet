import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Cấu hình Firebase thực tế từ console của Hoàng
const firebaseConfig = {
  apiKey: "AIzaSyDtWywXQ9yoUdqfQNygt6CQpz1aWs63S-I",
  authDomain: "meet-40572.firebaseapp.com",
  projectId: "meet-40572",
  storageBucket: "meet-40572.firebasestorage.app",
  messagingSenderId: "105884441187",
  appId: "1:105884441187:web:9b29497bab32cac5b37656",
  measurementId: "G-B0HQE22M8D"
};

// Khởi tạo Firebase App
const app = initializeApp(firebaseConfig);

// Khởi tạo Firestore Database để làm WebRTC Signaling
const db = getFirestore(app);

export { db };
export default app;