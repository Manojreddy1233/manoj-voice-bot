import React, { useState } from 'react';
import { Volume2, VolumeX, Copy, Check, User, Bot, Sparkles } from 'lucide-react';

export function ChatMessage({
  message,
  onReplayVoice,
  isCurrentlySpeaking,
  onStopVoice,
}) {
  const [copied, setCopied] = useState(false);
  const isAssistant = message.role === 'assistant';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy message:', err);
    }
  };

  return (
    <div className={`chat-message-row ${isAssistant ? 'assistant-row' : 'user-row'}`}>
      <div className="message-avatar">
        {isAssistant ? (
          <div className="avatar-icon assistant-avatar">
            <span>M</span>
          </div>
        ) : (
          <div className="avatar-icon user-avatar">
            <User size={18} />
          </div>
        )}
      </div>

      <div className={`message-bubble ${isAssistant ? 'assistant-bubble' : 'user-bubble'}`}>
        <div className="message-header">
          <span className="author-name">
            {isAssistant ? 'Manoj Reddy' : 'You (Interviewer)'}
          </span>
          {message.timestamp && (
            <span className="message-timestamp">{message.timestamp}</span>
          )}
        </div>

        <div className="message-text">
          <p>{message.content}</p>
        </div>

        {isAssistant && (
          <div className="message-toolbar">
            <button
              className={`toolbar-btn voice-replay-btn ${isCurrentlySpeaking ? 'speaking-active' : ''}`}
              onClick={() => {
                if (isCurrentlySpeaking) {
                  onStopVoice();
                } else {
                  onReplayVoice(message.content, message.id);
                }
              }}
              title={isCurrentlySpeaking ? 'Stop playback' : 'Replay audio voice'}
              aria-label={isCurrentlySpeaking ? 'Stop voice' : 'Play voice response'}
            >
              {isCurrentlySpeaking ? (
                <>
                  <VolumeX size={15} />
                  <span>Stop Voice</span>
                  <span className="speaking-wave">
                    <span className="wave-dot"></span>
                    <span className="wave-dot"></span>
                    <span className="wave-dot"></span>
                  </span>
                </>
              ) : (
                <>
                  <Volume2 size={15} />
                  <span>Replay Voice</span>
                </>
              )}
            </button>

            <button
              className="toolbar-btn copy-btn"
              onClick={handleCopy}
              title="Copy text response"
              aria-label="Copy message"
            >
              {copied ? (
                <>
                  <Check size={14} className="copied-icon" />
                  <span className="copied-text">Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
