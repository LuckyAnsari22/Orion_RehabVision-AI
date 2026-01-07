@echo off
echo Starting RehabVision AI...
echo.
cd /d "%~dp0"
echo Current directory: %CD%
echo.
echo Killing any existing Expo processes on port 8081...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8081 ^| findstr LISTENING') do (
    echo Killing process %%a
    taskkill /PID %%a /F >nul 2>&1
)
timeout /t 2 /nobreak >nul
echo.
echo Starting Expo server...
echo.
echo Once you see "Metro waiting on...", open your browser to:
echo http://localhost:8081
echo.
echo Or press 'w' in the terminal to open web version
echo.
npx expo start --clear
pause
