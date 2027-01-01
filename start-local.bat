@echo off
title DriveElite Microservices - Local Windows Launcher (No Docker Required)
echo =======================================================================
echo   Starting DriveElite Microservices Locally (H2 In-Memory DB Mode)
echo =======================================================================
echo.
echo [1/7] Starting Eureka Service Registry (port 8761)...
start "Eureka Registry (8761)" cmd /k "cd /d %~dp0 && mvn -pl service-registry spring-boot:run"
timeout /t 10 /nobreak >nul

echo [2/7] Starting Auth Service (port 8081)...
start "Auth Service (8081)" cmd /k "cd /d %~dp0 && mvn -pl auth-service spring-boot:run -Dspring-boot.run.profiles=h2"

echo [3/7] Starting Fleet Service (port 8082)...
start "Fleet Service (8082)" cmd /k "cd /d %~dp0 && mvn -pl fleet-service spring-boot:run -Dspring-boot.run.profiles=h2"

echo [4/7] Starting Booking Service (port 8083)...
start "Booking Service (8083)" cmd /k "cd /d %~dp0 && mvn -pl booking-service spring-boot:run -Dspring-boot.run.profiles=h2"

echo [5/7] Starting Payment Service (port 8084)...
start "Payment Service (8084)" cmd /k "cd /d %~dp0 && mvn -pl payment-service spring-boot:run -Dspring-boot.run.profiles=h2"

timeout /t 12 /nobreak >nul
echo [6/7] Starting API Gateway (port 8080)...
start "API Gateway (8080)" cmd /k "cd /d %~dp0 && mvn -pl api-gateway spring-boot:run"

echo [7/7] Starting React Frontend (port 5173)...
start "React Frontend (5173)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo All services launched! Wait ~20 seconds, then open:
echo   App UI:           http://localhost:5173
echo   Eureka Dashboard: http://localhost:8761
echo.
pause
