# 🧪 REHABVISION AI - TESTING & VERIFICATION GUIDE

## 📋 Quick Start Testing Checklist

### ✅ Pre-Test Setup
- [ ] Browser: Chrome, Firefox, or Edge (latest version)
- [ ] Camera: Webcam connected and working
- [ ] Lighting: Good lighting in room
- [ ] Space: 6-8 feet clear space in front of camera
- [ ] Dev Server: Running at `http://localhost:8083`

---

## 🔬 STEP-BY-STEP VERIFICATION PROCESS

### **Test 1: Model Loading (30 seconds)**

**What to Check:**
1. Open `http://localhost:8083/exercise/camera?id=1`
2. Open browser console (F12)
3. Look for these console messages:

```
✅ TensorFlow.js Ready: webgpu (or webgl)
🔄 Loading MoveNet model...
📥 Downloading MoveNet model...
✅ MoveNet model loaded successfully!
```

**Expected UI:**
- Message: "AI model ready - Click Record to start"
- Record button: White with red icon (enabled)
- Stats: Reps: 0, Accuracy: 100%, Angle: 0°

**✅ PASS Criteria:**
- No errors in console
- Model loads within 5-10 seconds
- Record button is clickable

**❌ FAIL Indicators:**
- "Failed to load AI model" message
- Red error text under record button
- Console shows network errors

---

### **Test 2: Camera Access (1 minute)**

**What to Do:**
1. Click the red Record button
2. Browser will ask for camera permission
3. Click "Allow"

**Expected Console Logs:**
```
🎥 Requesting camera access...
✅ Camera stream obtained
📹 Video metadata loaded: { width: 1280, height: 720 }
▶️ Video playing
🎨 Canvas sized: 1280 x 720
🚀 Starting pose detection loop
```

**Expected UI:**
- Camera feed appears (you should see yourself)
- Message changes to "Get ready..."
- Canvas overlay appears on top of video

**✅ PASS Criteria:**
- Camera feed is visible and smooth
- No "Camera Error" messages
- Video fills the screen

**❌ FAIL Indicators:**
- Black screen
- "Camera Error: Permission Denied"
- "Camera Error: Camera In Use"

**Troubleshooting:**
- **Permission Denied**: Click camera icon in address bar, select "Allow"
- **Camera In Use**: Close Zoom, Teams, Skype, or other camera apps
- **No Camera Found**: Check device manager, try different browser

---

### **Test 3: Pose Detection (2 minutes)**

**What to Do:**
1. Stand 6-8 feet from camera
2. Ensure your full body is visible (head to feet)
3. Stand still for 3 seconds

**Expected Console Logs (every second):**
```
✅ Pose detected! Keypoints: 17 Avg confidence: 0.85
📊 Performance: 28.5 FPS
```

**Expected UI:**
- **Skeleton overlay appears** on your body
- **Green lines** connecting your joints
- **Gold dots** on hip, knee, ankle (for knee exercise)
- **Red dots** on other joints
- **Angle display** next to your knee (e.g., "170°")
- **FPS counter** appears in top right (should be 25-30)
- Message: "🔵 Bend your knee to 90°"

**✅ PASS Criteria:**
- Skeleton tracks your movement smoothly
- Lines stay connected when you move
- Angle updates in real-time
- FPS is green (≥25)

**❌ FAIL Indicators:**
- No skeleton appears
- Console shows "⚠️ No pose detected in frame"
- Skeleton is jittery or disconnected
- FPS is red (<15)

**Troubleshooting:**
- **No Skeleton**: Move back, ensure full body visible, improve lighting
- **Jittery Skeleton**: This is now reduced with smoothing, but some jitter is normal
- **Low FPS**: Close other tabs, use Chrome, check CPU usage

---

### **Test 4: Rep Counting (3 minutes)**

**Exercise: Knee Extension**

**What to Do:**
1. Start standing straight (knee angle ~170°)
2. **Slowly** bend your knee to 90° (like sitting on a high stool)
3. Hold for 1 second
4. **Slowly** straighten your leg back to 170°
5. Repeat 3 times

**Expected Behavior:**

