import React from 'react';
import { Volume2, VolumeX, RotateCcw, Sparkles, ShieldCheck, HelpCircle } from 'lucide-react';

export function Header({
  isBackendHealthy,
  isMuted,
  onToggleMute,
  onClearChat,
  messageCount,
  onOpenInfo,
}) {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="avatar-wrapper">
          <div className="candidate-avatar">
            <span>M</span>
          </div>
          <div className={`status-dot ${isBackendHealthy ? 'online' : 'offline'}`} title={isBackendHealthy ? 'Backend Connected' : 'Connecting to Backend...'} />
        </div>

        <div className="brand-text">
          <div className="title-row">
            <h1>Manoj Reddy AI</h1>
            <span className="badge-pill">
              <Sparkles size={12} className="badge-icon" />
              Verified Profile
            </span>
          </div>
          <p className="subtitle">Ask me anything and get to know me.</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          className={`control-btn ${isMuted ? 'muted' : 'active'}`}
          onClick={onToggleMute}
          title={isMuted ? 'Voice output muted (Click to unmute)' : 'Voice output active (Click to mute)'}
          aria-label={isMuted ? 'Unmute voice' : 'Mute voice'}
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          <span className="btn-label">{isMuted ? 'Muted' : 'Audio On'}</span>
        </button>

        {messageCount > 0 && (
          <button
            className="control-btn clear-btn"
            onClick={onClearChat}
            title="Clear conversation history"
            aria-label="Clear chat"
          >
            <RotateCcw size={18} />
            <span className="btn-label">Reset</span>
          </button>
        )}

        <button
          className="control-btn info-btn"
          onClick={onOpenInfo}
          title="About this assessment project"
          aria-label="Project Information"
        >
          <HelpCircle size={18} />
        </button>
      </div>
    </header>
  );
}
