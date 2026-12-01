// TRexiBook — Firebase web-app config (PLACEHOLDER — paste your own values here)
// ---------------------------------------------------------------------------
// Where to get these values:
//   1. Go to https://console.firebase.google.com
//   2. Open your TRexiBook project (create one if needed — see README.md)
//   3. Project Settings (gear icon) > "Your apps" > Web app (</>) > create / open it
//   4. Copy the firebaseConfig object Firebase shows and paste the values
//      into the fields below, replacing the YOUR_... placeholders.
// Do NOT commit real keys for a different project, and NEVER put a password
// or any user's password in this file. These are client-side Firebase keys
// (safe to ship in a web app); security is enforced by firestore.rules
// and storage.rules, not by keeping these values secret.
//
// Until the placeholders below are replaced, the app shows a setup banner,
// the Dictionary works fully offline, and Messaging shows the setup message
// instead of crashing.
window.TREXIBOOK_FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// True only when the user has pasted a real config (no YOUR_ placeholder left).
window.TREXIBOOK_FIREBASE_CONFIGURED = (function () {
  var c = window.TREXIBOOK_FIREBASE_CONFIG || {};
  return Object.keys(c).every(function (k) {
    return typeof c[k] === "string" && c[k].length > 0 && c[k].indexOf("YOUR_") !== 0;
  });
})();
