import { useState, useCallback, useRef, useEffect } from 'react';

interface VoiceChatState {
  isListening: boolean;
  isPlaying: boolean;
  transcript: string;
  error: string | null;
}

export function useVoiceChat() {
  const [state, setState] = useState<VoiceChatState>({
    isListening: false,
    isPlaying: false,
    transcript: '',
    error: null,
  });

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialiser la reconnaissance vocale
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'fr-FR';
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onstart = () => {
        setState((prev) => ({
          ...prev,
          isListening: true,
          error: null,
          transcript: '',
        }));
      };

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;

          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        setState((prev) => ({
          ...prev,
          transcript: finalTranscript || interimTranscript,
        }));
      };

      recognitionRef.current.onerror = (event: any) => {
        // Ignore 'no-speech' and 'aborted' errors silently
        if (event.error === 'no-speech' || event.error === 'aborted') {
          return;
        }
        setState((prev) => ({
          ...prev,
          error: `Erreur microphone: ${event.error}`,
          isListening: false,
        }));
      };

      recognitionRef.current.onend = () => {
        setState((prev) => ({
          ...prev,
          isListening: false,
        }));
      };
    }
  }, []);

  // Démarrer l'écoute
  const startListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
    } else {
      setState((prev) => ({
        ...prev,
        error: 'Reconnaissance vocale non supportée par votre navigateur',
      }));
    }
  }, []);

  // Arrêter l'écoute
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  // Parler (Text to Speech)
  const speak = useCallback((text: string) => {
    // Arrêter la parole précédente
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.rate = 0.95;
    utterance.pitch = 1;

    utterance.onstart = () => {
      setState((prev) => ({
        ...prev,
        isPlaying: true,
      }));
    };

    utterance.onend = () => {
      setState((prev) => ({
        ...prev,
        isPlaying: false,
      }));
    };

    utterance.onerror = () => {
      setState((prev) => ({
        ...prev,
        isPlaying: false,
      }));
    };

    synthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, []);

  // Arrêter la parole
  const stopSpeaking = useCallback(() => {
    window.speechSynthesis.cancel();
    setState((prev) => ({
      ...prev,
      isPlaying: false,
    }));
  }, []);

  // Réinitialiser la transcription
  const resetTranscript = useCallback(() => {
    setState((prev) => ({
      ...prev,
      transcript: '',
    }));
  }, []);

  // Vérifier la disponibilité
  const isSpeechRecognitionAvailable =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || (window as any).webkitSpeechRecognition);

  return {
    ...state,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    resetTranscript,
    isSpeechRecognitionAvailable,
  };
}
