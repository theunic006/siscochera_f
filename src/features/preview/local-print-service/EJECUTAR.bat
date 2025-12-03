@echo off
REM Script de instalación y ejecución del servicio de impresión local
REM Para Windows

echo.
echo ========================================
echo   SERVICIO DE IMPRESION - GARAGE PERU
echo ========================================
echo.

REM Verificar si Python está instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python no esta instalado
    echo.
    echo Por favor instala Python desde: https://www.python.org/downloads/
    echo.
    pause
    exit /b 1
)

echo [OK] Python encontrado
echo.

REM Instalar dependencias directamente sin archivo requirements.txt
echo Instalando dependencias...
pip install pywin32 Pillow --quiet
if errorlevel 1 (
    echo.
    echo ERROR: No se pudieron instalar las dependencias
    echo Intentando sin --quiet para ver el error...
    pip install pywin32 Pillow
    pause
    exit /b 1
)

echo [OK] Dependencias instaladas
echo.

REM Ejecutar el servidor
echo Iniciando servicio de impresion...
echo.
python print_server.py

pause
