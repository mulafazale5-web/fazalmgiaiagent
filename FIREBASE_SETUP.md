# Firebase Authentication & Realtime Database Setup Guide

This guide explains how to finalize the Firebase Console configuration for **Fazal AI Assistant** (`projectId: shining-semiotics-mf6jr`).

---

## 1. Enable Email/Password Authentication

1. Open the [Firebase Console](https://console.firebase.google.com/) and select project **`shining-semiotics-mf6jr`**.
2. Go to **Build > Authentication > Sign-in method**.
3. Click **Add new provider** (or edit **Email/Password**), enable **Email/Password**, and click **Save**.
4. *(Recommended)* Under **Authentication > Settings > Authorized domains**, verify that your preview/production domains (e.g., `localhost`, your Cloud Run URL, and your Netlify domain such as `your-site.netlify.app`) are listed.

---

## 2. Firebase Realtime Database Rules (Feedback Storage)

Only feedback records are stored in Firebase Realtime Database (`feedback/`). Chat history stays in the browser's `localStorage`.

1. Go to **Build > Realtime Database** in Firebase Console and create your database if not already created.
2. Open the **Rules** tab, apply `/database.rules.json`, and click **Publish**:

```json
{
  "rules": {
    "feedback": {
      ".read": false,
      "$feedbackId": {
        ".write": "auth != null && !data.exists() && newData.exists() && newData.child('userId').val() === auth.uid && newData.child('userEmail').val() === auth.token.email",
        ".validate": "newData.hasChildren(['userId', 'userName', 'userEmail', 'message', 'timestamp']) && newData.child('userName').isString() && newData.child('userName').val().length > 0 && newData.child('userName').val().length <= 120 && newData.child('userEmail').isString() && newData.child('message').isString() && newData.child('message').val().length > 0 && newData.child('message').val().length <= 2000 && newData.child('timestamp').isNumber() && (!newData.child('rating').exists() || (newData.child('rating').isNumber() && newData.child('rating').val() >= 1 && newData.child('rating').val() <= 5))"
      }
    },
    "$other": {
      ".read": false,
      ".write": false
    }
  }
}
```

---

## 3. Environment Variables Summary

- `GEMINI_API_KEY`: Your Gemini API key (server-side only)
- `FIREBASE_DATABASE_URL`: Your Firebase Realtime Database URL (if different from default)
- `VITE_FIREBASE_DATABASE_URL`: Your Firebase Realtime Database URL for the client (if different from default)

For Netlify, `netlify.toml` is configured to build with `vite build`, publish `dist/`, and deploy serverless functions from `netlify/functions/` (`/api/chat`, `/api/auth/session`).
