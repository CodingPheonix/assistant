'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Sparkles,
} from 'lucide-react';
import AuraVisualizer, { type AuraState } from './AuraVisualizer';
import QuizStage from './QuizStage';
import NotesStage from './NotesStage';
import type { QuizState } from '@/types/quiz';
import type { NotesState } from '@/types/note';

interface VoiceStageProps {
  modeLabel: string;
  userName?: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  isMicEnabled: boolean;
  auraState: AuraState;
  statusHeadline: string;
  statusSubtext: string;
  volume?: number;
  error: string | null;
  quizState?: QuizState;
  notesState?: NotesState;
  onStart: () => void;
  onToggleMic: () => void;
  onDisconnect: () => void;
  onSendText?: (text: string) => void;
  extraAudioNode?: ReactNode;
}

function formatTimer(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

function SessionTimer() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="font-mono text-xs font-medium tracking-wider text-slate-300">
      {formatTimer(elapsed)}
    </span>
  );
}

export default function VoiceStage({
  modeLabel,
  userName,
  isConnected,
  isConnecting,
  isMicEnabled,
  auraState,
  statusHeadline,
  statusSubtext,
  volume = 0,
  error,
  quizState,
  notesState,
  onStart,
  onToggleMic,
  onDisconnect,
  onSendText,
  extraAudioNode,
}: VoiceStageProps) {
  const [showTextInput, setShowTextInput] = useState(false);
  const [draftText, setDraftText] = useState('');

  const firstName = userName?.trim().split(/\s+/)[0] || 'there';

  if (isConnected && quizState && quizState.status !== 'idle') {
    return (
      <QuizStage
        quizState={quizState}
        auraState={auraState}
        extraAudioNode={extraAudioNode}
      />
    );
  }

  if (isConnected && notesState && notesState.status === 'open') {
    return (
      <NotesStage
        notesState={notesState}
        auraState={auraState}
        extraAudioNode={extraAudioNode}
      />
    );
  }

  const handleTextSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed || !onSendText) return;
    onSendText(trimmed);
    setDraftText('');
  };

  return (
    <div className="glass-panel relative w-full max-w-xl overflow-hidden rounded-[2rem] p-6 sm:p-9">
      {/* Top subtle accent glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-sky-500/15 blur-3xl"
        aria-hidden="true"
      />

      {extraAudioNode}

      {!isConnected ? (
        <div className="relative flex flex-col items-center text-center">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-sky-400/20 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-sky-300">
            <Sparkles className="h-3 w-3" />
            {modeLabel}
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Hey {firstName}, let&apos;s talk!
          </h1>
          <p className="mt-2 max-w-sm text-sm text-slate-300/90 sm:text-base">
            Save time with real-time, expressive voice intelligence powered by
            Gemini Live.
          </p>

          <div className="my-4 h-44 w-44 sm:my-6 sm:h-60 sm:w-60">
            <AuraVisualizer
              variant="orb"
              state={isConnecting ? 'connecting' : 'idle'}
            />
          </div>

          {error && (
            <div className="mb-5 w-full rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={onStart}
            disabled={isConnecting}
            className="glow-pill group flex w-full max-w-xs items-center justify-between rounded-full border border-sky-400/25 bg-[#0A1836]/90 p-2 pr-5 text-sm font-semibold text-white transition hover:border-sky-400/50 hover:bg-[#0D2148] disabled:opacity-60 cursor-pointer"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-950 shadow transition-transform group-hover:scale-105">
              {isConnecting ? (
                <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              ) : (
                <ArrowRight className="h-5 w-5" />
              )}
            </span>
            <span className="text-base tracking-tight">
              {isConnecting ? 'Connecting...' : 'Start Now'}
            </span>
            <span className="flex items-center text-sky-300/80 transition-transform group-hover:translate-x-1">
              <ChevronRight className="h-4 w-4" />
            </span>
          </button>
        </div>
      ) : (
        <div className="relative flex flex-col items-center text-center">
          {/* Active Session Header */}
          <div className="flex w-full items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 font-medium text-sky-300">
              <span
                className={`h-2 w-2 rounded-full ${
                  auraState === 'speaking'
                    ? 'animate-pulse bg-emerald-400'
                    : auraState === 'listening'
                      ? 'animate-pulse bg-sky-400'
                      : 'bg-amber-400'
                }`}
              />
              {auraState.charAt(0).toUpperCase() + auraState.slice(1)}
            </span>

            <SessionTimer />
          </div>

          {/* Sweeping Waveform Visualizer */}
          <div className="mt-3 h-36 w-full sm:h-48">
            <AuraVisualizer
              variant="wave"
              state={auraState}
              volume={volume}
            />
          </div>

          {/* Center Dynamic Headline */}
          <div className="mt-2 min-h-[4.5rem] px-2">
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-3xl">
              {statusHeadline}
            </h2>
            <p className="mt-1.5 text-xs text-sky-200/75 sm:text-sm">
              {statusSubtext}
            </p>
          </div>

          {error && (
            <div className="mt-3 w-full rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          {/* Optional Quick Text Bar */}
          {showTextInput && onSendText && (
            <form
              onSubmit={handleTextSubmit}
              className="mt-4 flex w-full items-center gap-2 rounded-full border border-sky-400/25 bg-slate-950/75 p-1.5 pl-4"
            >
              <input
                type="text"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder="Type a message to Gemini..."
                className="flex-1 bg-transparent text-xs text-white placeholder-slate-400 outline-none sm:text-sm"
              />
              <button
                type="submit"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-500 cursor-pointer"
                aria-label="Send text message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          )}

          {/* Screen 2 Style Circular Control Dock */}
          <div className="mt-7 flex items-center justify-center gap-6 sm:gap-8">
            <button
              type="button"
              onClick={onToggleMic}
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition cursor-pointer ${
                isMicEnabled
                  ? 'border-sky-400/25 bg-slate-900/80 text-slate-200 hover:border-sky-400/50 hover:text-white'
                  : 'border-red-500/60 bg-red-500/15 text-red-400 hover:bg-red-500/25'
              }`}
              aria-label={isMicEnabled ? 'Mute microphone' : 'Unmute microphone'}
              title={isMicEnabled ? 'Mute mic' : 'Unmute mic'}
            >
              {isMicEnabled ? (
                <Mic className="h-5 w-5" />
              ) : (
                <MicOff className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowTextInput(false);
                onDisconnect();
              }}
              className="glow-primary flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-sky-400 text-white ring-4 ring-sky-400/20 transition hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="End voice session"
              title="End Call"
            >
              <PhoneOff className="h-6 w-6" />
            </button>

            {onSendText ? (
              <button
                type="button"
                onClick={() => setShowTextInput((prev) => !prev)}
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition cursor-pointer ${
                  showTextInput
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-300'
                    : 'border-sky-400/25 bg-slate-900/80 text-slate-200 hover:border-sky-400/50 hover:text-white'
                }`}
                aria-label="Toggle text input"
                title="Type message"
              >
                <MessageSquare className="h-5 w-5" />
              </button>
            ) : (
              <div className="h-12 w-12" aria-hidden="true" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
