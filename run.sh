#!/bin/bash

echo "Starting Decor AI Studio..."

# Activate virtual environment
source venv/bin/activate

# Run the application
python -m uvicorn main:app --reload