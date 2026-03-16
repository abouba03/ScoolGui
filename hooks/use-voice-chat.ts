import { useState, useCallback, useRef, useEffect } from 'react';

interface VoiceChatState {
  isListening: boolean;
  isPlaying: boolean;
  transcript: string;
  error: string | null;
  isSupported: boolean;
  permissionStatus: 'prompt' | 'granted' | 'denied' | 'unknown';
  audioLevel: number; // 0-100 pour montrer le niveau audio du micro
  isMicWorking: boolean;
}

export function useVoiceChat() {
  const [state, setState] = useState<VoiceChatState>({
    isListening: false,
    isPlaying: false,
    transcript: '',
    error: null,
    isSupported: false,
    permissionStatus: 'unknown',
    audioLevel: 0,
    isMicWorking: false,
  });

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Vérifier les permissions microphone
  const checkMicrophonePermission = useCallback(async () => {
    try {
      if (navigator.permissions) {
        const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        setState(prev => ({ ...prev, permissionStatus: result.state as any }));
        return result.state;
      }
      return 'unknown';
    } catch {
      return 'unknown';
    }
  }, []);

  // Demander l'accès au microphone et tester le niveau audio
  const requestMicrophoneAccess = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        } 
      });
      
      // Créer un AudioContext pour analyser le niveau audio
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const microphone = audioContext.createMediaStreamSource(stream);
      
      analyser.smoothingTimeConstant = 0.8;
      analyser.fftSize = 1024;
      
      microphone.connect(analyser);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      mediaStreamRef.current = stream;
      
      // Fonction pour analyser le niveau audio
      const checkAudioLevel = () => {
        if (!analyserRef.current) return;
        
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        
        // Calculer le niveau moyen
        const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
        const level = Math.min(100, Math.round((average / 128) * 100));
        
        setState(prev => ({ 
          ...prev, 
          audioLevel: level,
          isMicWorking: level > 5, // Si le niveau est > 5, le micro fonctionne
        }));
        
        animationFrameRef.current = requestAnimationFrame(checkAudioLevel);
      };
      
      checkAudioLevel();
      
      setState(prev => ({ ...prev, permissionStatus: 'granted', error: null }));
      return true;
    } catch (err) {
      console.error('[VoiceChat] Erreur accès micro:', err);
      setState(prev => ({ 
        ...prev, 
        permissionStatus: 'denied',
        error: 'Accès au microphone refusé. Autorisez l\'accès dans les paramètres du navigateur.'
      }));
      return false;
    }
  }, []);

  // Arrêter l'analyse audio
  const stopAudioAnalysis = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setState(prev => ({ ...prev, audioLevel: 0 }));
  }, []);

  // Initialiser la reconnaissance vocale
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      window.SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setState(prev => ({
        ...prev,
        isSupported: false,
        error: 'La reconnaissance vocale n\'est pas supportée par votre navigateur. Utilisez Chrome ou Edge.',
      }));
      return;
    }

    // Vérifier HTTPS (sauf localhost)
    const isSecure = window.location.protocol === 'https:' || 
                     window.location.hostname === 'localhost' ||
                     window.location.hostname === '127.0.0.1';
    
    if (!isSecure) {
      setState(prev => ({
        ...prev,
        isSupported: false,
        error: 'La reconnaissance vocale nécessite une connexion HTTPS.',
      }));
      return;
    }

    setState(prev => ({ ...prev, isSupported: true }));
    checkMicrophonePermission();

    try {
      recognitionRef.current = new SpeechRecognition();
      // continuous: false = s'arrête automatiquement après une phrase
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'fr-FR';
      recognitionRef.current.maxAlternatives = 1;

      let accumulatedTranscript = '';

      recognitionRef.current.onstart = () => {
        accumulatedTranscript = '';
        console.log('[VoiceChat] Écoute démarrée');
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
          const transcriptText = event.results[i][0].transcript;
          const confidence = event.results[i][0].confidence;

          if (event.results[i].isFinal) {
            finalTranscript += transcriptText;
            console.log('[VoiceChat] Texte final:', transcriptText, 'Confiance:', confidence);
          } else {
            interimTranscript += transcriptText;
          }
        }

        // Accumuler le transcript final
        if (finalTranscript) {
          accumulatedTranscript += finalTranscript + ' ';
        }

        const displayTranscript = accumulatedTranscript + interimTranscript;
        console.log('[VoiceChat] Transcript actuel:', displayTranscript || '(vide)');

        setState((prev) => ({
          ...prev,
          transcript: displayTranscript.trim(),
        }));
      };

      recognitionRef.current.onerror = (event: any) => {
        console.log('[VoiceChat] Erreur:', event.error);
        // Ignore 'no-speech' and 'aborted' errors silently
        if (event.error === 'no-speech' || event.error === 'aborted') {
          return;
        }
        
        let errorMessage = '';
        switch (event.error) {
          case 'not-allowed':
            errorMessage = 'Accès au microphone refusé. Cliquez sur l\'icône microphone dans la barre d\'adresse pour autoriser.';
            break;
          case 'network':
            errorMessage = 'Erreur réseau. Vérifiez votre connexion internet.';
            break;
          case 'audio-capture':
            errorMessage = 'Aucun microphone détecté. Vérifiez que votre micro est bien branché.';
            break;
          case 'service-not-allowed':
            errorMessage = 'Service de reconnaissance vocale non autorisé.';
            break;
          default:
            errorMessage = `Erreur microphone: ${event.error}`;
        }
        
        setState((prev) => ({
          ...prev,
          error: errorMessage,
          isListening: false,
        }));
      };

      recognitionRef.current.onend = () => {
        console.log('[VoiceChat] Écoute terminée, transcript final:', accumulatedTranscript.trim() || '(vide)');
        setState((prev) => ({
          ...prev,
          isListening: false,
          // Garder le transcript accumulé
          transcript: accumulatedTranscript.trim() || prev.transcript,
        }));
      };
    } catch (err) {
      console.error('Erreur initialisation reconnaissance vocale:', err);
      setState(prev => ({
        ...prev,
        isSupported: false,
        error: 'Impossible d\'initialiser la reconnaissance vocale.',
      }));
    }
  }, [checkMicrophonePermission]);

  // Démarrer l'écoute
  const startListening = useCallback(async () => {
    if (!state.isSupported) {
      setState((prev) => ({
        ...prev,
        error: prev.error || 'Reconnaissance vocale non supportée par votre navigateur. Utilisez Chrome ou Edge.',
      }));
      return;
    }

    // Demander la permission micro si nécessaire
    if (state.permissionStatus !== 'granted') {
      const granted = await requestMicrophoneAccess();
      if (!granted) return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (err) {
        // Si déjà en cours d'écoute, ignorer l'erreur
        if (err instanceof Error && err.message.includes('already started')) {
          return;
        }
        setState((prev) => ({
          ...prev,
          error: 'Impossible de démarrer l\'écoute. Réessayez.',
        }));
      }
    } else {
      setState((prev) => ({
        ...prev,
        error: 'Reconnaissance vocale non initialisée',
      }));
    }
  }, [state.isSupported, state.permissionStatus, requestMicrophoneAccess]);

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

  // Effacer les erreurs
  const clearError = useCallback(() => {
    setState((prev) => ({
      ...prev,
      error: null,
    }));
  }, []);

  // Cleanup à la destruction du composant
  useEffect(() => {
    return () => {
      stopAudioAnalysis();
    };
  }, [stopAudioAnalysis]);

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
    clearError,
    requestMicrophoneAccess,
    stopAudioAnalysis,
    isSpeechRecognitionAvailable,
  };
}