| **Phase** | **Knee Angle** | **Expected Feedback** | **Rep Count** | **Accuracy** |
|-----------|----------------|----------------------|---------------|--------------|
| Standing  | 170°           | "🔵 Bend your knee to 90°" | 0 | 100% |
| Bending   | 120° → 90°     | (transitioning) | 0 | 80-90% |
| Bent      | 90°            | "✅ Good bend! Now straighten your leg" | 0 | 95-100% |
| Straightening | 90° → 170° | "⬆️ Straighten more (target: 170°)" | 0 | 80-90% |
| Straight  | 170°           | "🎉 Rep Complete! Perfect form!" | **1** | 95-100% |

**Expected Console Logs:**
```
✅ Pose detected! Keypoints: 17 Avg confidence: 0.87
📊 Performance: 29.2 FPS
```

**✅ PASS Criteria:**
- Rep count increments from 0 → 1 → 2 → 3
- Feedback messages change appropriately
- Accuracy stays above 80%
- Skeleton lines turn green when form is good

**❌ FAIL Indicators:**
- Rep count doesn't increment
- Stuck at "Bend your knee to 90°"
- Accuracy drops below 60%
- No feedback messages

**Troubleshooting:**
- **Rep Not Counting**: Ensure you reach 90° (check angle display)
- **Stuck in State**: Move slower, hold positions longer
- **Low Accuracy**: Check posture, keep back straight

---

### **Test 5: Real-Time Feedback (2 minutes)**

**What to Do:**
1. Deliberately perform **bad form**:
   - Bend knee too deep (< 75°)
   - Lean to one side
   - Move too fast

**Expected Feedback Messages:**

| **Action** | **Expected Message** | **Accuracy Impact** |
|------------|---------------------|---------------------|
| Bend to 70° | "❌ Too deep! Don't bend past 90°" | -20% |
| Bend to 90° | "✅ Perfect 90° bend!" | +5% (max 95%) |
| Straighten to 170° | "✅ Excellent extension!" | +5% (max 95%) |
| Lean sideways | "⚠️ Keep your back straight" | -10% |

**Expected UI Changes:**
- **Skeleton color** changes based on accuracy:
  - Green: 80-100%
  - Orange: 60-79%
  - Red: 0-59%
- **Accuracy percentage** updates in real-time
- **Progress bar** (Form Quality) fills/empties

**✅ PASS Criteria:**
- Feedback appears within 1 second of bad form
- Skeleton color changes appropriately
- Accuracy score reflects form quality
- Correction messages don't spam (max 1 per 3 seconds)

**❌ FAIL Indicators:**
- No feedback for bad form
- Skeleton stays green even with bad form
- Accuracy stuck at 100%
- Correction messages spam continuously

---

### **Test 6: Performance Monitoring (1 minute)**

**What to Check:**
1. Look at **FPS counter** in top right
2. Check **console logs** every second

**Expected Performance:**

| **Hardware** | **Expected FPS** | **Status** |
|--------------|------------------|------------|
| Desktop (dedicated GPU) | 28-30 | Excellent ✅ |
| Laptop (integrated GPU) | 20-28 | Good ✅ |
| Older hardware | 15-20 | Acceptable ⚠️ |
| Very old hardware | <15 | Poor ❌ |

**Console Output (every second):**
```
📊 Performance: 28.5 FPS
✅ Pose detected! Keypoints: 17 Avg confidence: 0.85
```

**✅ PASS Criteria:**
- FPS is green (≥25) or yellow (≥15)
- Console logs appear every ~1 second (not spamming)
- No lag in video feed
- Skeleton tracking is smooth

**❌ FAIL Indicators:**
- FPS is red (<15)
- Video feed is choppy
- Console spams messages
- Browser becomes unresponsive

**Troubleshooting:**
- **Low FPS**: Close other tabs, use Chrome, reduce video quality
- **Console Spam**: This is now fixed with frame-based logging
- **Choppy Video**: Check CPU usage, close background apps

---

### **Test 7: Error Handling (2 minutes)**

**Test 7a: No Pose Detected**

**What to Do:**
1. Start recording
2. Move out of frame or turn around

**Expected Behavior:**
- Skeleton disappears
- Canvas clears
- Message: "📹 Step back - show full body in frame"
- **Positioning Guide** appears:
  - Green dashed box
  - Instructions: "Stand 6-8 feet from camera", "Show full body in frame", "Ensure good lighting"
  - Human silhouette outline

