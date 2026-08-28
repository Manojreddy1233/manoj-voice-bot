import React, { useEffect, useRef } from 'react';
import { ChatMessage } from './ChatMessage';
import { Sparkles, Mic, MessageCircle, ShieldCheck } from 'lucide-react';

export function ChatWindow({
  messages,
  isThinking,
  currentSpeakingId,
  onReplayVoice,
  onStopVoice,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  return (
    <div className="chat-window-container">
      {messages.length === 0 ? (
        <div className="empty-welcome-hero">
          <div className="hero-badge">
            <Sparkles size={16} className="hero-sparkle" />
            <span>Interactive Interview Avatar</span>
          </div>
          <h2 className="hero-title">Ready for your questions</h2>
          <p className="hero-desc">
            Speak through your microphone or select a sample question to explore my background, engineering philosophy, and communication style.
          </p>

          <div className="feature-grid">
            <div className="feature-item">
              <div className="feature-icon mic">
                <Mic size={18} />
              </div>
              <div className="feature-info">
                <h4>Voice First</h4>
                <p>Real-time speech recognition & spoken responses</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon verified">
                <ShieldCheck size={18} />
              </div>
              <div className="feature-info">
                <h4>Verified Profile</h4>
                <p>Grounded in authentic data without hallucinations</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon secure">
                <MessageCircle size={18} />
              </div>
              <div className="feature-info">
                <h4>Zero API Keys Needed</h4>
                <p>Publicly testable without entering credentials</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="messages-stream">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              isCurrentlySpeaking={currentSpeakingId === message.id}
              onReplayVoice={onReplayVoice}
              onStopVoice={onStopVoice}
            />
          ))}

          {/* AI Thinking / Loading State */}
          {isThinking && (
            <div className="chat-message-row assistant-row thinking-row">
              <div className="message-avatar">
                <div className="avatar-icon assistant-avatar thinking-avatar">
                  <span>M</span>
                </div>
              </div>
              <div className="message-bubble assistant-bubble thinking-bubble">
                <div className="typing-indicator">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
                <span className="thinking-text">Manoj Reddy is thinking...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} className="scroll-anchor" />
        </div>
      )}
    </div>
  );
}
