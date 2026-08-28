import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { VoiceButton } from './components/VoiceButton';
import { SampleQuestions } from './components/SampleQuestions';
import { ChatWindow } from './components/ChatWindow';
import { TextInput } from './components/TextInput';
import { InfoModal } from './components/InfoModal';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export function App() {
  const [messages, setMessages] = useState([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isBackendHealthy, setIsBackendHealthy] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  // Speech Synthesis Hook
  const {
    isSpeaking,
    isMuted,
    currentSpeakingId,
    speak,
    cancel: cancelSpeech,
    toggleMute,
  } = useSpeechSynthesis();

  // Send message to backend API
  const handleSendMessage = useCallback(async (questionText) => {
    if (!questionText || !questionText.trim() || isThinking) return;

    // Cancel any currently playing speech before proceeding
    cancelSpeech();

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessageId = `user-${Date.now()}`;
    const newUserMessage = {
      id: userMessageId,
      role: 'user',
      content: questionText.trim(),
      timestamp,
    };

    // Update messages with user's question
    setMessages((prev) => [...prev, newUserMessage]);
    setIsThinking(true);

    try {
      // Build conversation history for context (exclude id and timestamp)
      const conversationHistory = messages.slice(-8).map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const endpoint = `${API_BASE_URL}/api/chat`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: questionText.trim(),
          history: conversationHistory,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server responded with status ${response.status}`);
      }

      const data = await response.json();
      const assistantMessageId = `assistant-${Date.now()}`;
      const assistantMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: data.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Automatically speak the response
      speak(data.answer, assistantMessageId);
    } catch (err) {
      console.error('Chat error:', err);
      const errorMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `I had trouble connecting to my backend server (${err.message}). Please ensure the backend is running and try again.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsThinking(false);
    }
  }, [isThinking, messages, cancelSpeech, speak]);

  // Speech Recognition Hook
  const {
    isListening,
    interimTranscript,
    error: micError,
    isSupported: isSpeechRecognitionSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({
    onTranscriptComplete: (finalTranscript) => {
      if (finalTranscript) {
        handleSendMessage(finalTranscript);
      }
    },
  });

  // Health check on initial mount
  useEffect(() => {
    let isMounted = true;
    const checkHealth = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/health`);
        if (res.ok && isMounted) {
          setIsBackendHealthy(true);
        } else if (isMounted) {
          setIsBackendHealthy(false);
        }
      } catch {
        if (isMounted) setIsBackendHealthy(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleClearChat = () => {
    cancelSpeech();
    setMessages([]);
  };

  const handleStartVoice = () => {
    cancelSpeech();
    startListening();
  };

  return (
    <div className="app-container">
      {/* Navigation Header */}
      <Header
        isBackendHealthy={isBackendHealthy}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onClearChat={handleClearChat}
        messageCount={messages.length}
        onOpenInfo={() => setIsInfoOpen(true)}
      />

      {/* Main Microphone Interaction Area */}
      <VoiceButton
        isListening={isListening}
        isThinking={isThinking}
        isSupported={isSpeechRecognitionSupported}
        interimTranscript={interimTranscript}
        error={micError}
        onStartListening={handleStartVoice}
        onStopListening={stopListening}
        onClearError={resetTranscript}
      />

      {/* Sample Interview Questions */}
      <SampleQuestions
        onSelectQuestion={handleSendMessage}
        disabled={isThinking || isListening}
      />

      {/* Chat Messages Stream */}
      <ChatWindow
        messages={messages}
        isThinking={isThinking}
        currentSpeakingId={currentSpeakingId}
        onReplayVoice={speak}
        onStopVoice={cancelSpeech}
      />

      {/* Fallback Text Input */}
      <TextInput
        onSendMessage={handleSendMessage}
        isThinking={isThinking}
        isListening={isListening}
      />

      {/* Recruiter Assessment Info Modal */}
      <InfoModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
      />
    </div>
  );
}

export default App;
