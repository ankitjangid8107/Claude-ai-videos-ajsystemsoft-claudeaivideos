@echo off
setlocal
cd /d "%~dp0"
title AJ Reel Studio
where node >nul 2>nul || (echo [X] Node.js not found. Install Node 20/22 LTS from https://nodejs.org and run again. & pause & exit /b 1)
if not exist node_modules\remotion (
  echo First run: installing packages, please wait...
  call npm run setup || (echo [X] Setup failed. See the message above. & pause & exit /b 1)
)
echo.
echo Reels in videos\:
call node scripts\reel.mjs list
echo.
set "SLUG="
set /p SLUG=Slug to render (Enter = newest file): 
echo   1 = HD test (1080x1920, fast)
echo   2 = 4K final (2160x3840)
echo   3 = Stills (1 PNG per scene)
set "Q=2"
set /p Q=Choose 1/2/3 (Enter = 4K): 
set "MODE=4k"
if "%Q%"=="1" set "MODE=hd"
if "%Q%"=="3" set "MODE=stills"
call node scripts\reel.mjs %MODE% %SLUG%
if errorlevel 1 (echo [X] Render failed. Run: npm run check) else (echo Done! Opening output folder... & start "" output)
pause
