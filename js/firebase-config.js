/* ==========================================================================
   Eng. Saif Al-Habsi - Official Firebase Web App & Cloud Firestore Integration
   Project ID: mrsaif-website
   ========================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Official Firebase Web App Configuration for Project ID: mrsaif-website
const firebaseConfig = {
  apiKey: "AIzaSyCHaaUbsGiFU52U0Ga8jIaRB9WCYFgWhbE",
  authDomain: "mrsaif-website.firebaseapp.com",
  projectId: "mrsaif-website",
  storageBucket: "mrsaif-website.firebasestorage.app",
  messagingSenderId: "919518978080",
  appId: "1:919518978080:web:967e2225485f3cf4d99c45"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore
const db = getFirestore(app);

/**
 * Saves consultation booking form submission directly to Cloud Firestore.
 * Target Collection: 'consultations'
 * @param {Object} bookingData
 */
export async function saveBookingToFirestore(bookingData) {
  try {
    const docRef = await addDoc(collection(db, "consultations"), {
      referenceId: bookingData.referenceId || bookingData.refId || "",
      clientName: bookingData.clientName || bookingData.name || "",
      country: bookingData.country || "",
      phone: bookingData.phone || "",
      email: bookingData.email || "",
      serviceCategory: bookingData.serviceCategory || bookingData.service || "",
      details: bookingData.details || "",
      urgency: bookingData.urgency || "",
      status: "new",
      createdAt: serverTimestamp()
    });
    console.log("🔥 Successfully saved consultation to Firestore with Document ID:", docRef.id);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error("❌ Error saving consultation to Firestore:", error);
    return { success: false, error: error.message || String(error) };
  }
}

// Attach function to global window scope for seamless calling in main.js
window.saveBookingToFirestore = saveBookingToFirestore;
