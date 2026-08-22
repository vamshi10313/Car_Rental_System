@echo off
title Car Rental System - Spring Boot Backend
echo ========================================================
echo Starting Car Rental System Backend (Spring Boot 3)
echo Port: 8080
echo Swagger UI: http://localhost:8080/swagger-ui.html
echo ========================================================

cd /d "%~dp0backend"
where mvn >nul 2>&1
if %ERRORLEVEL% equ 0 (
    mvn spring-boot:run
) else if exist "C:\Users\sheri\Downloads\apache-maven-3.9.16-bin\apache-maven-3.9.16\bin\mvn.cmd" (
    "C:\Users\sheri\Downloads\apache-maven-3.9.16-bin\apache-maven-3.9.16\bin\mvn.cmd" spring-boot:run
) else (
    echo [ERROR] Maven (mvn) was not found in PATH. Please install Maven or add it to PATH.
)
pause
