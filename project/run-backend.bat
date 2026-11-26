@echo off
title UniPulse Backend API Server (Port 4000)
set "PATH=C:\Users\shiva\Desktop\Smart Campus\bin;%PATH%"
cd /d "C:\Users\shiva\Desktop\Smart Campus\project\server"
echo ============================================================
echo   UniPulse Smart Campus - Dedicated Express API Server
echo ============================================================
echo Starting API Server on http://localhost:4000 ...
echo Health check: http://localhost:4000/api/health
echo.
npm start
pause
