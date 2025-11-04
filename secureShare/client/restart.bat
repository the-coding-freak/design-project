@echo off
echo ========================================
echo  Restarting SecureShare React App
echo ========================================
echo.

echo Stopping the app...
taskkill /F /IM node.exe /T 2>nul
timeout /t 2 /nobreak >nul

echo Clearing port 3000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do taskkill /F /PID %%a 2>nul
timeout /t 1 /nobreak >nul

echo.
echo Starting the app...
echo.
npm start

pause
