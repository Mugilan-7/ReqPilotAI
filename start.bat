@echo off
title ReqPilot AI - Dev Server
echo ========================================
echo   ReqPilot AI - Starting...
echo ========================================
echo.

:: Step 1: Start PostgreSQL if not running
echo [1/4] Checking PostgreSQL...
netstat -ano | findstr ":5434" | findstr "LISTENING" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo      PostgreSQL is NOT running. Starting...
    set "PGPATH=%USERPROFILE%\scoop\apps\postgresql\current"
    if exist "%PGPATH%\bin\pg_ctl.exe" (
        "%PGPATH%\bin\pg_ctl.exe" start -D "%PGPATH%\data" -l "%PGPATH%\data\server.log" -w -t 30
        timeout /t 3 /nobreak >nul
    ) else (
        echo      ERROR: PostgreSQL not found at %PGPATH%
        echo      Install with: scoop install postgresql
        pause
        exit /b 1
    )
)
netstat -ano | findstr ":5434" | findstr "LISTENING" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo      ERROR: PostgreSQL failed to start on port 5434
    pause
    exit /b 1
)
echo      PostgreSQL is running on port 5434.

:: Step 2: npm install
echo.
echo [2/4] npm install...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo      npm install failed!
    pause
    exit /b 1
)
echo      Dependencies installed.

:: Step 3: Prisma generate
echo.
echo [3/4] Prisma generate...
call npx prisma generate
if %ERRORLEVEL% NEQ 0 (
    echo      Prisma generate failed!
    pause
    exit /b 1
)
echo      Prisma client generated.

:: Step 4: Start dev server
echo.
echo [4/4] Starting Next.js dev server...
echo.
echo ========================================
echo   Server starting at http://localhost:3000
echo   Press Ctrl+C to stop
echo ========================================
echo.
call npm run dev
