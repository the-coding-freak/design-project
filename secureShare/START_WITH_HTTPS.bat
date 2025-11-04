@echo off
title SecureShare - HTTPS Startup Script
color 0A

echo ================================================================
echo                  SecureShare - HTTPS Startup
echo ================================================================
echo.
echo This script will start your React app with HTTPS enabled
echo so that RSA key generation works properly.
echo.
echo ================================================================
echo.

:: Check if we're in the right directory
if not exist "client\package.json" (
    echo [ERROR] Cannot find client folder!
    echo.
    echo Please run this script from: D:\design\SecureShare
    echo Current directory: %CD%
    echo.
    pause
    exit /b 1
)

echo [1/3] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)
echo      Node.js found:
node --version
echo.

echo [2/3] Navigating to client folder...
cd client
if errorlevel 1 (
    echo [ERROR] Failed to enter client directory!
    pause
    exit /b 1
)
echo      Current directory: %CD%
echo.

echo [3/3] Starting React app with HTTPS...
echo.
echo ================================================================
echo                     IMPORTANT INFORMATION
echo ================================================================
echo.
echo ^> Your app will start at: https://localhost:3000
echo ^> Others can access at:   https://192.168.244.1:3000
echo.
echo ^> You will see a certificate warning - this is NORMAL!
echo   Click "Advanced" and "Proceed to localhost (unsafe)"
echo.
echo ^> To stop the server: Press Ctrl+C
echo.
echo ================================================================
echo.
echo Starting in 3 seconds...
timeout /t 3 >nul

:: Set environment variables and start
set HTTPS=true
set HOST=0.0.0.0
set BROWSER=none

echo.
echo [STARTING] React development server...
echo.

npm start

:: If we get here, the server stopped
echo.
echo ================================================================
echo Server has stopped.
echo ================================================================
echo.
pause
