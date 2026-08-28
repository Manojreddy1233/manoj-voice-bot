"""
Backend API Unit & Integration Tests for Manoj Reddy AI.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.profile import MANOJ_PROFILE, build_system_prompt

client = TestClient(app)


def test_profile_integrity():
    """Verify profile fields and placeholders."""
    assert MANOJ_PROFILE["name"] == "Manoj Reddy"
    assert MANOJ_PROFILE["education"] == "[TODO]"
    assert MANOJ_PROFILE["work_experience"] == "[TODO]"
    assert MANOJ_PROFILE["strengths"] == "[TODO]"

    prompt = build_system_prompt()
    assert "Manoj Reddy" in prompt
    assert "FIRST PERSON" in prompt
    assert "NEVER fabricate personal experiences" in prompt


def test_health_check():
    """Verify GET /api/health endpoint response."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["candidate_name"] == "Manoj Reddy"
    assert "openai_configured" in data
    assert data["version"] == "1.0.0"


def test_chat_empty_question():
    """Verify empty question returns 422 or 400 error."""
    response = client.post("/api/chat", json={"question": "   "})
    assert response.status_code in [400, 422]


def test_chat_valid_question():
    """Verify POST /api/chat handles questions gracefully."""
    response = client.post(
        "/api/chat",
        json={
            "question": "What's your #1 superpower?",
            "history": []
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data
    assert len(data["answer"]) > 0
    assert data["status"] == "success"
