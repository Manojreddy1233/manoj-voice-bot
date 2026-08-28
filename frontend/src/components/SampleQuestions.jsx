import React from 'react';
import { HelpCircle, MessageSquare } from 'lucide-react';

const SAMPLE_QUESTIONS = [
  "What should we know about your life story in a few sentences?",
  "What's your #1 superpower?",
  "What are the top 3 areas you'd like to grow in?",
  "What misconception do your coworkers have about you?",
  "How do you push your boundaries and limits?",
];

export function SampleQuestions({ onSelectQuestion, disabled }) {
  return (
    <div className="sample-questions-section">
      <div className="sample-header">
        <MessageSquare size={14} className="sample-icon" />
        <span>Suggested Interview Questions:</span>
      </div>
      <div className="sample-chips-grid">
        {SAMPLE_QUESTIONS.map((question, index) => (
          <button
            key={index}
            className="sample-chip-btn"
            onClick={() => onSelectQuestion(question)}
            disabled={disabled}
            title={`Ask: "${question}"`}
          >
            <span className="chip-bullet">💬</span>
            <span className="chip-text">{question}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
