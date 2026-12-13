@echo off
title MedCare v2 - Auto Setup
color 0A

:: %~dp0 = the exact folder where this .bat file is located (always correct)
SET PROJ=%~dp0

echo.
echo  ==========================================
echo   MedCare v2 - One Click Setup
echo   MongoDB + Node.js + React + TensorFlow
echo  ==========================================
echo.
echo  Project folder detected: %PROJ%
echo.

:: ── Check Node.js ─────────────────────────────────────────
node --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo  ERROR: Node.js not found!
    echo.
    echo  Please install Node.js first:
    echo  1. Go to: https://nodejs.org
    echo  2. Download the LTS version ^(big green button^)
    echo  3. Install it, then run this file again
    echo.
    pause
    exit /b 1
)
echo  OK: Node.js found:
node --version
echo.

:: ── Install React Frontend ────────────────────────────────
echo  Step 1 of 3 - Installing React frontend packages...
echo  ^(This takes 2-3 minutes - please wait^)
echo.

cd /d "%PROJ%client"
IF %ERRORLEVEL% NEQ 0 (
    echo.
    echo  ERROR: Could not find the client folder!
    echo  Expected: %PROJ%client
    echo.
    echo  Make sure you unzipped the FULL medcare-v2 folder
    echo  and are running this from inside it.
    echo.
    pause
    exit /b 1
)

call npm install
IF %ERRORLEVEL% NEQ 0 (
    echo.
    echo  ERROR: Frontend install failed.
    echo  Check your internet connection and try again.
    echo.
    pause
    exit /b 1
)
echo.
echo  OK: Frontend packages installed!
echo.

:: ── Install Node.js Backend ───────────────────────────────
echo  Step 2 of 3 - Installing backend packages...
echo.

cd /d "%PROJ%server"
IF %ERRORLEVEL% NEQ 0 (
    echo.
    echo  ERROR: Could not find the server folder!
    echo  Expected: %PROJ%server
    echo.
    pause
    exit /b 1
)

call npm install
IF %ERRORLEVEL% NEQ 0 (
    echo.
    echo  ERROR: Backend install failed.
    echo  Check your internet connection and try again.
    echo.
    pause
    exit /b 1
)
echo.
echo  OK: Backend packages installed!
echo.

:: ── Create .env files ─────────────────────────────────────
echo  Step 3 of 3 - Creating config files...

cd /d "%PROJ%"

IF NOT EXIST "%PROJ%server\.env" (
    IF EXIST "%PROJ%server\.env.example" (
        copy "%PROJ%server\.env.example" "%PROJ%server\.env" >nul
        echo  OK: server\.env created from template!
    ) ELSE (
        echo  WARNING: .env.example not found - creating blank .env
        >"%PROJ%server\.env" echo JWT_SECRET=change_this_secret
    )
) ELSE (
    echo  OK: server\.env already exists - your settings are kept
)

IF NOT EXIST "%PROJ%client\.env.development" (
    >"%PROJ%client\.env.development" echo REACT_APP_API_URL=http://localhost:5000/api
    echo  OK: client\.env.development created!
) ELSE (
    echo  OK: client\.env.development already exists
)

echo.
echo  ==========================================
echo   INSTALLATION COMPLETE!
echo  ==========================================
echo.
echo  NEXT STEPS:
echo  1. Make sure MongoDB is installed and running ^(run FIX_MONGODB.bat^)
echo  2. Optional: open server\.env and add your ANTHROPIC_API_KEY / Gmail
echo  3. Run   START_APP.bat  to launch the app
echo.
pause
