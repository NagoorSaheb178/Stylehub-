# 🔥 Firebase Setup Guide for StyleHub

## Quick Setup (5 minutes)

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a project" or "Add project"
3. Enter project name: `stylehub-ecommerce` (or your preferred name)
4. Disable Google Analytics for now (you can enable later)
5. Click "Create project"

### 2. Set up Web App
1. In your Firebase project dashboard, click the **Web icon** (`</>`)
2. Enter app nickname: `StyleHub Web App`
3. **Don't** check "Set up Firebase Hosting" for now
4. Click "Register app"
5. **Copy the config object** - you'll need these values!

### 3. Enable Authentication
1. In the left sidebar, click **"Authentication"**
2. Click **"Get started"**
3. Go to **"Sign-in method"** tab
4. Enable **"Email/Password"** - click and toggle it on
5. Enable **"Google"** - click, toggle on, enter your email as support email

### 4. Create Firestore Database
1. In the left sidebar, click **"Firestore Database"**
2. Click **"Create database"**
3. Choose **"Start in test mode"** (we'll secure it later)
4. Select a location (choose closest to your users)
5. Click "Done"

### 5. Set Environment Variables

Copy your Firebase config values and set them in the environment:

**Option A: Using the UI (easiest)**
- Use the provided configuration banner in the app to set values

**Option B: Using the console:**
```bash
# Replace with your actual values from Firebase config
export VITE_FIREBASE_API_KEY="your_api_key_here"
export VITE_FIREBASE_AUTH_DOMAIN="your_project_id.firebaseapp.com"
export VITE_FIREBASE_PROJECT_ID="your_project_id"
export VITE_FIREBASE_STORAGE_BUCKET="your_project_id.appspot.com"
export VITE_FIREBASE_MESSAGING_SENDER_ID="your_sender_id"
export VITE_FIREBASE_APP_ID="your_app_id"
```

**Option C: Create .env file:**
```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 6. Test the Setup
1. Restart your development server
2. The yellow configuration banner should disappear
3. Try registering a new account or signing in with Google
4. Check the Firebase Console > Authentication to see registered users

## 🔧 Troubleshooting

### "Firebase: Error (auth/invalid-api-key)"
- Check that your API key is correct and not a demo value
- Make sure environment variables are set properly
- Restart your development server after setting variables

### "Firebase: Error (auth/unauthorized-domain)"
- Go to Authentication > Settings > Authorized domains
- Add your development domain (usually `localhost`)

### Google Sign-In Issues
- Ensure Google sign-in is enabled in Authentication > Sign-in method
- Set up OAuth consent screen in Google Cloud Console if needed

### Database Permission Issues
- Go to Firestore Database > Rules
- For development, use these rules (make them secure for production):
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 📧 Email Setup (Optional)
For order confirmation emails, set up Nodemailer:
```env
NODEMAILER_USER=your_email@gmail.com
NODEMAILER_PASS=your_gmail_app_password
```

## 🚀 Production Security
Before deploying to production:
1. Secure Firestore rules
2. Set up proper domain authorization
3. Review Firebase security checklist
4. Enable App Check for additional security

## Need Help?
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Web Setup Guide](https://firebase.google.com/docs/web/setup)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