**✅ PASS**: Guide appears, helpful instructions shown

---

**Test 7b: Camera Permission Denied**

**What to Do:**
1. Block camera in browser settings
2. Refresh page
3. Click Record

**Expected Behavior:**
- Error message: "❌ Camera Error: Permission Denied"
- Troubleshooting steps:
  - "Click the camera icon in your browser's address bar"
  - "Select 'Allow' for camera access"
  - "Refresh the page and try again"

**✅ PASS**: Specific error message with actionable steps

---

**Test 7c: Camera In Use**

**What to Do:**
1. Open Zoom/Teams/Skype
2. Start camera in that app
3. Try to start recording in RehabVision

**Expected Behavior:**
- Error message: "❌ Camera Error: Camera In Use"
- Troubleshooting steps:
  - "Close other apps using the camera (Zoom, Teams, Skype)"
  - "Restart your browser"
  - "Check if another browser tab is using the camera"

**✅ PASS**: Specific error message with actionable steps

---

## 🎯 PRODUCTION READINESS CHECKLIST

### **Core Functionality**
- [ ] Model loads successfully
- [ ] Camera access works
- [ ] Pose detection is accurate
- [ ] Rep counting increments correctly
- [ ] Accuracy score updates in real-time
- [ ] Feedback messages are helpful

### **Performance**
- [ ] FPS is ≥25 on modern hardware
- [ ] No console spam (logs every ~1 second)
- [ ] Skeleton tracking is smooth
- [ ] No lag in video feed

### **User Experience**
- [ ] Error messages are specific and helpful
- [ ] Positioning guide appears when needed
- [ ] Skeleton overlay is clear and visible
- [ ] Stats dashboard is easy to read
- [ ] Controls are accessible

### **Edge Cases**
- [ ] Handles camera permission denial
- [ ] Handles camera in use
- [ ] Handles no pose detected
- [ ] Handles poor lighting
- [ ] Handles partial body visibility

---

## 🐛 COMMON ISSUES & SOLUTIONS

### **Issue 1: Model Won't Load**

**Symptoms:**
- "Failed to load AI model" message
- Console shows network errors
- Record button disabled

**Solutions:**
1. Check internet connection
2. Disable ad blockers
3. Try different browser
4. Clear browser cache
5. Check firewall settings

---

### **Issue 2: Camera Access Denied**

**Symptoms:**
- "Camera Error: Permission Denied"
- Black screen
- No video feed

**Solutions:**
1. Click camera icon in address bar
2. Select "Always allow" for camera
3. Refresh page
4. Check browser settings → Privacy → Camera
5. Try different browser

---

### **Issue 3: No Pose Detected**

**Symptoms:**
- "No pose detected" message
- No skeleton overlay
- Positioning guide appears

**Solutions:**
1. Move 6-8 feet from camera
2. Ensure full body visible (head to feet)
3. Improve lighting (face light source)
4. Remove background clutter
5. Wear contrasting clothing

---

### **Issue 4: Jittery Skeleton**

**Symptoms:**
- Skeleton jumps around
- Lines disconnect
- Keypoints flicker

**Solutions:**
- **This is now fixed with pose smoothing!**
- If still jittery:
  1. Improve lighting
  2. Stand still for calibration
  3. Wear solid-color clothing
  4. Remove background movement

---

### **Issue 5: Rep Not Counting**

**Symptoms:**
- Rep count stuck at 0
- Feedback says "Bend your knee" but you are bending
- State machine stuck

**Solutions:**
1. Move **slower** (hold each position for 1-2 seconds)
2. Ensure you reach target angles (check angle display)
3. Keep full body in frame during entire movement
4. Check that correct leg is visible (left leg for knee extension)

---

### **Issue 6: Low FPS**

**Symptoms:**
- FPS counter is red (<15)
- Choppy video
- Delayed skeleton tracking

**Solutions:**
1. Close other browser tabs
2. Close background apps
3. Use Chrome (best WebGL support)
4. Update graphics drivers
5. Reduce video quality (this is automatic now)

---

## 📊 PERFORMANCE BENCHMARKS

### **Expected Results:**

