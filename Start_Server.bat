@echo off
title Sandhiya 19th Birthday Gift Server
echo ====================================================
echo  Starting Sandhiya 19th Birthday Web Application...
echo ====================================================
echo.

:: Open browser automatically after 2 seconds
start "" "http://localhost:3000"

:: Run Node server
node server.js
pause
