import React, { useState } from 'react';
import { Send, CornerDownLeft } from 'lucide-react';

export function TextInput({ onSendMessage, isThinking, isListening }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || isThinking || isListening) return;

    onSendMessage(trimmed);
    setText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form className="text-input-form" onSubmit={handleSubmit}>
      <div className="input-field-wrapper">
        <input
          type="text"
          className="text-input-control"
          placeholder="Or type your question and press Enter..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isThinking || isListening}
          aria-label="Type your interview question"
        />

        <button
          type="submit"
          className="send-action-btn"
          disabled={!text.trim() || isThinking || isListening}
          title="Send question (Enter)"
          aria-label="Send question"
        >
          <Send size={18} />
          <span className="send-label">Send</span>
        </button>
      </div>
    </form>
  );
}
