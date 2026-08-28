"""
Pydantic data models for the 100x Personal AI Voice Bot API.
"""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    """Represents a single message in the conversation history."""
    role: Literal["user", "assistant", "system"] = Field(
        ...,
        description="The role of the message author."
    )
    content: str = Field(
        ...,
        min_length=1,
        description="The text content of the message."
    )


class ChatRequest(BaseModel):
    """Request payload for the POST /api/chat endpoint."""
    question: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="The candidate or recruiter question to answer."
    )
    history: Optional[List[ChatMessage]] = Field(
        default=[],
        description="Optional recent conversation turns for context."
    )


class ChatResponse(BaseModel):
    """Response payload for the POST /api/chat endpoint."""
    answer: str = Field(
        ...,
        description="The spoken AI response as Mallikarjuna."
    )
    status: str = Field(
        default="success",
        description="Status indicator of the response."
    )


class HealthResponse(BaseModel):
    """Response payload for the GET /api/health endpoint."""
    status: str = Field(..., description="API operational status.")
    candidate_name: str = Field(..., description="Name of the candidate avatar.")
    openai_configured: bool = Field(..., description="Whether a valid OpenAI API key is detected.")
    version: str = Field(default="1.0.0", description="API service version.")
