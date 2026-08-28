import React from 'react';
import { Mic, MicOff, Square, AlertCircle, Radio, Loader2 } from 'lucide-react';

export function VoiceButton({
  isListening,
  isThinking,
  isSupported,
  interimTranscript,
  error,
  onStartListening,
  onStopListening,
  onClearError,
}) {
  return (
    <div className="voice-interaction-container">
      {/* Unsupported Browser Warning */}
      {!isSupported && (
        <div className="fallback-banner alert-warning" role="alert">
          <AlertCircle size={18} className="banner-icon" />
          <div className="banner-content">
            <strong>Speech recognition is not supported in this browser.</strong>
            <span> Please type your question in the text box below.</span>
          </div>
        </div>
      )}

      {/* Microphone Error Notification */}
      {error && isSupported && (
        <div className="fallback-banner alert-error" role="alert">
          <AlertCircle size={18} className="banner-icon" />
          <div className="banner-content">
            <span>{error}</span>
          </div>
          {onClearError && (
            <button className="banner-close-btn" onClick={onClearError} title="Dismiss">
              ×
            </button>
          )}
        </div>
      )}

      {/* Main Microphone Button */}
      {isSupported && (
        <div className="voice-button-wrapper">
          <div className={`pulse-ring ${isListening ? 'active' : ''}`} />
          <div className={`pulse-ring ring-outer ${isListening ? 'active' : ''}`} />

          <button
            className={`voice-action-btn ${isListening ? 'listening' : ''} ${isThinking ? 'thinking' : ''}`}
            onClick={isListening ? onStopListening : onStartListening}
            disabled={isThinking}
            aria-label={isListening ? 'Stop listening' : 'Start speaking with microphone'}
            title={isListening ? 'Click to stop recording' : 'Click to start speaking'}
          >
            {isThinking ? (
              <Loader2 size={36} className="spin-icon" />
            ) : isListening ? (
              <Square size={32} className="mic-icon-stop" />
            ) : (
              <Mic size={36} className="mic-icon" />
            )}
            
            <span className="voice-btn-text">
              {isThinking ? 'Thinking...' : isListening ? 'Stop Talking' : 'Start Talking'}
            </span>
          </button>
        </div>
      )}

      {/* Live Speech Recognition Transcription Indicator */}
      {isListening && (
        <div className="live-transcript-card" aria-live="polite">
          <div className="live-indicator">
            <Radio size={14} className="radio-pulse" />
            <span>Listening to your voice...</span>
          </div>
          <div className="waveform-visualizer">
            <span className="bar bar-1"></span>
            <span className="bar bar-2"></span>
            <span className="bar bar-3"></span>
            <span className="bar bar-4"></span>
            <span className="bar bar-5"></span>
          </div>
          <p className="interim-text">
            {interimTranscript ? `"${interimTranscript}"` : 'Speak into your microphone...'}
          </p>
        </div>
      )}
    </div>
  );
}
