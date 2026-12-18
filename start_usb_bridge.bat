@echo off
setlocal
cd /d "%~dp0bridge"

if not exist "node_modules" (
  echo Installing USB Bridge dependencies...
  call npm install
)

if "%BLYNK_AUTH_TOKEN%"=="" (
  set /p BLYNK_AUTH_TOKEN=Enter your Blynk Auth Token: 
)

set /p BLYNK_SERVER=Enter Blynk Server [default: blynk.cloud]: 
if "%BLYNK_SERVER%"=="" set BLYNK_SERVER=blynk.cloud

node usb_blynk_bridge.mjs "%BLYNK_AUTH_TOKEN%" "%BLYNK_SERVER%"
pause
