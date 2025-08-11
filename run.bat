@echo off
echo Starting Decor AI Studio...

:: Activate virtual environment
call venv\Scripts\activate.bat

:: Run the application
python -m uvicorn main:app --reload