| **Metric** | **Target** | **Acceptable** | **Poor** |
|------------|-----------|----------------|----------|
| Model Load Time | <5s | <10s | >10s |
| FPS | ≥28 | ≥20 | <20 |
| Pose Detection Latency | <50ms | <100ms | >100ms |
| Rep Count Accuracy | 100% | ≥95% | <95% |
| Angle Measurement Error | ±2° | ±5° | >±5° |

### **Browser Compatibility:**

| **Browser** | **Status** | **Notes** |
|-------------|-----------|-----------|
| Chrome 90+ | ✅ Excellent | Best performance (WebGPU support) |
| Firefox 88+ | ✅ Good | Solid WebGL support |
| Edge 90+ | ✅ Good | Chromium-based, similar to Chrome |
| Safari 14+ | ⚠️ Limited | WebGL only, slower |
| Mobile Chrome | ⚠️ Experimental | Works but slower |
| Mobile Safari | ❌ Not Supported | iOS camera restrictions |

---

## 🎬 DEMO PREPARATION

### **Before Your Demo:**

1. **Test on Demo Machine**
   - [ ] Run full test suite above
   - [ ] Verify camera works
   - [ ] Check lighting in demo room
   - [ ] Measure distance to camera (6-8 feet)

2. **Prepare Backup**
   - [ ] Record demo video as backup
   - [ ] Take screenshots of key features
   - [ ] Have slides ready

3. **Practice Run**
   - [ ] Do 3 full reps successfully
   - [ ] Demonstrate bad form → correction
   - [ ] Show FPS and accuracy metrics
   - [ ] Explain technical architecture

### **During Demo:**

**Opening (30 seconds):**
> "Watch this - I'm going to do a knee extension exercise, and the AI will track my form in real-time using Google's MoveNet running entirely in the browser."

**Live Demo (2 minutes):**
1. Click Record → show camera access
2. Stand in frame → show skeleton overlay
3. Perform 1 rep slowly → show rep counting
4. Point out: "See the green skeleton? That means good form. Watch the accuracy score - it's updating in real-time."
5. Do bad form → show red skeleton and correction message
6. Point out FPS counter: "Running at 28 FPS with no server needed"

**Technical Explanation (1 minute):**
> "Under the hood, we're using:
> - Google's MoveNet for 17-keypoint detection at 30 FPS
> - Custom angle calculation algorithms from clinical research
> - State machine for intelligent rep counting with pose smoothing
> - TensorFlow.js running entirely in the browser - no server, no cloud, completely private"

**Impact Statement (30 seconds):**
> "This democratizes access to quality physical therapy for 5 billion people who lack rehab services. It's affordable, accessible, clinically accurate, and completely private."

---

## 📞 IMMEDIATE ACTION ITEMS

**Right now, do this:**

1. ✅ **Open browser console** (F12)
2. ✅ **Navigate to** `http://localhost:8083/exercise/camera?id=1`
3. ✅ **Click Record** and allow camera access
4. ✅ **Stand in front of camera** with full body visible
5. ✅ **Perform 3 knee extensions slowly**
6. ✅ **Check console for FPS logs**
7. ✅ **Verify skeleton appears and tracks you**
8. ✅ **Confirm reps increment**

**Then report back:**
- Is skeleton visible? (Yes/No)
- Does it track you smoothly? (Yes/No)
- Do reps increment? (Yes/No)
- What's your FPS? (Number)
- Any errors in console? (Paste them)

---

## 🏆 SUCCESS CRITERIA

Your implementation is **production-ready** if:

✅ All 7 tests above pass  
✅ FPS ≥ 25 on modern hardware  
✅ Rep counting is 100% accurate  
✅ Skeleton tracking is smooth (no jitter)  
✅ Error messages are helpful  
✅ No console errors  
✅ Demo runs smoothly  

**Congratulations! You've built a state-of-the-art AI-powered physical therapy system! 🎉**

---

## 📚 Additional Resources

- **MoveNet Documentation**: https://github.com/tensorflow/tfjs-models/tree/master/pose-detection
- **TensorFlow.js Performance**: https://www.tensorflow.org/js/guide/platform_and_environment
- **WebGL Troubleshooting**: https://get.webgl.org/
- **Browser DevTools**: https://developer.chrome.com/docs/devtools/

**Now go test your app and report back! 🚀**
