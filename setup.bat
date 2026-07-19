@echo off
echo ================================================
echo   Social Engagement Marketplace - Setup Script
echo ================================================
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js 18+ from https://nodejs.org
    pause
    exit /b 1
)

echo [1/7] Checking Node.js version...
node --version
echo.

echo [2/7] Installing API dependencies...
cd apps\api
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] npm install failed
    pause
    exit /b 1
)
echo.

echo [3/7] Installing root dependencies...
cd ..
cd ..
call npm install --workspaces
echo.

echo [4/7] Copying environment file...
if not exist "apps\api\.env" (
    copy "apps\api\.env.example" "apps\api\.env" 2>nul
    if not exist "apps\api\.env" (
        echo [WARNING] No .env file found. Please create apps\api\.env from .env.example
    )
) else (
    echo .env file already exists.
)
echo.

echo [5/7] Generating Prisma Client...
cd apps\api
call npx prisma generate
if %errorlevel% neq 0 (
    echo [ERROR] Prisma generate failed
    pause
    exit /b 1
)
echo.

echo [6/7] Running Database Migrations...
echo Make sure PostgreSQL is running and .env has correct DATABASE_URL
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo [WARNING] Migration failed. Make sure PostgreSQL is running.
    echo You can run this manually later: npx prisma migrate dev
)
echo.

echo [7/7] Seeding Database...
call npx prisma db seed
if %errorlevel% neq 0 (
    echo [WARNING] Seed failed. You can run this manually later: npx prisma db seed
)
echo.

echo ================================================
echo   Setup Complete!
echo ================================================
echo.
echo To start the API server:
echo   cd apps\api
echo   npm run start:dev
echo.
echo API docs will be available at:
echo   http://localhost:3001/api/docs
echo.
pause
