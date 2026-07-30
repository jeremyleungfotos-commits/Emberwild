@echo off
title Emberwild
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 oder neuer wird benoetigt.
  echo Download: https://nodejs.org/
  pause
  exit /b 1
)
if not exist dist\index.html (
  echo Produktions-Build fehlt. Erstelle ihn mit: npm install ^&^& npm run build
  pause
  exit /b 1
)
set EMBERWILD_OPEN=1
node tools\serve.mjs
pause
