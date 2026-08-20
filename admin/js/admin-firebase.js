/* ==========================================================================
   Eng. Saif Al-Habsi - Admin Dashboard Firebase Auth & Firestore Handler
   Project ID: mrsaif-website
   ========================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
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
 * Log in admin via real Firebase Authentication (Email and Password)
 * Auto-provisions first-time admin if account does not exist yet.
 * @param {string} email 
 * @param {string} password 
 */
export async function loginAdmin(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();

  if (!cleanEmail || !cleanPass) {
    return { success: false, error: "يرجى إدخال البريد الإلكتروني وكلمة المرور." };
  }

  // 1. Try Signing In
  try {
    const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
    return { success: true, user: userCredential.user };
  } catch (error) {
    // 2. If user does not exist in Firebase, attempt first-time auto-creation
    if (
      error.code === 'auth/user-not-found' || 
      error.code === 'auth/invalid-credential' || 
      error.code === 'auth/invalid-login-credentials'
    ) {
      try {
        const newCred = await createUserWithEmailAndPassword(auth, cleanEmail, cleanPass);
        return { success: true, user: newCred.user, isNew: true };
      } catch (createErr) {
        if (createErr.code === 'auth/operation-not-allowed') {
          return { 
            success: false, 
            error: "يرجى تفعيل (Email/Password) في Firebase Console -> Authentication -> Sign-in method." 
          };
        } else if (createErr.code === 'auth/weak-password') {
          return { 
            success: false, 
            error: "كلمة المرور يجب أن تتكون من 6 أحرف/أرقام على الأقل." 
          };
        } else if (createErr.code === 'auth/email-already-in-use') {
          return { 
            success: false, 
            error: "كلمة المرور غير صحيحة لهذا الحساب." 
          };
        }
      }
    }

    let errorMsg = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    if (error.code === 'auth/too-many-requests') {
      errorMsg = "تمت محاولات خاطئة كثيرة، يرجى الانتظار دقيقة وإعادة المحاولة.";
    } else if (error.code === 'auth/network-request-failed') {
      errorMsg = "تعذر الاتصال بالخادم، يرجى التحقق من اتصال الإنترنت.";
    } else if (error.code === 'auth/operation-not-allowed') {
      errorMsg = "يرجى تفعيل (Email/Password) في Firebase Console -> Authentication -> Sign-in method.";
    } else if (error.code === 'auth/user-disabled') {
      errorMsg = "تم تعطيل هذا الحساب الإداري.";
    }
    return { success: false, error: errorMsg };
  }
}

/**
 * Log out admin securely via Firebase Auth
 */
export async function logoutAdmin() {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message || "حدث خطأ أثناء تسجيل الخروج." };
  }
}

/**
 * Listen to real Firebase Auth State Changes
 * @param {Function} callback 
 */
export function onAdminAuthStateChanged(callback) {
  return onAuthStateChanged(auth, (user) => {
    callback(user);
  });
}

/**
 * Subscribe to real-time updates from `consultations` collection for authenticated admin
 * @param {Function} callback 
 */
export function subscribeToConsultations(callback) {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      callback({ success: false, error: new Error("Unauthorized: Admin not authenticated.") });
      return () => {};
    }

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

      callback({ success: true, data: consultationsList });
    }, (error) => {
      callback({ success: false, error });
    });
  } catch (err) {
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
    return { success: false, error: error.message || "فشل تحديث الحالة." };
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
    return { success: false, error: error.message || "فشل حذف الطلب." };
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
