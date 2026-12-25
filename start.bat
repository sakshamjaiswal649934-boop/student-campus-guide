@echo off
title KL University Campus Guide Server
echo ===================================================
echo   KL UNIVERSITY CAMPUS GUIDE & AI ASSISTANT
echo   Connecting to Neon PostgreSQL Database...
echo ===================================================
cd /d "%~dp0"

echo Launching browser at http://localhost:5173 ...
start http://localhost:5173

echo.
echo Starting server on port 5173...
echo Press Ctrl+C anytime to stop the server.
echo ===================================================
echo.
node server.js
pause
