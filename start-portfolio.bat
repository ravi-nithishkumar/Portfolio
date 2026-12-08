@echo off
setlocal
cd /d "%~dp0"

powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if %errorlevel% neq 0 (
    echo Starting Portfolio Server on port 5000...
    start "Portfolio Server (Port 5000)" /min cmd /k "cd /d ""%~dp0"" && npm start"
    timeout /t 3 /nobreak >nul
) else (
    echo Portfolio Server is already running on port 5000.
)

start "" "http://localhost:5000"
echo Portfolio opened at http://localhost:5000
