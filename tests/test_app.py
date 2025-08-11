import pytest
from fastapi.testclient import TestClient
import sys
import os

# Add the parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from main import app

client = TestClient(app)


def test_read_main():
    """Test that the main route returns a 200 status code."""
    response = client.get("/")
    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]


def test_sample_prompts():
    """Test that the sample prompts endpoint returns a 200 status code."""
    response = client.get("/sample-prompts")
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/json"
    data = response.json()
    assert isinstance(data, list)
    if data:  # If there are sample prompts
        assert "prompt" in data[0]


def test_favicon():
    """Test that the favicon endpoint returns a 204 status code."""
    response = client.get("/favicon.ico")
    assert response.status_code == 204