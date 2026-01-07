# 🏆 Google Winter Hacks 2025 - RehabVision AI Setup Guide

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd rehab-vision-ai
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 3. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing
3. Enable Authentication → Google Sign-In
4. Create Firestore database (start in test mode)
5. Enable Storage
6. Copy config to `src/config/firebaseConfig.js`

### 4. Run the App

```bash
# Web (for MediaPipe)
npm run web

# iOS
npm run ios

# Android
npm run android
```

## 📁 Project Structure

```
rehab-vision-ai/
├── app/
│   ├── (tabs)/
│   │   ├── home.js          # Exercise library
│   │   ├── chat.js          # Gemini AI coach
│   │   └── history.js       # Progress tracking
│   └── exercise/
│       ├── camera.js         # Original camera (TensorFlow)
│       └── camera-enhanced.js # Enhanced camera (MediaPipe)
├── src/
│   ├── components/
│   │   ├── PoseCanvas.jsx    # Skeleton overlay
│   │   └── FeedbackPanel.jsx # Real-time feedback
│   ├── services/
│   │   ├── mediapipeService.js # MediaPipe integration
│   │   ├── geminiService.js    # Gemini AI
│   │   └── firebaseService.js  # Firebase operations
│   ├── utils/
│   │   ├── JointAnalyzer.js    # Clinical-grade angles
│   │   └── RepCounter.js       # Rep counting state machine
│   └── config/
│       └── firebaseConfig.js    # Firebase config
└── package.json
```

## 🎯 Key Features Implemented

### ✅ Core Infrastructure
- [x] Firebase Authentication (Google Sign-In)
- [x] Firestore database with offline persistence
- [x] Firebase Storage for pose snapshots
- [x] Environment variable configuration

### ✅ Pose Detection
- [x] MediaPipe Pose Landmarker integration
- [x] 3D world coordinates for accurate angles
- [x] Real-time skeleton overlay
- [x] 30 FPS optimization

### ✅ Clinical Analysis
- [x] JointAnalyzer with 3D angle calculations
- [x] Knee flexion analysis with compensations
- [x] Shoulder flexion analysis
- [x] Trunk angle calculation
- [x] Quality scoring (0-100%)

### ✅ Rep Counting
- [x] State machine (ready → down → hold → up)
- [x] Quality threshold validation
- [x] Fatigue index calculation
- [x] Rep data tracking

### ✅ AI Integration
- [x] Gemini 2.0 Flash with medical context
- [x] Real-time pose feedback
- [x] Personalized recovery plan generation
- [x] Chat interface with user context

### ✅ UI Components
- [x] PoseCanvas with skeleton overlay
- [x] FeedbackPanel with accuracy circle
- [x] Real-time corrections display
- [x] Rep counter display
- [x] History screen with progress charts

### ✅ Data Management
- [x] Session saving to Firestore
- [x] User profile management
- [x] Medical profile storage
- [x] Exercise configuration storage

## 🔧 Configuration

### Exercise Configuration

Each exercise in `src/data/exercises.js` includes:

```javascript
{
  id: '1',
  name: 'Knee Extension',
  poseConfig: {
    targetAngles: {
      kneeFlexion: 90,
      tolerance: 10
    },
    repCriteria: {
      downThreshold: 100,
      upThreshold: 160,
      minHoldTime: 2000
    }
  }
}
```

### MediaPipe Setup

MediaPipe currently works on **web platform only**. For native platforms, you'll need to:
1. Use Expo Camera for native camera access
2. Implement a bridge to native MediaPipe (requires custom native module)
3. Or use TensorFlow.js MoveNet (already implemented in `camera.js`)

## 🧪 Testing

### Test Pose Detection
1. Open `app/exercise/camera-enhanced.js`
2. Select an exercise
3. Click "Start Exercise"
4. Allow camera permissions
5. Perform the exercise
6. Verify skeleton overlay appears
7. Check real-time feedback

