import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Configuração do Firebase obtida do arquivo firebase-applet-config.json
const firebaseConfig = {
  projectId: "animated-block-qj1d7",
  appId: "1:1035376968226:web:d3ae490ffc43c1b4f6007b",
  apiKey: "AIzaSyB8Gcwjp_gG-caGTw64vaid4VDtA7bpXcw",
  authDomain: "animated-block-qj1d7.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-cc3c79e2-721d-4ab0-b8ef-e7506dcb1e9d",
  storageBucket: "animated-block-qj1d7.firebasestorage.app",
  messagingSenderId: "1035376968226"
};

// Inicializa o Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
