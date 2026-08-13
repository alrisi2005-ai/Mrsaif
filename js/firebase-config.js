/* ==========================================================================
   Eng. Saif Al-Habsi - Firebase Web App & Cloud Firestore Integration
   Project ID: saif-project-aa8e3
   ========================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Provided Firebase Web App Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCSIPd2GI89LsjQCmccDfTmY_BIJ_Atz64",
  authDomain: "saif-project-aa8e3.firebaseapp.com",
  projectId: "saif-project-aa8e3",
  storageBucket: "saif-project-aa8e3.firebasestorage.app",
  messagingSenderId: "318938168768",
  appId: "1:318938168768:web:406b1ade96bb0a1c381c25",
  measurementId: "G-ZM01XV9ELL"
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
      clientName: bookingData.name || "",
      clientPhone: bookingData.phone || "",
      clientCompany: bookingData.company || "غير محدد / فرد",
      orgType: bookingData.orgType || "",
      businessSector: bookingData.businessSector || "",
      serviceType: bookingData.service || "",
      preferredDate: bookingData.date || "",
      preferredTime: bookingData.preferredTime || "",
      consultationDetails: bookingData.details || "",
      status: "new",
      createdAt: serverTimestamp()
    });
    console.log("🔥 Successfully saved booking to Firestore with Document ID:", docRef.id);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error("❌ Error saving booking to Firestore:", error);
    return { success: false, error };
  }
}

// Attach function to global window scope for seamless calling in main.js
window.saveBookingToFirestore = saveBookingToFirestore;
