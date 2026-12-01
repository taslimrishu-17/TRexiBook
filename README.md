# TRexiBook — Dictionary & Messaging

TRexiBook — dual interface app.

- **Interface 1: Dictionary** — English to Bangla, Bangla to English, Synonyms & Antonyms, Vocabulary (A–Z + Word of the Day), Word Search (live, as you type), Recent Searches. Works **fully offline** from a built-in dataset of 160 common words.
- **Interface 2: Messaging** — Personal Chat, One-to-One Messaging, Group Chat, Voice Messages, Image & Document Sharing, Message Notifications, User Profile. Powered by **Firebase** (Auth + Firestore + Storage).

## Files

| File | What it is |
|---|---|
| `index.html` | App shell — Dictionary view, Messaging view, bottom nav (Dictionary / Messaging) |
| `styles.css` | Mobile-first styling, clean modern design |
| `app.js` | All logic — offline dictionary + Firebase messaging (guarded) |
| `firebase-config.js` | **Placeholder** Firebase web-app config — paste your own values here |
| `firestore.rules` | Firestore security rules (chats/groups only for participants) |
| `storage.rules` | Storage security rules (signed-in users only, own `uid` folder) |
| `README.md` | This file — setup steps |

## Security note

Passwords are handled **only by Firebase Auth**. This app never stores, logs, sends or emails any password. Firestore `users` documents hold only `uid`, `displayName`, `email`, `photoURL`, `createdAt`.

## Firebase setup (do this once)

1. **Create a project** at https://console.firebase.google.com — click **Add project**, name it `TRexiBook`, accept the defaults.
2. **Authentication** — left menu **Build > Authentication** > **Get started** > **Sign-in method** tab > enable **Email/Password** > Save.
3. **Firestore Database** — **Build > Firestore Database** > **Create database** > choose **Production mode** > pick a location (e.g. `asia-south1` for Bangladesh) > Enable.
4. **Storage** — **Build > Storage** > **Get started** > same location > Done.
5. **Web app config** — **Project Settings** (gear icon, top left) > **Your apps** > **Web app (`</>`)** > register app `TRexiBook` > copy the `firebaseConfig` object Firebase shows > paste each value into `firebase-config.js`, replacing the `YOUR_...` placeholders. Until you do this, the app shows a setup banner, Dictionary still works offline, and Messaging shows the setup message.
6. **Deploy the rules** — in the Firebase Console, **Firestore Database > Rules** tab: paste the contents of `firestore.rules` > **Publish**. Then **Storage > Rules** tab: paste the contents of `storage.rules` > **Publish**. (Or use the Firebase CLI: `firebase deploy --only firestore:rules,storage`.)
7. **Enable GitHub Pages** — in the GitHub repo **Settings > Pages** > **Build and deployment > Source: Deploy from a branch** > Branch: `main`, Folder: `/ (root)` > Save. The app goes live at `https://taslimrishu-17.github.io/TRexiBook/`.

## How to use

1. Open the app (GitHub Pages link above, or open `index.html` directly for the Dictionary).
2. **Dictionary** is the landing view: type a word, tap a result for its Bangla meaning, synonyms and antonyms; browse **Vocabulary** A–Z; see **Recent Searches**.
3. Tap **Messaging** in the bottom nav: sign up with email + password (or log in), then tap a person for a one-to-one chat, create a group, send text / voice / images / documents. Allow notifications when asked to get message alerts.

## Local development

No build step. Serve the folder over HTTP so the Firebase CDN imports work, e.g.:

```bash
python3 -m http.server 8000
# then open http://localhost:8000/
```

Opening `index.html` directly (`file://`) works for the Dictionary; Messaging needs HTTP(S) because Firebase is loaded from the CDN.

## What is NOT in v1

- No push notifications from a server (in-app badge + browser Notification API only).
- No password recovery email flow beyond Firebase Auth's built-in reset (add later if needed).
- Dictionary dataset is a built-in 160-word starter set — it can grow later.
