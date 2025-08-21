// firebaseConfig.js
// Configuración y conexión a Firebase para tu app React Native
import { initializeApp } from 'firebase/app';
// Si usas Firestore, importa también:
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyA5kDskPAMgoTg6SvtkgwgDQ4UWhLnJJMI",
  authDomain: "gestion-de-pedidos-2b50f.firebaseapp.com",
  projectId: "gestion-de-pedidos-2b50f",
  storageBucket: "gestion-de-pedidos-2b50f.firebasestorage.app",
  messagingSenderId: "1001049015098",
  appId: "1:1001049015098:web:0680dedce4bba2fa73c603",
  measurementId: "G-GXK82MQS5V"
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
// Inicializa Firestore
const db = getFirestore(app);
// Inicializa Auth
const auth = getAuth(app);

export { app, db, auth };
