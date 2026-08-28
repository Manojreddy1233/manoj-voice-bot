import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom hook for Web Speech Synthesis (Text-to-Speech)
 * Features: markdown clean-up, voice selection, mute toggle, and cancel.
 */
export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [currentSpeakingId, setCurrentSpeakingId] = useState(null);
  
  const voicesRef = useRef([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false);
      return;
    }

    const updateVoices = () => {
      try {
        voicesRef.current = window.speechSynthesis.getVoices() || [];
      } catch (err) {
        console.error('Error fetching synthesis voices:', err);
      }
    };

    updateVoices();

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const cleanTextForSpeech = (text) => {
    if (!text) return '';
    return text
      .replace(/\[TODO\]/g, 'not added yet')
      .replace(/[*_#`~>]/g, '') // remove markdown symbols
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // convert markdown links to text
      .replace(/\n+/g, '. ') // replace linebreaks with pause
      .trim();
  };

  const cancel = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentSpeakingId(null);
    }
  }, []);

  const speak = useCallback((text, messageId = null) => {
    if (!isSupported || isMuted || !text) return;

    cancel();

    const cleanText = cleanTextForSpeech(text);
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    // Pick best natural voice if available
    const voices = voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(
      (v) => (v.lang === 'en-US' || v.lang.startsWith('en')) && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel'))
    ) || voices.find((v) => v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentSpeakingId(messageId);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setCurrentSpeakingId(null);
    };

    utterance.onerror = (event) => {
      // Ignore interruption/cancel errors
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        console.warn('Speech synthesis error:', event);
      }
      setIsSpeaking(false);
      setCurrentSpeakingId(null);
    };

    window.speechSynthesis.speak(utterance);
  }, [isSupported, isMuted, cancel]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      if (!prev) {
        cancel();
      }
      return !prev;
    });
  }, [cancel]);

  return {
    isSpeaking,
    isMuted,
    isSupported,
    currentSpeakingId,
    speak,
    cancel,
    toggleMute,
  };
}
