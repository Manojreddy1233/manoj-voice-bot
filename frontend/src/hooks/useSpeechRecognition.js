import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Robust Web Speech Recognition API Hook
 * - Ref-based callback stability (prevents recognition instance re-creation)
 * - Automatic permission request & diagnosis
 * - Manual Stop / Silence auto-submission
 */
export function useSpeechRecognition({ onTranscriptComplete } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [isSupported, setIsSupported] = useState(true);

  const recognitionRef = useRef(null);
  const onTranscriptCompleteRef = useRef(onTranscriptComplete);
  const accumulatedTranscriptRef = useRef('');

  // Keep callback ref updated without re-running effects
  useEffect(() => {
    onTranscriptCompleteRef.current = onTranscriptComplete;
  }, [onTranscriptComplete]);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition ||
      window.mozSpeechRecognition ||
      window.msSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn('SpeechRecognition API not supported in this browser.');
      setIsSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
        setInterimTranscript('');
        accumulatedTranscriptRef.current = '';
      };

      recognition.onresult = (event) => {
        let interimText = '';
        let finalText = '';

        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            finalText += res[0].transcript + ' ';
          } else {
            interimText += res[0].transcript;
          }
        }

        const fullText = (finalText + interimText).trim();
        accumulatedTranscriptRef.current = fullText;
        setInterimTranscript(fullText);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error event:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setError('Microphone permission denied. Please click the camera/mic icon in your browser address bar and select "Allow".');
        } else if (event.error === 'no-speech') {
          // If no speech, keep listening or report gently
          setError('No voice detected. Please speak closer to the microphone.');
        } else if (event.error === 'audio-capture') {
          setError('No microphone was found. Please check your audio input devices.');
        } else if (event.error === 'network') {
          setError('Speech recognition network error. Please check your internet connection.');
        } else if (event.error !== 'aborted') {
          setError(`Speech error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.error('Failed to initialize SpeechRecognition:', err);
      setIsSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []); // Run once on mount

  const startListening = useCallback(async () => {
    if (!isSupported || !recognitionRef.current) {
      setError('Speech recognition is not supported in this browser. Please use Chrome, Edge, or type your question below.');
      return;
    }

    setError(null);
    setTranscript('');
    setInterimTranscript('');
    accumulatedTranscriptRef.current = '';

    // Prompt for microphone permission explicitly via mediaDevices if available
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      }
    } catch (permErr) {
      console.warn('Microphone permission check warning:', permErr);
      if (permErr.name === 'NotAllowedError' || permErr.name === 'PermissionDeniedError') {
        setError('Microphone access blocked. Please allow microphone permissions in your browser URL bar.');
        return;
      }
    }

    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn('Recognition start exception, retrying:', err);
      try {
        recognitionRef.current.stop();
        setTimeout(() => {
          recognitionRef.current?.start();
        }, 150);
      } catch {
        setError('Could not activate microphone. Please click again.');
      }
    }
  }, [isSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);

    // Send accumulated transcript when user stops
    const finalResult = accumulatedTranscriptRef.current.trim();
    if (finalResult && onTranscriptCompleteRef.current) {
      onTranscriptCompleteRef.current(finalResult);
      accumulatedTranscriptRef.current = '';
      setInterimTranscript('');
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    accumulatedTranscriptRef.current = '';
    setError(null);
  }, []);

  return {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  };
}
