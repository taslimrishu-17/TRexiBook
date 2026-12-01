// TRexiBook — Firebase web-app config (project: trexibook, set 2026-12-01)
// Firebase Console: trexibook, web app "TRexiBook"
// These are client-side Firebase keys (safe to ship in a web app);
// security is enforced by firestore.rules and storage.rules.
// NEVER put a password or any user's password in this file.
window.TREXIBOOK_FIREBASE_CONFIG = {
  apiKey: "AIzaSyDF7M2fOkbPuFdbNg1qhuz7WdOV1wBFEGc",
  authDomain: "trexibook.firebaseapp.com",
  projectId: "trexibook",
  storageBucket: "trexibook.firebasestorage.app",
  messagingSenderId: "161926315549",
  appId: "1:161926315549:web:80457970144a70e3f690f4"
};

// True only when the user has pasted a real config (no YOUR_ placeholder left).
window.TREXIBOOK_FIREBASE_CONFIGURED = (function () {
  var c = window.TREXIBOOK_FIREBASE_CONFIG || {};
  return Object.keys(c).every(function (k) {
    return typeof c[k] === "string" && c[k].length > 0 && c[k].indexOf("YOUR_") !== 0;
  });
})();
