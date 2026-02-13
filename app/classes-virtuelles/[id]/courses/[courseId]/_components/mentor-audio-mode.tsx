'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Mic, MicOff, Phone, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
}: AudioModeProps) {
  const [callTime, setCallTime] = useState(0);
  const [waveHeight, setWaveHeight] = useState<number[]>(Array(12).fill(20));

  useEffect(() => {
    const timer = setInterval(() => {
      setCallTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Animer la waveform
  useEffect(() => {
    if (isListening || isPlaying) {
      const interval = setInterval(() => {
        setWaveHeight((prev) =>
          prev.map(() => Math.random() * 45 + 10)
        );
      }, 100);
      return () => clearInterval(interval);
    } else {
      setWaveHeight(Array(12).fill(20));
    }
  }, [isListening, isPlaying]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full h-full relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-100 via-gray-50 to-gray-200">
      {/* Ambient glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-gray-300/15 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-gray-400/10 rounded-full blur-3xl" />
      
      {/* Noise texture overlay */}
      <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay" 
           style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' /%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' /%3E%3C/svg%3E")' }} 
      />

      {/* Content */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-between p-6 md:p-10">
        {/* Top Toggle - Enhanced */}
        <div className="mt-4 md:mt-6 rounded-full backdrop-blur-sm bg-white/60 border border-gray-300 p-1.5 flex items-center gap-1.5 shadow-lg">
          <button
            onClick={onSwitchToText}
            className="px-5 py-2.5 rounded-full text-xs md:text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all duration-200 flex items-center gap-2"
          >
            <MessageSquare className="h-3.5 w-3.5 md:h-4 md:w-4" />
            <span>Chat</span>
          </button>
          <button
            className="px-5 py-2.5 rounded-full text-xs md:text-sm font-semibold text-white bg-gray-900 shadow-md flex items-center gap-2"
            aria-current="true"
          >
            <Mic className="h-3.5 w-3.5 md:h-4 md:w-4" />
            <span>Voice</span>
          </button>
        </div>

        {/* Waveform - Premium */}
        <div className="flex-1 flex items-center justify-center w-full">
          <div className="relative">
            {/* Glow effect behind waveform when active */}
            {(isListening || isPlaying) && (
              <div className="absolute inset-0 blur-xl opacity-40">
                <div className="flex items-end justify-center gap-1.5 h-24 md:h-28">
                  {waveHeight.map((height, i) => (
                    <div
                      key={i}
                      className="w-1.5 md:w-2 rounded-full"
                      style={{
                        height: `${height}px`,
                        background: 'linear-gradient(to top, rgba(107, 114, 128, 0.5), rgba(156, 163, 175, 0.5))',
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
            
            {/* Main waveform */}
            <div className="relative flex items-end justify-center gap-1.5 md:gap-2 h-24 md:h-28 px-4">
              {waveHeight.map((height, i) => (
                <div
                  key={i}
                  className="relative w-1.5 md:w-2 rounded-full transition-all duration-150 ease-out"
                  style={{
                    height: `${height}px`,
                    background: (isListening || isPlaying)
                      ? 'linear-gradient(to top, rgba(55, 65, 81, 0.85), rgba(107, 114, 128, 0.95))'
                      : 'rgba(209, 213, 219, 0.4)',
                    boxShadow: (isListening || isPlaying) 
                      ? '0 0 6px rgba(107, 114, 128, 0.3), 0 0 2px rgba(55, 65, 81, 0.4)'
                      : 'none',
                    transform: (isListening || isPlaying) ? 'scaleY(1)' : 'scaleY(0.7)',
                  }}
                >
                  {/* Inner highlight */}
                  {(isListening || isPlaying) && (
                    <div 
                      className="absolute inset-x-0 top-0 h-1/3 rounded-full"
                      style={{
                        background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.4), transparent)',
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mic Button - Premium Design */}
        <div className="mb-8 flex flex-col items-center gap-4">
          <div className="relative">
            {/* Outer glow ring when active */}
            {isListening && (
              <>
                <div className="absolute inset-0 rounded-full bg-gray-400/20 blur-2xl animate-pulse" />
                <div className="absolute -inset-4 rounded-full border-2 border-gray-400/30 animate-ping" />
              </>
            )}
            
            <Button
              onClick={onToggleMic}
              disabled={isPlaying || isLoading}
              className={`relative h-20 w-36 md:h-24 md:w-40 rounded-full transition-all duration-300 border-2 ${
                isListening
                  ? 'bg-gray-900 border-gray-900 shadow-2xl shadow-gray-500/30 scale-105'
                  : 'bg-white border-gray-300 hover:bg-gray-50 hover:border-gray-400 shadow-xl'
              }`}
              title={isListening ? 'Arrêter l\'écoute' : 'Commencer à parler'}
            >
              <div className="flex flex-col items-center justify-center gap-1">
                {isListening ? (
                  <>
                    <MicOff className="h-6 w-6 md:h-7 md:w-7 text-white" />
                    <span className="text-[10px] font-semibold text-white">STOP</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-6 w-6 md:h-7 md:w-7 text-gray-700" />
                    <span className="text-[10px] font-medium text-gray-600">PARLER</span>
                  </>
                )}
              </div>
            </Button>
          </div>
          
          <div className="text-[11px] md:text-xs text-gray-600 font-medium">
            {isListening && 'En écoute...'}
            {isPlaying && 'Le mentor répond...'}
            {isLoading && !isPlaying && !isListening && 'Traitement...'}
            {!isListening && !isPlaying && !isLoading && 'Cliquez pour commencer'}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 0.9; }
        }
      `}</style>
    </div>
  );
}
