@echo off
title MLBB Tournament HUD
echo ==========================================
echo   Menjalankan MLBB Tournament HUD...
echo ==========================================
cd /d "%~dp0"

:: Cek apakah node_modules sudah ada, kalau belum install dulu
if not exist "node_modules" (
    echo Menginstall dependencies...
    call npm install
)

:: Buka browser otomatis setelah 3 detik
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:5173"

:: Jalankan server Vite
call npm run dev
pause