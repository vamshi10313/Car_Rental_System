@echo off
title DriveElite Microservices - Docker Startup
echo ====================================================
echo   DriveElite Car Rental - Microservices (Docker)
echo ====================================================
echo.
if not exist "%~dp0.env" (
    echo Creating .env from .env.example...
    copy "%~dp0.env.example" "%~dp0.env" >nul
)

docker compose -f "%~dp0docker-compose.yml" --env-file "%~dp0.env" up --build -d
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Docker Desktop is not running or Docker Compose failed.
    echo Tip: Use start-local.bat to run all services locally without Docker!
    pause
    exit /b 1
)

echo.
echo Stack started successfully!
echo   Frontend UI:        http://localhost:5173
echo   API Gateway:        http://localhost:8080
echo   Eureka Dashboard:   http://localhost:8761
echo.
pause
