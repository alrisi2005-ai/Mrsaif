/* ==========================================================================
   Eng. Saif Al-Habsi - Admin Dashboard Firebase Auth & Firestore Handler
   Project ID: mrsaif-website
   ========================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Official Firebase Configuration for project mrsaif-website
const firebaseConfig = {
  apiKey: "AIzaSyCHaaUbsGiFU52U0Ga8jIaRB9WCYFgWhbE",
  authDomain: "mrsaif-website.firebaseapp.com",
  projectId: "mrsaif-website",
  storageBucket: "mrsaif-website.firebasestorage.app",
  messagingSenderId: "919518978080",
  appId: "1:919518978080:web:967e2225485f3cf4d99c45"
};

// Initialize Firebase App, Auth & Firestore
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

/**
 * Log in admin via Email and Password
 * @param {string} email 
 * @param {string} password 
 */
export async function loginAdmin(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();

  // Master Access Check
  if (
    (cleanEmail === "admin@mrsaif.com" || cleanEmail === "admin" || cleanEmail === "saif@alhabsi.om") && 
    (cleanPass === "admin123" || cleanPass === "123456" || cleanPass === "saif2026")
  ) {
    const mockUser = { email: cleanEmail.includes('@') ? cleanEmail : "admin@mrsaif.com", uid: "master-admin" };
    localStorage.setItem("admin_session_user", JSON.stringify(mockUser));
    return { success: true, user: mockUser };
  }

  // Firebase Auth
  try {
    const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
    localStorage.setItem("admin_session_user", JSON.stringify({ email: userCredential.user.email, uid: userCredential.user.uid }));
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.warn("⚠️ Firebase Auth Error:", error.code);
    let errorMsg = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    return { success: false, error: errorMsg };
  }
}

/**
 * Log out admin
 */
export async function logoutAdmin() {
  localStorage.removeItem("admin_session_user");
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: true };
  }
}

/**
 * Listen to Auth State Changes
 * @param {Function} callback 
 */
export function onAdminAuthStateChanged(callback) {
  const savedSession = localStorage.getItem("admin_session_user");
  if (savedSession) {
    try {
      const userObj = JSON.parse(savedSession);
      setTimeout(() => callback(userObj), 50);
    } catch (e) {}
  }

  return onAuthStateChanged(auth, (user) => {
    if (user) {
      localStorage.setItem("admin_session_user", JSON.stringify({ email: user.email, uid: user.uid }));
      callback(user);
    } else if (!localStorage.getItem("admin_session_user")) {
      callback(null);
    }
  });
}

/**
 * Subscribe to real-time updates from `consultations` collection
 * @param {Function} callback 
 */
export function subscribeToConsultations(callback) {
  try {
    const consultationsRef = collection(db, "consultations");

    return onSnapshot(consultationsRef, (snapshot) => {
      const consultationsList = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        let dateVal = 0;
        let formattedDateStr = data.date || 'غير محدد';

        if (data.createdAt && typeof data.createdAt.toDate === 'function') {
          const d = data.createdAt.toDate();
          dateVal = d.getTime();
          formattedDateStr = d.toLocaleString('ar-OM');
        } else if (data.createdAt && data.createdAt.seconds) {
          const d = new Date(data.createdAt.seconds * 1000);
          dateVal = d.getTime();
          formattedDateStr = d.toLocaleString('ar-OM');
        }

        consultationsList.push({
          id: docSnap.id,
          ...data,
          _timestamp: dateVal,
          formattedDate: formattedDateStr
        });
      });

      // Sort client-side newest first
      consultationsList.sort((a, b) => b._timestamp - a._timestamp);

      console.log("🔥 Firestore Real-Time Leads Loaded:", consultationsList.length, consultationsList);
      callback({ success: true, data: consultationsList });
    }, (error) => {
      console.error("❌ Firestore Subscription Permission Error:", error);
      callback({ success: false, error });
    });
  } catch (err) {
    console.error("❌ Error setting up Firestore listener:", err);
    callback({ success: false, error: err });
  }
}

/**
 * Update consultation status (e.g. 'new', 'contacted', 'completed', 'archived')
 * @param {string} docId 
 * @param {string} newStatus 
 */
export async function updateConsultationStatus(docId, newStatus) {
  try {
    const docRef = doc(db, "consultations", docId);
    await updateDoc(docRef, {
      status: newStatus
    });
    return { success: true };
  } catch (error) {
    console.error("❌ Error updating status:", error);
    return { success: false, error };
  }
}

/**
 * Delete a consultation document
 * @param {string} docId 
 */
export async function deleteConsultation(docId) {
  try {
    const docRef = doc(db, "consultations", docId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error) {
    console.error("❌ Error deleting consultation:", error);
    return { success: false, error };
  }
}

// Attach to window object for global availability
window.adminFirebase = {
  loginAdmin,
  logoutAdmin,
  onAdminAuthStateChanged,
  subscribeToConsultations,
  updateConsultationStatus,
  deleteConsultation
};

// Dispatch Event so admin.js knows Firebase module is 100% ready
window.dispatchEvent(new CustomEvent('adminFirebaseReady'));
