@echo off
echo Setting up Decor AI Studio...

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Python is not installed. Please install Python 3.8 or higher.
    exit /b 1
)

:: Check Python version
for /f "tokens=2" %%I in ('python --version') do set PYTHON_VERSION=%%I
echo Python %PYTHON_VERSION% detected.

:: Create virtual environment if it doesn't exist
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

:: Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

:: Install dependencies
echo Installing dependencies...
pip install -r requirements.txt

:: Check if .env file exists, if not create from example
if not exist .env (
    echo Creating .env file from example...
    copy .env.example .env
    echo Please edit the .env file to add your API keys.
)

:: Create necessary directories
echo Creating necessary directories...
if not exist static\images mkdir static\images

echo Setup complete!
echo To start the application, run: python -m uvicorn main:app --reload
echo Then open your browser and navigate to: http://localhost:8000

pause