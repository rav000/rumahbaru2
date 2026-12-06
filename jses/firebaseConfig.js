// Hanya inisialisasi Firebase. Logika form RSVP & buku tamu ada di rsvp.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC-fP-uwqG9-Rj9M-kFbsvyQkTld-Jmj40",
  authDomain: "tampunganrumahbaru.firebaseapp.com",
  projectId: "tampunganrumahbaru",
  appId: "1:429517174589:web:8f5612adee09ee8fbf3754"
};

export const db = getFirestore(initializeApp(firebaseConfig));
