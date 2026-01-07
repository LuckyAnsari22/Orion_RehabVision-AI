# 🚀 Quick Start Guide

## If Expo Server Won't Open

### Option 1: Use Existing Server
If port 8081 is already in use, there's likely already a server running. Try:
- Open browser to: `http://localhost:8081`
- Or check your terminal for the Expo DevTools URL

### Option 2: Start on Different Port
```bash
cd "D:\Orion_RehabVision AI\rehab-vision-ai"
npx expo start --port 8082
```

### Option 3: Kill Existing Process
```bash
# Find process using port 8081
netstat -ano | findstr :8081

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Option 4: Start Fresh
```bash
cd "D:\Orion_RehabVision AI\rehab-vision-ai"
npx expo start --clear
```

## Manual Browser Access

If the server is running but browser didn't open:
1. Open browser manually
2. Go to: `http://localhost:8081` (or the port shown in terminal)
3. You should see Expo DevTools

## For Web (Recommended for MediaPipe)

Once server is running:
1. Press `w` in the terminal
2. Or open: `http://localhost:8081` in browser
3. Click "Open in web browser"

## Troubleshooting

- **Port in use**: Use `--port 8082` flag
- **Cache issues**: Use `--clear` flag
- **Not opening**: Manually navigate to localhost URL
- **Dependencies**: Run `npm install` again
