@echo off
title ReqPilot AI — Development Server
cd /d "%~dp0"

echo ==========================================
echo    ReqPilot AI — Starting Development
echo ==========================================
echo.

:: Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not installed.
    echo         Download from https://nodejs.org/
    pause
    exit /b 1
)
echo [OK] Node.js found
node --version

:: Check npm
where npm >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] npm is not installed.
    pause
    exit /b 1
)
echo [OK] npm found
call npm --version

:: Check node_modules
if not exist "node_modules" (
    echo.
    echo [INFO] node_modules missing. Installing dependencies...
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed
)

:: Check .env
if not exist ".env" (
    echo.
    echo [WARN] .env file not found.
    if exist ".env.example" (
        echo [INFO] Copying .env.example to .env...
        copy ".env.example" ".env" >nul
        echo [OK] .env created from .env.example
    ) else (
        echo [INFO] Creating minimal .env...
        (
            echo MONGODB_URI="mongodb://localhost:27017/reqpilot_ai"
            echo NEXT_PUBLIC_APP_URL="http://localhost:3000"
            echo JWT_SECRET="reqpilot-jwt-secret-change-in-production-min-32-chars!!"
            echo JWT_EXPIRES_IN="7d"
            echo GEMINI_API_KEY=""
            echo GEMINI_MODEL="gemini-3.5-flash"
            echo GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
            echo GOOGLE_CLIENT_SECRET="your-google-client-secret"
            echo NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
            echo SMTP_HOST="smtp.mailtrap.io"
            echo SMTP_PORT="2525"
            echo SMTP_USER=""
            echo SMTP_PASS=""
            echo SMTP_FROM="noreply@reqpilot.ai"
        ) > .env
        echo [OK] Minimal .env created
    )
)

:: Run startup check
echo.
echo [INFO] Running startup checks...
call npx tsx scripts/startup-check.ts
if %ERRORLEVEL% neq 0 (
    echo.
    echo [WARN] Some checks failed. Server may still start with limited features.
)

:: Kill any existing process on port 3000
echo.
echo [INFO] Checking port 3000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000"') do (
    if not "%%a"=="" (
        echo [INFO] Port 3000 in use by PID %%a. Stopping...
        taskkill /f /pid %%a >nul 2>&1
    )
)
echo [OK] Port 3000 ready

:: Start Next.js
echo.
echo ==========================================
echo    Starting Next.js dev server...
echo ==========================================
echo.
echo    Open http://localhost:3000 in your browser
echo    Press Ctrl+C to stop
echo.

start http://localhost:3000
call npx next dev -p 3000

pause
