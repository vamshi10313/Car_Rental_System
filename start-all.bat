@echo off
title Car Rental System - Master Launcher
echo Starting Backend and Frontend services...
start "Backend" "%~dp0start-backend.bat"
timeout /t 3 /nobreak >nul
start "Frontend" "%~dp0start-frontend.bat"
echo Both services have been launched in separate windows!
