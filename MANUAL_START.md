# 🚀 Manual Start Instructions

## If Expo Won't Open Automatically

### Step 1: Kill Existing Processes
Open PowerShell and run:
```powershell
cd "D:\Orion_RehabVision AI\rehab-vision-ai"
Get-NetTCPConnection -LocalPort 8081 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
```

### Step 2: Start Expo Server
```powershell
cd "D:\Orion_RehabVision AI\rehab-vision-ai"
npx expo start --clear
```

### Step 3: Open Browser Manually
Once you see "Metro waiting on..." in the terminal:

1. **Open your web browser**
2. **Navigate to:** `http://localhost:8081`
3. **Or use the QR code** shown in terminal for mobile

### Alternative: Use Different Port
If port 8081 is still busy:
```powershell
npx expo start --port 19000
```
Then open: `http://localhost:19000`

### For Web Version (Recommended)
Once server is running:
- Press `w` in the terminal
- Or manually go to: `http://localhost:8081` and click "Open in web browser"

## Quick Fix Script

I've created `start.bat` - just double-click it:
- It will kill old processes
- Start the server
- Show you the URL to open

## Troubleshooting

**Port in use?**
- Run: `netstat -ano | findstr :8081`
- Kill the process: `taskkill /PID <PID> /F`

**Still not working?**
- Try: `npx expo start --port 19000 --web`
- Then open: `http://localhost:19000`

**Cache issues?**
- Run: `npx expo start --clear`
