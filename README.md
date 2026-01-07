# 🏥 RehabVision AI

**AI-Powered Physical Therapy & Rehabilitation Platform**

[![React Native](https://img.shields.io/badge/React%20Native-0.73-blue.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-50-black.svg)](https://expo.dev/)
[![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-4.x-orange.svg)](https://www.tensorflow.org/js)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## 🎯 Overview

RehabVision AI is a cutting-edge rehabilitation platform that uses **real-time pose detection** and **AI coaching** to help patients recover from injuries with proper form and guidance. Built with React Native and powered by Google's MoveNet and Gemini AI.

### ✨ Key Features

- 🎥 **Real-Time Pose Detection** - Track your movements with 30 FPS accuracy using MoveNet
- 📊 **Live Form Feedback** - Get instant corrections and guidance during exercises
- 🔢 **Automatic Rep Counting** - Smart state machine tracks your progress
- 🎯 **Accuracy Scoring** - Real-time form quality assessment (0-100%)
- 🤖 **AI Coach** - Chat with Gemini-powered physiotherapy assistant
- 📈 **Progress Tracking** - Monitor your recovery journey over time
- 🎨 **Beautiful UI** - Modern, accessible design with Material Design 3

## 🚀 Tech Stack

### Frontend
- **React Native** - Cross-platform mobile framework
- **Expo** - Development platform and tooling
- **React Native Paper** - Material Design components
- **Expo Router** - File-based routing

### AI & ML
- **TensorFlow.js** - Machine learning in JavaScript
- **MoveNet** - Real-time pose detection (17 keypoints @ 30 FPS)
- **Google Gemini AI** - Conversational AI coach
- **WebGL/WebGPU** - Hardware-accelerated inference

### Backend
- **Firebase Authentication** - User management
- **Firestore** - Real-time database
- **Firebase Storage** - Media storage

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Git
- A code editor (VS Code recommended)

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/LuckyAnsari22/rehab-vision-ai.git
cd rehab-vision-ai
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
# Create .env file
cp .env.example .env

# Add your API keys
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

4. **Start the development server**
```bash
npx expo start --web
```

5. **Open in browser**
Navigate to `http://localhost:8081` (or the port shown in terminal)

## 🔑 Getting API Keys

### Gemini API Key
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and add to `.env`

### Firebase Configuration
1. Create a project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication, Firestore, and Storage
3. Add your Firebase config to `src/config/firebase.js`

## 📱 Usage

### Starting an Exercise
1. Navigate to the **Heal** tab
2. Select an exercise (e.g., Knee Extension)
3. Read the instructions
4. Click **Start** to begin camera session
5. Follow the on-screen guidance

### Using AI Coach
1. Navigate to the **AI Coach** tab
2. Ask questions about exercises, form, or recovery
3. Get personalized advice based on your profile

### Tracking Progress
1. Navigate to the **Progress** tab
2. View your weekly adherence
3. Review past session details

## 🏗️ Project Structure

```
rehab-vision-ai/
├── app/                      # Expo Router pages
│   ├── (tabs)/              # Tab navigation screens
│   │   ├── home.js          # Exercise library
│   │   ├── chat.js          # AI Coach
│   │   └── history.js       # Progress tracking
│   └── exercise/            # Exercise flow
│       ├── instructions.js  # Pre-exercise guide
│       └── camera.js        # Pose detection screen
├── src/
│   ├── data/
│   │   └── exercises.js     # Exercise configurations
│   ├── services/
│   │   ├── geminiService.js # AI integration
│   │   └── firebaseService.js # Backend integration
│   └── config/
│       └── firebase.js      # Firebase setup
├── assets/                  # Images and icons
├── .env.example            # Environment template
└── package.json            # Dependencies

```

## 🎨 Features in Detail

### Real-Time Pose Detection
- **17 keypoint tracking** (shoulders, elbows, wrists, hips, knees, ankles, etc.)
- **Pose smoothing** to reduce jitter
- **Frame rate control** for consistent 30 FPS
- **Confidence filtering** to ignore low-quality detections

### Form Analysis
- **Angle calculations** for joint positions
- **Posture alignment** checks
- **Movement phase detection** (ready → down → up)
- **Deviation scoring** from ideal form

### AI Coaching
- **Context-aware responses** based on user profile
- **Exercise-specific guidance**
- **Safety recommendations**
- **Motivational support**

## 🧪 Testing

### Run the Camera Screen
```bash
# Start dev server
npx expo start --web

# Navigate to
http://localhost:8081/exercise/camera?id=1
```

### Test Pose Detection
1. Allow camera access
2. Stand 6-8 feet from camera
3. Ensure full body is visible
4. Perform exercise slowly
5. Check FPS counter (should be 25-30)

## 📊 Performance

- **FPS**: 25-30 on modern hardware
- **Latency**: <50ms pose detection
- **Accuracy**: ±2° angle measurement
- **Model Size**: ~5MB (MoveNet Lightning)

## 🐛 Troubleshooting

### Camera Not Working
- Check browser permissions
- Ensure HTTPS or localhost
- Close other apps using camera
- Try different browser (Chrome recommended)

### Low FPS
- Close other browser tabs
- Update graphics drivers
- Use Chrome for best WebGL support
- Check CPU usage

### AI Coach Not Responding
- Check API key is valid
- Verify internet connection
- Wait if quota limit reached (resets in 1-60 min)
- Check console for errors

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 👨‍💻 Author

**Lucky Ansari**
- GitHub: [@LuckyAnsari22](https://github.com/LuckyAnsari22)

## 🙏 Acknowledgments

- **Google** - MoveNet and Gemini AI
- **TensorFlow.js** - ML framework
- **Expo** - Development platform
- **React Native Paper** - UI components

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check the [documentation](./API_KEY_SETUP.md)
- Review [testing guide](./TESTING_GUIDE.md)

---

**Built with ❤️ for better rehabilitation outcomes**
