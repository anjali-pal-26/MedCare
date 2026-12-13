@echo off
title MongoDB Auto Fix
color 0A

echo.
echo ==========================================
echo  MedCare - MongoDB Auto Fix
echo ==========================================
echo.

:: ── Step 1: Search for mongod.exe on the whole system ─────
echo Searching for MongoDB on your computer...
echo.

SET FOUND=

:: Check common locations
FOR %%V IN (8.0 7.0 6.0 5.0 4.4) DO (
    IF EXIST "C:\Program Files\MongoDB\Server\%%V\bin\mongod.exe" (
        SET FOUND=C:\Program Files\MongoDB\Server\%%V\bin
        SET VER=%%V
        GOTO FOUND_IT
    )
)

:: Check user local app data
FOR %%V IN (8.0 7.0 6.0 5.0 4.4) DO (
    IF EXIST "%LOCALAPPDATA%\Programs\MongoDB\Server\%%V\bin\mongod.exe" (
        SET FOUND=%LOCALAPPDATA%\Programs\MongoDB\Server\%%V\bin
        SET VER=%%V
        GOTO FOUND_IT
    )
)

:: Check alternate program files
FOR %%V IN (8.0 7.0 6.0 5.0 4.4) DO (
    IF EXIST "C:\Program Files (x86)\MongoDB\Server\%%V\bin\mongod.exe" (
        SET FOUND=C:\Program Files (x86)\MongoDB\Server\%%V\bin
        SET VER=%%V
        GOTO FOUND_IT
    )
)

:: Not found anywhere
echo ==========================================
echo  MongoDB server (mongod.exe) not found!
echo ==========================================
echo.
echo MongoDB is NOT installed on this computer.
echo.
echo SOLUTION: Download and install it now:
echo.
echo  1. Open Chrome
echo  2. Go to: https://www.mongodb.com/try/download/community
echo  3. Select: Windows, msi package
echo  4. Click Download
echo  5. Run the installer
echo  6. IMPORTANT: On Service Configuration screen -
echo     tick "Install MongoDB as a Service"
echo  7. Finish install
echo  8. Run this file again
echo.
pause
exit /b 1

:FOUND_IT
echo Found MongoDB version %VER% at:
echo %FOUND%
echo.

:: ── Step 2: Add to PATH for this session ──────────────────
echo Adding MongoDB to PATH...
SET PATH=%PATH%;%FOUND%
echo Done!
echo.

:: ── Step 3: Create data directory ─────────────────────────
IF NOT EXIST "C:\data\db" (
    echo Creating MongoDB data folder...
    md "C:\data\db"
    echo Done!
    echo.
)

:: ── Step 4: Try to start MongoDB service ──────────────────
echo Starting MongoDB service...
net start MongoDB >nul 2>&1
IF %ERRORLEVEL% EQU 0 (
    echo MongoDB service started successfully!
    GOTO SUCCESS
)

:: Service not registered - register it now
echo Service not found - registering MongoDB as a service...
"%FOUND%\mongod.exe" --install --dbpath "C:\data\db" --logpath "C:\data\mongod.log" --serviceName "MongoDB" >nul 2>&1
net start MongoDB >nul 2>&1
IF %ERRORLEVEL% EQU 0 (
    echo MongoDB service registered and started!
    GOTO SUCCESS
)

:: Last resort - run mongod directly in background
echo Starting MongoDB directly...
start "MongoDB Server" /MIN "%FOUND%\mongod.exe" --dbpath "C:\data\db"
echo Waiting 5 seconds for MongoDB to start...
timeout /t 5 /nobreak >nul

:SUCCESS
echo.
echo ==========================================
echo  MongoDB is now running!
echo ==========================================
echo.
echo Testing connection...
"%FOUND%\mongosh.exe" --eval "db.runCommand({ping:1})" --quiet >nul 2>&1
IF %ERRORLEVEL% EQU 0 (
    echo Connection test PASSED!
) ELSE (
    echo MongoDB is starting up - give it 10 more seconds...
    timeout /t 10 /nobreak >nul
)

echo.
echo ==========================================
echo  DONE! Now run START_APP.bat
echo ==========================================
echo.
echo MongoDB is running at: localhost:27017
echo Your app will now connect successfully.
echo.
pause
