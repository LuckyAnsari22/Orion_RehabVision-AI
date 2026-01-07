# 🔍 Debugging Guide - Pose Detection Not Working

## Step 1: Open Browser Console

1. **Open your browser** to `http://localhost:8083`
2. **Press F12** to open Developer Tools
3. **Click the "Console" tab**

## Step 2: Navigate to Camera Screen

1. Login to the app
2. Select "Knee Extension" exercise
3. Click "View Instructions" → "Start Exercise"
4. **Keep the console open!**

## Step 3: Click Record and Watch Console

When you click the **Record** button, you should see these messages in order:

```
🎥 Requesting camera access...
✅ Camera stream obtained
📹 Video metadata loaded: { width: 1280, height: 720 }
▶️ Video playing
🎨 Canvas sized: 1280 x 720
🚀 Starting pose detection loop
✅ Pose detected! Keypoints: 17
🎨 Drawing skeleton. Canvas: 1280 x 720 Video: 1280 x 720 Scale: 1.00 1.00
```

## Step 4: Troubleshooting Based on Console Output

### ❌ If you see: "Camera Error: Permission Denied"
**Solution:**
1. Click the camera icon in your browser's address bar
2. Select "Allow" for camera access
3. Refresh and try again

### ❌ If you see: "Camera Error: Camera In Use"
**Solution:**
1. Close Zoom, Teams, Skype, or any other app using your camera
2. Close other browser tabs that might be using the camera
3. Restart your browser
4. Try again

### ❌ If you see: "⏸️ Detection paused: { detector: false }"
**Solution:**
- The AI model didn't load
- **Refresh the page** and wait 10 seconds for the model to download
- Check your internet connection

### ❌ If you see: "⏸️ Detection paused: { recording: false }"
**Solution:**
- You haven't clicked Record yet
- Click the big red Record button

### ❌ If you see: "⚠️ No pose detected in frame"
**Solution:**
- **Step back** 6-8 feet from the camera
- Make sure your **full body** is visible in the frame
- Ensure **good lighting** (not too dark)
- Stand facing the camera directly

### ❌ If you see: "✅ Pose detected!" but no skeleton appears
**Solution:**
- Check if the canvas is being drawn: Look for "🎨 Drawing skeleton" messages
- The skeleton might be there but hard to see - try moving around
- Check if the canvas is behind the video (CSS z-index issue)

## Step 5: Check What's Actually Happening

### Test 1: Is the camera working?
- Do you see yourself in the video feed? ✅ Camera works
- Is the video black? ❌ Camera issue

### Test 2: Is the AI model loaded?
- Look for "✅ MoveNet Loaded" in console
- If not there, refresh and wait

### Test 3: Is pose detection running?
- Look for repeating "✅ Pose detected!" messages
- Should appear multiple times per second
- If you only see it once, the loop isn't running

### Test 4: Is the skeleton being drawn?
- Look for "🎨 Drawing skeleton" messages
- Should appear every time a pose is detected
- Check the Scale values - should be around 1.00

## Step 6: Common Issues and Fixes

### Issue: "Everything logs correctly but I don't see the skeleton"

**Possible causes:**
1. **Canvas is behind the video** - CSS z-index problem
2. **Canvas is too small** - Check canvas dimensions in console
3. **Skeleton color matches background** - Try moving to a different background

**Fix:**
Open browser console and run:
```javascript
// Check canvas position
const canvas = document.querySelector('canvas');
console.log('Canvas style:', {
    position: canvas.style.position,
    zIndex: canvas.style.zIndex,
    width: canvas.width,
    height: canvas.height
});
```

### Issue: "Pose detected but accuracy stays at 100%"

**This is normal!** Accuracy only changes when you start doing the exercise:
- Bend your knee for Knee Extension
- Raise your arms for Shoulder Flexion

### Issue: "Rep count doesn't increase"

**You need to complete a full rep:**
1. **Knee Extension**: Bend knee to 90° → Straighten to 170°
2. **Shoulder Flexion**: Raise arms overhead → Lower to sides

## Step 7: Send Me the Console Logs

If it's still not working, **copy all the console messages** and send them to me. Include:
- All messages starting with 🎥, ✅, 📹, ▶️, 🎨, 🚀
- Any ❌ error messages
- The last 10-20 lines of console output

## Quick Test Commands

Run these in the browser console to test:

```javascript
// Test 1: Check if video is playing
const video = document.querySelector('video');
console.log('Video:', {
    playing: !video.paused,
    width: video.videoWidth,
    height: video.videoHeight,
    stream: !!video.srcObject
});

// Test 2: Check if canvas exists
const canvas = document.querySelector('canvas');
console.log('Canvas:', {
    exists: !!canvas,
    width: canvas?.width,
    height: canvas?.height,
    visible: canvas?.style.display !== 'none'
});

// Test 3: Draw a test circle on canvas
const ctx = canvas?.getContext('2d');
if (ctx) {
    ctx.fillStyle = 'red';
    ctx.beginPath();
    ctx.arc(100, 100, 50, 0, 2 * Math.PI);
    ctx.fill();
    console.log('✅ Red circle drawn at (100, 100)');
}
```

If you see a red circle, the canvas is working!

## Expected Behavior When Working

✅ **Camera feed** - You see yourself
✅ **Green skeleton** overlays your body
✅ **Angle numbers** appear near your knee
✅ **Feedback messages** change as you move
✅ **Rep counter** increases when you complete a rep
✅ **Accuracy** changes based on your form

---

**Follow these steps and let me know what you see in the console!**
