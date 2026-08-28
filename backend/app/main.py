"""
FastAPI application entry point for the 100x Personal AI Voice Bot.
"""

import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from .models import ChatRequest, ChatResponse, HealthResponse
from .profile import MANOJ_PROFILE
from .ai import generate_response, is_openai_configured

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("personal_ai.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown event handler."""
    logger.info("Starting 100x Personal AI Voice Bot Backend...")
    logger.info(f"Candidate Profile: {MANOJ_PROFILE['name']}")
    logger.info(f"OpenAI API Configured: {is_openai_configured()}")
    yield
    logger.info("Shutting down 100x Personal AI Voice Bot Backend.")


app = FastAPI(
    title="100x Personal AI Voice Bot API",
    description="Backend API for Manoj Reddy's Personal Voice Avatar.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
cors_origins_env = os.getenv("CORS_ORIGINS", "*")
if cors_origins_env == "*":
    origins = ["*"]
else:
    origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins != ["*"] else ["*"],
    allow_credentials=True if origins != ["*"] else False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get(
    "/api/health",
    response_model=HealthResponse,
    summary="Health check and server configuration status",
    tags=["System"]
)
async def health_check() -> HealthResponse:
    """Returns the operational status of the service and configuration state."""
    return HealthResponse(
        status="healthy",
        candidate_name=MANOJ_PROFILE["name"],
        openai_configured=is_openai_configured(),
        version="1.0.0"
    )


@app.post(
    "/api/chat",
    response_model=ChatResponse,
    summary="Generate a conversational answer as Manoj Reddy",
    tags=["Chat"]
)
async def chat_endpoint(request: ChatRequest) -> ChatResponse:
    """
    Accepts a question and optional conversation history,
    then returns Manoj Reddy's voice-optimized response.
    """
    clean_question = request.question.strip()
    if not clean_question:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question cannot be empty."
        )

    try:
        answer = generate_response(
            question=clean_question,
            history=request.history
        )
        return ChatResponse(answer=answer, status="success")
    except Exception as exc:
        logger.error(f"Error processing chat request: {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal error generating answer."
        )


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)
