"""
End-to-end verification script for Manoj Reddy's Personal AI Voice Bot.
"""

import sys
import requests
import json

BASE_URL = "http://127.0.0.1:8000"

SAMPLE_QUESTIONS = [
    "What should we know about your life story in a few sentences?",
    "What's your #1 superpower?",
    "What are the top 3 areas you'd like to grow in?",
    "What misconception do your coworkers have about you?",
    "How do you push your boundaries and limits?",
]

def test_health():
    print("\n--- 1. Testing GET /api/health ---")
    resp = requests.get(f"{BASE_URL}/api/health", timeout=5)
    print(f"Status Code: {resp.status_code}")
    print(f"Response: {resp.json()}")
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}"
    data = resp.json()
    assert data["candidate_name"] == "Manoj Reddy"
    assert data["status"] == "healthy"
    print("Health check PASSED")

def test_chat_questions():
    print("\n--- 2. Testing POST /api/chat with sample interview questions ---")
    history = []
    for q in SAMPLE_QUESTIONS:
        print(f"\nAsking: '{q}'")
        payload = {"question": q, "history": history}
        resp = requests.post(f"{BASE_URL}/api/chat", json=payload, timeout=10)
        print(f"Status Code: {resp.status_code}")
        assert resp.status_code == 200, f"Expected 200, got {resp.status_code}"
        data = resp.json()
        answer = data["answer"]
        print(f"Answer: {answer[:120]}...")
        assert len(answer) > 0
        history.append({"role": "user", "content": q})
        history.append({"role": "assistant", "content": answer})
    print("\nAll sample questions answered successfully!")

if __name__ == "__main__":
    try:
        test_health()
        test_chat_questions()
        print("\n==============================================")
        print("ALL END-TO-END CHECKS FOR MANOJ REDDY PASSED!")
        print("==============================================")
    except AssertionError as ae:
        print(f"\nVerification FAILED: {ae}")
        sys.exit(1)
    except Exception as e:
        print(f"\nUnexpected verification error: {e}")
        sys.exit(1)
