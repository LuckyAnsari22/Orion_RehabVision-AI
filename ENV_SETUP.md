# 🔑 Environment Variables Setup

## Quick Setup

1. **Create a `.env` file** in the root directory (`rehab-vision-ai/.env`)

2. **Add your API keys** to the `.env` file:

```env
# Gemini API Key
# Get from: https://makersuite.google.com/app/apikey
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Configuration
# Get from: Firebase Console > Project Settings > General
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

## How to Get Your API Keys

### Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and add to `.env` as `EXPO_PUBLIC_GEMINI_API_KEY`

### Firebase Configuration
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create a new one)
3. Click the gear icon ⚙️ > Project Settings
4. Scroll to "Your apps" section
5. If you don't have a web app, click "Add app" > Web
6. Copy the config values to your `.env` file

## Current Default Values

The app will use these default values if `.env` is not set:
- **Gemini**: Uses existing key (will work for testing)
- **Firebase**: Uses existing config (will work for testing)

## Important Notes

- ✅ The `.env` file is already in `.gitignore` (won't be committed)
- ✅ All environment variables must start with `EXPO_PUBLIC_` for Expo
- ✅ Restart the Expo server after changing `.env` values
- ✅ Never commit your `.env` file to Git

## After Adding Keys

1. Save the `.env` file
2. Restart Expo: `npm start` (or stop and restart)
3. The app will automatically use your keys
