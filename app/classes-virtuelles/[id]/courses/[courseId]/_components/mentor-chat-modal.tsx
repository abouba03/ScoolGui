'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send, Loader2, AlertCircle, CheckCircle2, MessageSquare, Mic } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useVoiceChat } from '@/hooks/use-voice-chat';
import { MentorAudioMode } from './mentor-audio-mode';

interface Message {
  id: string;
  type: 'user' | 'mentor';
  content: string;
  timestamp: Date;
  confidence?: number;
  isOffTopic?: boolean;
}

interface MentorChatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chapter: {
    id: string;
    title: string;
    description: string;
  };
  courseTitle: string;
}

export default function MentorChatModal({
  open,
  onOpenChange,
  chapter,
  courseTitle,
}: MentorChatModalProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enableAudio, setEnableAudio] = useState(false);
  const [audioMode, setAudioMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasStartedListeningRef = useRef(false);
  const inFlightRef = useRef(false);
  const lastSentTranscriptRef = useRef('');

  const toSpeechText = (markdown: string) => {
    let text = markdown;
    text = text.replace(/```[\s\S]*?```/g, ' ');
    text = text.replace(/`([^`]+)`/g, '$1');
    text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    text = text.replace(/^#{1,6}\s+/gm, '');
    text = text.replace(/^>\s+/gm, '');
    text = text.replace(/^\s*[-*+]\s+/gm, '');
    text = text.replace(/^\s*\d+\.\s+/gm, '');
    text = text.replace(/\*\*([^*]+)\*\*/g, '$1');
    text = text.replace(/\*([^*]+)\*/g, '$1');
    text = text.replace(/__([^_]+)__/g, '$1');
    text = text.replace(/_([^_]+)_/g, '$1');
    text = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
    text = text.replace(/\n{2,}/g, '\n');
    text = text.replace(/\n/g, '. ');
    text = text.replace(/\s+/g, ' ').trim();
    return text;
  };
  const {
    isListening,
    isPlaying,
    transcript,
    error: voiceError,
    isSupported: voiceSupported,
    audioLevel,
    isMicWorking,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    resetTranscript,
    clearError: clearVoiceError,
    requestMicrophoneAccess,
  } = useVoiceChat();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Message initial du mentor
  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          id: '0',
          type: 'mentor',
          content: `Bonjour! 👋 Je suis ton mentor IA pour le cours "${courseTitle}". Je suis spécialisé dans le chapitre "${chapter.title}". N'hésite pas à me poser des questions sur ce sujet. Je vais t'aider à comprendre et à approfondir tes connaissances!`,
          timestamp: new Date(),
        },
      ]);
    }
  }, [open, messages.length, chapter, courseTitle]);

  const sendMessage = useCallback(async (messageText: string, retryCount = 0) => {
    const trimmedMessage = messageText.trim();
    if (!trimmedMessage || inFlightRef.current) return;
    inFlightRef.current = true;
    let willRetry = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: trimmedMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    if (audioMode) {
      resetTranscript();
      stopListening();
    }
    setIsLoading(true);
    setError(null);

    try {
      const conversationHistory = [...messages, userMessage];
      // Appel à l'API avec timeout - 30s en audio, 45s en texte
      const controller = new AbortController();
      const timeoutMs = audioMode ? 30000 : 45000;
      timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      console.log('[MentorChat] Appel API avec timeout:', timeoutMs, 'ms');

      const response = await fetch('/api/mentor/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: trimmedMessage,
          audioMode,
          chapter: {
            title: chapter.title,
            description: chapter.description,
            id: chapter.id,
          },
          courseTitle,
          conversationHistory,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la communication avec le mentor');
      }

      const data = await response.json();

      if (!data.response) {
        throw new Error('Réponse vide du mentor');
      }

      const mentorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'mentor',
        content: data.response,
        timestamp: new Date(),
        confidence: data.confidence,
        isOffTopic: data.isOffTopic,
      };

      console.log('[MentorChat] Réponse reçue:', data.response.substring(0, 50) + '...');
      setMessages((prev) => [...prev, mentorMessage]);

      if (audioMode && enableAudio) {
        console.log('[MentorChat] Lecture audio de la réponse...');
        const plainText = toSpeechText(data.response);
        speak(plainText || 'Je suis la pour t aider. Pose moi ta question.');
      }

    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('La reponse du mentor prend trop de temps. Reessaie.');
        console.error('[MentorChat] Timeout API atteint');
        // Important: nettoyer l'état même en cas d'abort
        inFlightRef.current = false;
        setIsLoading(false);
        return;
      }

      // Retry mechanism
      if (retryCount < 2 && err instanceof Error) {
        console.log(`[MentorChat] Tentative ${retryCount + 1} échouée, nouvelle tentative...`);
        const nextRetry = retryCount + 1;
        const retryMessage = trimmedMessage;
        willRetry = true;
        inFlightRef.current = false;
        setTimeout(() => {
          sendMessage(retryMessage, nextRetry);
        }, 1000);
        return;
      }

      const errorMsg = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMsg);
      console.error('[MentorChat] Erreur API:', err);
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (!willRetry) {
        inFlightRef.current = false;
        setIsLoading(false);
      }
    }
  }, [messages, chapter, courseTitle, audioMode, enableAudio, resetTranscript, stopListening, speak]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  // Démarrer l'écoute automatiquement en mode audio
  useEffect(() => {
    if (audioMode && !hasStartedListeningRef.current) {
      console.log('[MentorChat] Mode audio activé, démarrage écoute...');
      setEnableAudio(true);
      hasStartedListeningRef.current = true;
      setTimeout(() => {
        startListening();
      }, 500);
    }
    if (!audioMode) {
      hasStartedListeningRef.current = false;
      setEnableAudio(false);
      stopListening();
      stopSpeaking();
    }
  }, [audioMode, startListening, stopListening, stopSpeaking]);

  // Envoyer le message quand l'écoute se termine avec du texte
  useEffect(() => {
    console.log('[MentorChat] Check send: audioMode=', audioMode, 'transcript=', transcript, 'isListening=', isListening);
    if (audioMode && transcript && !isListening) {
      const normalized = transcript.trim();
      console.log('[MentorChat] Transcript capté:', normalized);
      if (normalized && normalized !== lastSentTranscriptRef.current) {
        console.log('[MentorChat] Envoi du message...');
        lastSentTranscriptRef.current = normalized;
        setInput(normalized);
        // Envoyer immédiatement
        sendMessage(normalized);
      }
    }
  }, [audioMode, transcript, isListening, sendMessage]);

  // Redémarrer l'écoute après que le mentor ait répondu (seulement après le premier échange)
  useEffect(() => {
    // Ne redémarre que si:
    // 1. On est en mode audio
    // 2. Le mentor ne parle pas (synthèse vocale)
    // 3. On n'écoute pas déjà
    // 4. Pas en cours de chargement
    // 5. Il y a au moins un message utilisateur ET une réponse mentor après
    const lastMessage = messages[messages.length - 1];
    const hasCompletedExchange = lastMessage?.type === 'mentor' && messages.length > 1;
    
    if (audioMode && !isPlaying && !isListening && !isLoading && hasCompletedExchange) {
      console.log('[MentorChat] Préparation redémarrage écoute après réponse mentor...');
      const timer = setTimeout(() => {
        console.log('[MentorChat] Redémarrage écoute');
        resetTranscript();
        lastSentTranscriptRef.current = ''; // Reset pour permettre de renvoyer le même message
        startListening();
      }, 1500); // Délai un peu plus long pour éviter les conflits
      return () => clearTimeout(timer);
    }
  }, [audioMode, isPlaying, isListening, isLoading, messages, resetTranscript, startListening]);

  // Demander l'accès au micro quand on passe en mode audio
  useEffect(() => {
    if (audioMode) {
      requestMicrophoneAccess();
    }
  }, [audioMode, requestMicrophoneAccess]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {audioMode ? (
        <DialogContent className="max-w-4xl h-[85vh] p-0 gap-0 bg-transparent border-0 sm:rounded-2xl">
          <DialogTitle className="sr-only">Mentor IA - Mode vocal</DialogTitle>
          <DialogDescription className="sr-only">
            Discussion vocale pour le chapitre {chapter.title} du cours {courseTitle}.
          </DialogDescription>
          <MentorAudioMode
            isListening={isListening}
            isPlaying={isPlaying}
            isLoading={isLoading}
            transcript={transcript}
            onToggleMic={() => (isListening ? stopListening() : startListening())}
            onToggleAudio={() => setEnableAudio(!enableAudio)}
            onStopSpeaking={stopSpeaking}
            onSwitchToText={() => setAudioMode(false)}
            audioEnabled={enableAudio}
            chapter={chapter}
            courseTitle={courseTitle}
            mentorMessage={messages[messages.length - 1]?.type === 'mentor' ? messages[messages.length - 1]?.content : ''}
            error={voiceError}
            isSupported={voiceSupported}
            onClearError={clearVoiceError}
            audioLevel={audioLevel}
            isMicWorking={isMicWorking}
          />
        </DialogContent>
      ) : (
        <DialogContent className="max-w-2xl h-[90vh] md:h-[85vh] p-0 gap-0 bg-transparent border-0 sm:rounded-2xl overflow-hidden">
          <DialogTitle className="sr-only">Mentor IA - Chat</DialogTitle>
          <DialogDescription className="sr-only">
            Discussion ecrite pour le chapitre {chapter.title} du cours {courseTitle}.
          </DialogDescription>
          <div className="relative w-full h-full flex flex-col bg-[#f6f6f8] dark:bg-[#101022] rounded-2xl overflow-hidden">
            
            {/* Header */}
            <header className="shrink-0 flex items-center justify-between px-4 py-4 bg-white dark:bg-[#101022] border-b border-slate-200 dark:border-slate-800">
              <div className="w-10" />
              <h2 className="text-slate-900 dark:text-white text-base font-bold flex-1 text-center">Mentor IA</h2>
              <div className="w-10" />
            </header>

            {/* Mode Toggle */}
            <div className="shrink-0 px-4 py-3 bg-white dark:bg-[#101022] border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-center">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#0f0fbd] shadow-lg shadow-[#0f0fbd]/20"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Chat</span>
                  </button>
                  <button
                    onClick={() => setAudioMode(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-700 transition-all"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Vocal</span>
                  </button>
                </div>
              </div>
              <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-2">{chapter.title}</p>
            </div>

            {/* Messages Area */}
            <div className="relative flex-1 overflow-y-auto">
              <div className="px-4 py-6">
                <div className="mx-auto w-full max-w-xl space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.type === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {message.type === 'mentor' && (
                        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#0f0fbd] flex items-center justify-center shadow-lg shadow-[#0f0fbd]/20">
                          <span className="text-white text-sm font-bold">M</span>
                        </div>
                      )}

                      <div
                        className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 ${
                          message.type === 'user'
                            ? 'bg-[#0f0fbd]/10 dark:bg-[#0f0fbd]/20 text-slate-900 dark:text-white rounded-br-md'
                            : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-md shadow-sm border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          {message.type === 'mentor' ? (
                            <ReactMarkdown
                              components={{
                                h1: ({ node, ...props }) => <h1 className="text-xl font-bold mt-4 mb-2 text-slate-900 dark:text-white" {...props} />,
                                h2: ({ node, ...props }) => <h2 className="text-lg font-bold mt-3 mb-2 text-slate-900 dark:text-white" {...props} />,
                                h3: ({ node, ...props }) => <h3 className="text-base font-bold mt-3 mb-2 text-slate-900 dark:text-white" {...props} />,
                                h4: ({ node, ...props }) => <h4 className="text-base font-semibold mt-2 mb-1 text-slate-900 dark:text-white" {...props} />,
                                p: ({ node, ...props }) => <p className="mb-2 leading-6 text-slate-700 dark:text-slate-300" {...props} />,
                                ul: ({ node, ...props }) => <ul className="list-disc list-inside mb-2 space-y-1" {...props} />,
                                ol: ({ node, ...props }) => <ol className="list-decimal list-inside mb-2 space-y-1" {...props} />,
                                li: ({ node, ...props }) => <li className="mb-1 text-slate-700 dark:text-slate-300" {...props} />,
                                strong: ({ node, ...props }) => <strong className="font-bold text-slate-900 dark:text-white" {...props} />,
                                em: ({ node, ...props }) => <em className="italic" {...props} />,
                                code: ({ node, inline, ...props }: any) => inline ? (
                                  <code className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-xs font-mono text-[#0f0fbd] dark:text-blue-300" {...props} />
                                ) : (
                                  <code className="block bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded text-xs font-mono" {...props} />
                                ),
                                pre: ({ node, ...props }) => <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg mb-2 overflow-x-auto text-xs font-mono" {...props} />,
                                blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-[#0f0fbd] bg-[#0f0fbd]/5 pl-4 pr-2 py-2 italic my-2 rounded-r-lg text-slate-700 dark:text-slate-300" {...props} />,
                                a: ({ node, ...props }) => <a className="text-[#0f0fbd] hover:underline" {...props} />,
                              }}
                            >
                              {message.content}
                            </ReactMarkdown>
                          ) : (
                            <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                          )}
                        </div>

                        {message.type === 'mentor' && (
                          <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-100 dark:border-slate-700">
                            {message.isOffTopic ? (
                              <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                                <AlertCircle className="h-3.5 w-3.5" />
                                <span>Partiellement hors sujet</span>
                              </div>
                            ) : (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#0f0fbd]" />
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                  {message.confidence
                                    ? `Confiance: ${Math.round(message.confidence * 100)}%`
                                    : 'Réponse pertinente'}
                                </span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#0f0fbd] flex items-center justify-center shadow-lg shadow-[#0f0fbd]/20">
                        <span className="text-white text-sm font-bold">M</span>
                      </div>
                      <div className="bg-white dark:bg-slate-800 rounded-2xl rounded-bl-md px-4 py-3 border border-slate-200 dark:border-slate-700 shadow-sm">
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                          <Loader2 className="h-4 w-4 animate-spin text-[#0f0fbd]" />
                          <span className="text-sm">Le mentor réfléchit...</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
                      <p className="text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        {error}
                      </p>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </div>
            </div>

            {/* Input Area */}
            <div className="shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101022] px-4 py-4">
              <div className="mx-auto w-full max-w-xl">
                <div className="flex gap-3">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Posez votre question sur ce chapitre..."
                    disabled={isLoading}
                    className="flex-1 rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-[#0f0fbd] focus:border-[#0f0fbd] px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                  <Button
                    onClick={() => sendMessage(input)}
                    disabled={isLoading || !input.trim()}
                    size="icon"
                    className="bg-[#0f0fbd] hover:bg-[#0f0fbd]/90 text-white rounded-xl h-12 w-12 shadow-lg shadow-[#0f0fbd]/20 disabled:opacity-50 disabled:shadow-none transition-all hover:scale-105 active:scale-95"
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                  </Button>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 text-center uppercase tracking-wider font-medium">
                  Appuyez sur Entrée pour envoyer
                </p>
              </div>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
