'use client';

import { useState, useEffect, useMemo } from 'react';
import { MessageSquare, Mic, MicOff, Volume2, AlertCircle, X, Loader2, Sparkles } from 'lucide-react';

interface AudioModeProps {
  isListening: boolean;
  isPlaying: boolean;
  isLoading: boolean;
  transcript: string;
  onToggleMic: () => void;
  onToggleAudio: () => void;
  onStopSpeaking: () => void;
  onSwitchToText: () => void;
  audioEnabled: boolean;
  chapter: {
    title: string;
  };
  courseTitle: string;
  mentorMessage: string;
  error?: string | null;
  isSupported?: boolean;
  onClearError?: () => void;
  audioLevel?: number;
  isMicWorking?: boolean;
}

export function MentorAudioMode({
  isListening,
  isPlaying,
  isLoading,
  transcript,
  onToggleMic,
  onToggleAudio,
  onStopSpeaking,
  onSwitchToText,
  audioEnabled,
  chapter,
  courseTitle,
  mentorMessage,
  error,
  isSupported = true,
  onClearError,
  audioLevel = 0,
  isMicWorking = false,
}: AudioModeProps) {
  const [callTime, setCallTime] = useState(0);
  const [waveHeights, setWaveHeights] = useState<number[]>(Array(5).fill(8));

  // Timer
  useEffect(() => {
    const timer = setInterval(() => setCallTime((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Wave animation
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setWaveHeights(Array(5).fill(0).map(() => 8 + Math.random() * 32));
      }, 120);
      return () => clearInterval(interval);
    } else if (isListening && isMicWorking) {
      setWaveHeights(Array(5).fill(0).map((_, i) => 
        8 + (audioLevel / 100) * 28 * (0.5 + Math.sin(Date.now() / 80 + i * 0.8) * 0.5)
      ));
    } else {
      setWaveHeights(Array(5).fill(8));
    }
  }, [isListening, isPlaying, audioLevel, isMicWorking]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Status
  const status = useMemo(() => {
    if (!isSupported) return { label: 'Non disponible', sub: 'Navigateur incompatible' };
    if (isPlaying) return { label: 'Le mentor répond', sub: 'Écoutez attentivement...' };
    if (isLoading) return { label: 'Réflexion en cours', sub: 'Analyse de votre question...' };
    if (isListening) return { label: 'Je vous écoute', sub: 'Parlez maintenant' };
    return { label: 'Mode vocal actif', sub: 'Appuyez sur le micro pour parler' };
  }, [isSupported, isPlaying, isLoading, isListening]);

  // Mic disabled when bot is speaking or loading
  const isMicDisabled = isPlaying || isLoading || !isSupported;

  return (
    <div className="w-full h-full flex flex-col bg-[#f6f6f8] dark:bg-[#101022] rounded-2xl overflow-hidden">
      
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-4 py-4 bg-white dark:bg-[#101022] border-b border-slate-200 dark:border-slate-800">
        <div className="w-10" />
        <div className="flex-1 text-center">
          <h2 className="text-slate-900 dark:text-white text-base font-bold truncate px-2">
            Mentor IA
          </h2>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
          <div className={`w-2 h-2 rounded-full ${
            isPlaying || isListening ? 'bg-[#0f0fbd] animate-pulse' : 'bg-slate-400'
          }`} />
          <span className="text-xs font-mono text-slate-600 dark:text-slate-300">{formatTime(callTime)}</span>
        </div>
      </header>

      {/* Mode Toggle */}
      <div className="shrink-0 px-4 py-3 bg-white dark:bg-[#101022] border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              onClick={onSwitchToText}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-700 transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat</span>
            </button>
            <button
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#0f0fbd] shadow-lg shadow-[#0f0fbd]/20"
            >
              <Mic className="w-4 h-4" />
              <span>Vocal</span>
            </button>
          </div>
        </div>
        <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-2">{chapter.title}</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mx-4 mt-4">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
            <p className="text-sm text-red-700 dark:text-red-300 flex-1">{error}</p>
            {onClearError && (
              <button onClick={onClearError} className="text-red-400 hover:text-red-600 transition-colors">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 gap-8">
        
        {/* Central Orb */}
        <div className="relative">
          {/* Pulse rings */}
          {(isListening || isPlaying) && (
            <>
              <div className={`absolute -inset-4 rounded-full border-2 ${
                isPlaying ? 'border-[#0f0fbd]/30' : 'border-[#0f0fbd]/20'
              } animate-ping`} style={{ animationDuration: '2s' }} />
              <div className={`absolute -inset-8 rounded-full border ${
                isPlaying ? 'border-[#0f0fbd]/20' : 'border-[#0f0fbd]/10'
              } animate-pulse`} />
            </>
          )}

          {/* Main Avatar */}
          <div className={`relative w-32 h-32 md:w-40 md:h-40 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl ${
            isPlaying 
              ? 'bg-[#0f0fbd] shadow-[#0f0fbd]/30' 
              : isListening 
                ? 'bg-[#0f0fbd] shadow-[#0f0fbd]/30' 
                : isLoading
                  ? 'bg-[#0f0fbd]/80 shadow-[#0f0fbd]/20'
                  : 'bg-white dark:bg-slate-800 shadow-slate-200 dark:shadow-slate-900'
          }`}>
            
            {/* Waves */}
            {(isPlaying || (isListening && isMicWorking)) && (
              <div className="absolute inset-0 flex items-center justify-center gap-1.5">
                {waveHeights.map((h, i) => (
                  <div
                    key={i}
                    className="w-1.5 md:w-2 rounded-full bg-white/90 transition-all duration-100"
                    style={{ height: `${h}px` }}
                  />
                ))}
              </div>
            )}

            {/* Icons */}
            {!isPlaying && !(isListening && isMicWorking) && (
              <>
                {isLoading ? (
                  <Loader2 className="w-12 h-12 md:w-14 md:h-14 text-white animate-spin" />
                ) : isListening ? (
                  <Mic className="w-12 h-12 md:w-14 md:h-14 text-white" />
                ) : (
                  <Sparkles className="w-12 h-12 md:w-14 md:h-14 text-[#0f0fbd] dark:text-white" />
                )}
              </>
            )}
          </div>

          {/* Audio level ring */}
          {isListening && (
            <svg className="absolute -inset-3 w-[calc(100%+24px)] h-[calc(100%+24px)] -rotate-90">
              <circle
                cx="50%" cy="50%" r="calc(50% - 3px)"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                className="text-slate-200 dark:text-slate-700"
              />
              <circle
                cx="50%" cy="50%" r="calc(50% - 3px)"
                fill="none"
                stroke={isMicWorking ? '#0f0fbd' : '#ef4444'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${audioLevel * 2.8} 300`}
                className="transition-all duration-100"
              />
            </svg>
          )}
        </div>

        {/* Status Text */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            {(isListening || isPlaying) && (
              <span className={`inline-block w-2.5 h-2.5 rounded-full animate-pulse ${
                isPlaying ? 'bg-[#0f0fbd]' : isMicWorking ? 'bg-green-500' : 'bg-red-500'
              }`} />
            )}
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{status.label}</h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{status.sub}</p>
          
          {isListening && (
            <p className={`text-xs font-medium ${isMicWorking ? 'text-green-600' : 'text-red-500'}`}>
              {isMicWorking ? '● Signal micro OK' : '○ Aucun signal détecté'}
            </p>
          )}
        </div>

        {/* Transcript Card */}
        {transcript && (
          <div className="w-full max-w-sm">
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium mb-1.5">Votre message</p>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{transcript}</p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="shrink-0 px-4 pb-8 pt-4 bg-gradient-to-t from-white dark:from-[#101022] to-transparent">
        <div className="flex flex-col items-center gap-4">
          
          {/* Main Mic Button */}
          <button
            onClick={onToggleMic}
            disabled={isMicDisabled}
            className={`group relative w-16 h-16 md:w-20 md:h-20 rounded-full transition-all duration-200 ${
              isMicDisabled 
                ? 'bg-slate-200 dark:bg-slate-700 cursor-not-allowed' 
                : isListening
                  ? 'bg-[#0f0fbd] shadow-2xl shadow-[#0f0fbd]/40 scale-110'
                  : 'bg-[#0f0fbd] shadow-xl shadow-[#0f0fbd]/30 hover:shadow-2xl hover:shadow-[#0f0fbd]/40 hover:scale-105 active:scale-95'
            }`}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              {isPlaying ? (
                <MicOff className="w-7 h-7 text-white/50" />
              ) : isLoading ? (
                <Loader2 className="w-7 h-7 text-white/50 animate-spin" />
              ) : (
                <Mic className={`w-7 h-7 ${isMicDisabled ? 'text-slate-400' : 'text-white'}`} />
              )}
            </div>
            
            {isListening && (
              <div className="absolute -inset-2 rounded-full border-2 border-[#0f0fbd]/50 animate-ping" style={{ animationDuration: '1.5s' }} />
            )}
          </button>

          {/* Hint */}
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
            {!isSupported && 'Utilisez Chrome, Edge ou Safari'}
            {isSupported && isPlaying && 'Le mentor parle...'}
            {isSupported && isLoading && !isPlaying && 'Traitement en cours...'}
            {isSupported && isListening && 'Appuyez pour terminer'}
            {isSupported && !isListening && !isPlaying && !isLoading && 'Appuyez pour parler'}
          </p>

          {/* Stop Button */}
          {isPlaying && (
            <button
              onClick={onStopSpeaking}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium transition-all"
            >
              <X className="w-4 h-4" />
              Arrêter la lecture
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
