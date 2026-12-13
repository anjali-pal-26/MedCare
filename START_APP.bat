@echo off
title MedCare v2 - Running
color 0A

SET PROJ=%~dp0

echo.
echo  ==========================================
echo   MedCare v2 - Starting App
echo  ==========================================
echo.

:: Check setup was done
IF NOT EXIST "%PROJ%server\.env" (
    echo  ERROR: server\.env not found!
    echo  Please run INSTALL.bat first.
    echo.
    pause
    exit /b 1
)
IF NOT EXIST "%PROJ%server\node_modules" (
    echo  ERROR: Backend packages not installed. Please run INSTALL.bat first.
    echo.
    pause
    exit /b 1
)
IF NOT EXIST "%PROJ%client\node_modules" (
    echo  ERROR: Frontend packages not installed. Please run INSTALL.bat first.
    echo.
    pause
    exit /b 1
)

:: Try to make sure MongoDB is running (ignored if it is already running or not a service)
net start MongoDB >nul 2>&1

echo  Starting backend server on port 5000...
start "MedCare Backend - DO NOT CLOSE" /D "%PROJ%server" cmd /k node index.js

echo  Waiting 4 seconds for server to start...
timeout /t 4 /nobreak >nul

echo  Starting React frontend on port 3000...
echo.
echo  App will open at: http://localhost:3000
echo  Backend running at: http://localhost:5000/health
echo.
echo  If the backend window says "MongoDB connection failed",
echo  close everything, run FIX_MONGODB.bat, then run this again.
echo.
echo  IMPORTANT: Keep both black windows open while using the app.
echo.

cd /d "%PROJ%client"
call npm start
