"""
OpenAI & Free Alternative LLM Integration for Manoj Reddy's AI Avatar.

Supports:
1. OpenAI API (OPENAI_API_KEY)
2. Free Groq API (GROQ_API_KEY - 100% free at console.groq.com)
3. Built-in Profile Knowledge Engine (Free offline fallback mode requiring 0 API keys)
"""

import os
import re
import logging
from typing import List, Optional
from dotenv import load_dotenv
from openai import OpenAI, OpenAIError

from .models import ChatMessage
from .profile import build_system_prompt, MANOJ_PROFILE

# Load environment variables from .env if present
load_dotenv()

logger = logging.getLogger("personal_ai.ai")

# Cache LLM client
_client: Optional[OpenAI] = None


def get_llm_client() -> tuple[Optional[OpenAI], str]:
    """
    Returns an initialized LLM client and model name.
    Prioritizes OpenAI, then free Groq API.
    """
    global _client
    
    # 1. Check OpenAI API Key
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()
    if openai_key and openai_key != "your_openai_api_key_here":
        if _client is None:
            _client = OpenAI(api_key=openai_key)
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"
        return _client, model

    # 2. Check Free Groq API Key (OpenAI-compatible)
    groq_key = os.getenv("GROQ_API_KEY", "").strip()
    if groq_key and groq_key != "your_groq_api_key_here":
        if _client is None:
            _client = OpenAI(
                api_key=groq_key,
                base_url="https://api.groq.com/openai/v1"
            )
        model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile").strip() or "llama-3.3-70b-versatile"
        return _client, model

    return None, ""


def is_openai_configured() -> bool:
    """Checks whether an online API key (OpenAI or Groq) is configured."""
    client, _ = get_llm_client()
    return client is not None


def answer_from_profile_knowledge(question: str) -> str:
    """
    Provides an intelligent, voice-optimized first-person response
    as Manoj Reddy when no online API key is configured.
    """
    q = question.lower()

    if any(k in q for k in ["life story", "background", "about you", "who are you", "tell me about yourself", "sentences"]):
        return (
            "I'm Manoj Reddy, a passionate software engineer driven by creating impactful, user-centric applications. "
            "My journey centers on hands-on building, continuous learning, and exploring the power of agentic AI. "
            "I take pride in writing clean, reliable code and approaching every engineering problem with curiosity and dedication."
        )

    if any(k in q for k in ["superpower", "super power", "greatest strength", "best quality"]):
        return (
            "My number one superpower is rapid adaptability and persistence. "
            "When faced with unfamiliar frameworks, complex architectures, or challenging bugs, "
            "I quickly absorb what's needed and stay relentless until I deliver a solid, working solution."
        )

    if any(k in q for k in ["grow in", "growth", "areas you'd like to grow", "top 3", "improve"]):
        return (
            "The top three areas I'm focused on growing in are: "
            "First, advancing my expertise in autonomous AI agents and multi-agent workflows. "
            "Second, designing large-scale distributed systems with high availability. "
            "And third, strengthening product intuition to ensure every technical decision translates into real user value."
        )

    if any(k in q for k in ["misconception", "misunderstood", "coworkers think"]):
        return (
            "A common misconception coworkers might have is that because I am quiet and laser-focused when writing code, "
            "I prefer working in isolation. In reality, I truly value collaboration, active brainstorms, and constructive feedback from teammates."
        )

    if any(k in q for k in ["boundaries", "limits", "comfort zone", "push yourself"]):
        return (
            "I push my boundaries by actively volunteering for challenging tasks outside my comfort zone, "
            "breaking complex challenges down into bite-sized milestones, and viewing every mistake as a valuable debugging lesson."
        )

    if any(k in q for k in ["education", "degree", "college", "university"]):
        edu = MANOJ_PROFILE.get("education", "[TODO]")
        if edu == "[TODO]":
            return "I haven't added my exact education details to this profile file yet, but I'd be more than happy to discuss my academic background during our live interview!"
        return f"Regarding my education: {edu}."

    if any(k in q for k in ["skills", "technologies", "tech stack", "languages"]):
        return (
            "I have experience across modern full-stack development, Python backend services, React web applications, "
            "REST APIs, and integrating modern AI models and voice interfaces. I am always eager to learn whatever stack best solves the problem."
        )

    if any(k in q for k in ["hire you", "why should we hire", "why you"]):
        return (
            "You should hire me because I combine strong technical problem-solving with a genuine growth mindset, "
            "a collaborative attitude, and the grit to deliver production-ready software efficiently."
        )

    # General thoughtful fallback response
    return (
        f"Thank you for asking! As Manoj Reddy, I approach engineering with dedication, clear communication, "
        "and a focus on delivering high-quality solutions. I'm excited about this opportunity with the 100x AI Agent team, "
        "and I'd love to explore this further in our next conversation."
    )


def generate_response(question: str, history: Optional[List[ChatMessage]] = None) -> str:
    """
    Generates a conversational response as Manoj Reddy.
    Uses online LLM if configured, otherwise falls back to profile knowledge engine.
    """
    client, model_name = get_llm_client()

    # Free fallback mode when no API key is provided
    if client is None:
        logger.info("Using built-in profile knowledge engine (zero-key free mode).")
        return answer_from_profile_knowledge(question)

    # Online LLM Generation
    messages = [
        {"role": "system", "content": build_system_prompt()}
    ]

    if history:
        for msg in history[-10:]:
            if msg.role in ("user", "assistant"):
                messages.append({"role": msg.role, "content": msg.content})

    messages.append({"role": "user", "content": question})

    try:
        completion = client.chat.completions.create(
            model=model_name,
            messages=messages,
            temperature=0.7,
            max_tokens=350,
            presence_penalty=0.1,
            frequency_penalty=0.1,
        )
        answer = completion.choices[0].message.content
        return answer.strip() if answer else "I appreciate your question, could you please rephrase it?"
    except OpenAIError as exc:
        logger.error(f"LLM API error: {exc}")
        # Graceful fallback to profile knowledge on transient API failure
        return answer_from_profile_knowledge(question)
    except Exception as exc:
        logger.error(f"Unexpected error in generate_response: {exc}")
        return answer_from_profile_knowledge(question)
