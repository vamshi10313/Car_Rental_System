@echo off
title DriveElite Microservices - Docker Shutdown
docker compose -f "%~dp0docker-compose.yml" down
echo Stack stopped.
pause
