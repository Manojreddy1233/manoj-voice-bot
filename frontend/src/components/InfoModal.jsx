import React from 'react';
import { X, ShieldCheck, Cpu, Mic, KeyRound, ExternalLink } from 'lucide-react';

export function InfoModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <ShieldCheck size={22} className="modal-icon" />
            <h3>Project Assessment Information</h3>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <section className="modal-section">
            <h4>🎯 Purpose</h4>
            <p>
              This is a personal AI voice application representing <strong>Manoj Reddy</strong> for job interview assessments. It allows recruiters to ask spontaneous or structured questions via voice or text and receive conversational answers.
            </p>
          </section>

          <section className="modal-section">
            <h4>🛡️ Security & Architecture</h4>
            <ul>
              <li><strong>Zero Frontend Secrets:</strong> API keys remain strictly on the FastAPI backend.</li>
              <li><strong>Profile Grounding:</strong> Answers use verified facts from <code>backend/app/profile.py</code> without fabricating achievements or history.</li>
              <li><strong>Voice Flow:</strong> Web Speech Recognition → FastAPI backend → AI Response → Spoken output via Web Speech Synthesis.</li>
            </ul>
          </section>

          <section className="modal-section">
            <h4>🎤 Voice Interaction Guide</h4>
            <p>
              Click <strong>Start Talking</strong> and speak clearly into your microphone. Once you finish speaking, your question is transcribed and sent to the candidate AI, which responds both with visible text and spoken audio.
            </p>
          </section>
        </div>

        <div className="modal-footer">
          <button className="btn-modal-close" onClick={onClose}>
            Got it, let's talk!
          </button>
        </div>
      </div>
    </div>
  );
}
