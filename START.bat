
@echo off
cd /d "%~dp0"

echo Starting your Closet app...

start "" /b cmd /c "timeout /t 2 >nul & start http://127.0.0.1:5000"

.venv\Scripts\python.exe app.py

pause