### Test Rep Counting
1. Perform slow, deliberate movements
2. Verify rep count increments only on valid reps
3. Check quality scores in session data

### Test Firebase
1. Sign in with Google
2. Complete an exercise session
3. Check Firestore console for saved session
4. View history screen to see saved sessions

## 🐛 Troubleshooting

### MediaPipe Not Loading
- **Issue**: "MediaPipe is only available on web platform"
- **Solution**: Run `npm run web` instead of native builds

### Camera Permissions
- **Issue**: Camera access denied
- **Solution**: 
  - Web: Check browser permissions
  - iOS: Add `NSCameraUsageDescription` to `app.json` (already added)
  - Android: Check `AndroidManifest.xml` permissions

### Firebase Errors
- **Issue**: "Firebase not initialized"
- **Solution**: Check `firebaseConfig.js` has correct credentials

### Gemini API Errors
- **Issue**: "API key invalid"
- **Solution**: 
  1. Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
  2. Add to `.env` as `EXPO_PUBLIC_GEMINI_API_KEY`

## 📊 Firestore Schema

### Users Collection
```
users/{userId}
  - profile: { name, email, photoURL }
  - medicalProfile: { primaryInjury, painLevel, ... }
  - stats: { totalSessions, avgAccuracy, ... }
```

### Sessions Collection
```
users/{userId}/sessions/{sessionId}
  - exerciseId: string
  - exerciseName: string
  - startTime: timestamp
  - durationSeconds: number
  - performance: {
      totalReps: number
      completedReps: number
      avgAccuracy: number
      repData: array
      fatigueIndex: number
    }
```

### Exercises Collection
```
exercises/{exerciseId}
  - name: string
  - category: string
  - config: { targetAngle, tolerance, ... }
  - instructions: array
```

## 🎬 Demo Checklist

Before presenting:

- [ ] Test on real device/browser
- [ ] Verify all exercises load
- [ ] Test Google Sign-In
- [ ] Complete at least 3 exercise sessions
- [ ] Verify sessions save to Firestore
- [ ] Check history screen shows data
- [ ] Test chat with Gemini
- [ ] Verify pose detection works
- [ ] Check rep counting accuracy
- [ ] Test form corrections display

## 🏆 Presentation Tips

1. **Start with Demo**: Show live exercise with pose detection
2. **Highlight Google Tech**: Mention MediaPipe, Gemini, Firebase
3. **Show Technical Depth**: Walk through JointAnalyzer algorithm
4. **Demonstrate Impact**: Show how it helps 5 billion people
5. **Address Questions**: Be ready to explain:
   - How 3D angles work
   - Rep counter state machine
   - Firebase offline persistence
   - Gemini medical context

## 📚 Resources

- [MediaPipe Docs](https://developers.google.com/mediapipe)
- [Gemini API Docs](https://ai.google.dev/gemini-api)
- [Firebase RN Docs](https://rnfirebase.io)
- [Expo Camera](https://docs.expo.dev/versions/latest/sdk/camera/)

## 🚨 Important Notes

1. **MediaPipe is Web-Only**: Current implementation works on web. For production native apps, consider:
   - Using TensorFlow.js MoveNet (already implemented)
   - Building custom native MediaPipe bridge
   - Using cloud-based pose detection API

2. **Gemini Live API**: The Live API requires `@google/genai` package which may not be fully compatible with Expo. Current implementation uses standard Gemini API with medical context.

3. **Firebase Offline**: Firestore offline persistence is enabled in the service. Test offline functionality before demo.

4. **Performance**: Pose detection runs at ~30 FPS on modern devices. Older devices may need lower frame rates.

## 🎯 Next Steps for Production

1. Add native MediaPipe support
2. Implement Gemini Live API with voice
3. Add more exercise types
4. Implement adaptive difficulty
5. Add progress charts with Chart.js
6. Add export PDF functionality
7. Implement push notifications
8. Add social sharing

---

**Built for Google Winter Hacks 2025** 🏆
