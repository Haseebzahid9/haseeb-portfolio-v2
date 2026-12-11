@echo off
rem Starts the website the fast way (production build) with its local database.
rem Open http://localhost:3000 when it says "Ready". Close this window to stop the site.
cd /d "%~dp0"

docker info >nul 2>&1
if errorlevel 1 (
  echo Starting Docker Desktop...
  start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
  :waitdocker
  timeout /t 5 /nobreak >nul
  docker info >nul 2>&1
  if errorlevel 1 goto waitdocker
)

echo Starting the local database...
call npx supabase start >nul 2>&1

echo Building the site (about a minute)...
call npm run build || exit /b 1

echo.
echo Site address: http://localhost:3000
call npm run start
