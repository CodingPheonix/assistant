'use client';

import type { ReactNode } from 'react';
import { Award, CheckCircle2, HelpCircle, Mic, Sparkles, XCircle } from 'lucide-react';
import type { QuizState } from '@/types/quiz';
import type { AuraState } from './AuraVisualizer';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export default function QuizStage({
  quizState,
  auraState,
  extraAudioNode,
}: {
  quizState: QuizState;
  auraState: AuraState;
  extraAudioNode?: ReactNode;
}) {
  const currentQuestion = quizState.questions[quizState.currentIndex];
  const total = quizState.questions.length;
  const isCompleted = quizState.status === 'completed';

  return (
    <div className="glass-panel relative flex h-full max-h-full w-full max-w-2xl flex-col justify-between overflow-hidden rounded-[2rem] p-4 sm:p-6">
      {extraAudioNode}

      {/* Top Status & Score Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            {isCompleted
              ? 'Quiz Complete'
              : `Question ${quizState.currentIndex + 1} / ${total}`}
          </span>

          {!isCompleted && currentQuestion && (
            <span className="rounded-full border border-slate-700/80 bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-300">
              {currentQuestion.category === 'hill_areas'
                ? 'Hill Areas'
                : 'Jyotirlingas'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Award className="h-3.5 w-3.5" />
            Score: {quizState.score}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/20 bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-sky-200">
            <span
              className={`h-2 w-2 rounded-full ${
                auraState === 'speaking'
                  ? 'animate-pulse bg-emerald-400'
                  : auraState === 'listening'
                    ? 'animate-pulse bg-sky-400'
                    : 'bg-amber-400'
              }`}
            />
            {auraState === 'speaking'
              ? 'Speaking'
              : auraState === 'thinking'
                ? 'Thinking'
                : 'Listening'}
          </span>
        </div>
      </div>

      {/* Main Single-Screen Quiz Body */}
      {isCompleted ? (
        <div className="my-auto flex flex-col items-center justify-center py-3 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/15 text-sky-300 shadow-[0_0_32px_rgba(56,189,248,0.3)]">
            <Award className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Final Score: {quizState.score} / {total}
          </h2>
          {quizState.lastFeedback && (
            <div className="mt-3 max-w-md rounded-2xl border border-sky-400/20 bg-slate-950/70 px-4 py-3 text-xs leading-relaxed text-slate-200 sm:text-sm">
              <p className="font-semibold text-sky-300">
                {quizState.lastFeedback.message}
              </p>
              <p className="mt-1 text-slate-300">
                {quizState.lastFeedback.funFact}
              </p>
            </div>
          )}
        </div>
      ) : currentQuestion ? (
        <div className="my-auto flex min-h-0 flex-1 flex-col justify-center gap-3 py-2">
          {/* Destination Visual Clue */}
          <div className="relative mx-auto h-32 w-full overflow-hidden rounded-2xl border border-sky-400/20 bg-slate-950 sm:h-44">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentQuestion.imageUrl}
              alt="Destination visual clue"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-950/85 to-transparent" />
            <span className="absolute bottom-2 left-3 inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-2.5 py-0.5 text-[11px] font-medium text-sky-200 backdrop-blur">
              <HelpCircle className="h-3 w-3 text-sky-400" />
              Region: {currentQuestion.region}
            </span>
          </div>

          {/* Feedback Banner for Previous Answer */}
          {quizState.lastFeedback && (
            <div
              className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
                quizState.lastFeedback.isCorrect
                  ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-amber-400/30 bg-amber-500/10 text-amber-200'
              }`}
            >
              {quizState.lastFeedback.isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              )}
              <div className="min-w-0">
                <span className="font-semibold">
                  {quizState.lastFeedback.message}{' '}
                </span>
                <span className="text-slate-300">
                  {quizState.lastFeedback.funFact}
                </span>
              </div>
            </div>
          )}

          {/* Single Active Question */}
          <h2 className="text-center text-sm font-bold leading-snug text-white sm:text-lg">
            {currentQuestion.question}
          </h2>

          {/* Optional 4 Options (Voice-Activated Only) */}
          {quizState.showOptions && (
            <div className="grid grid-cols-2 gap-2">
              {currentQuestion.options.map((opt, idx) => (
                <div
                  key={opt}
                  className="flex items-center gap-2 rounded-xl border border-sky-400/20 bg-slate-950/75 px-3 py-2 text-left text-xs text-slate-100 sm:text-sm"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-[11px] font-bold text-sky-300">
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="truncate font-medium">{opt}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Voice-Only Footer Cue (No Buttons/Inputs) */}
      <div className="flex shrink-0 items-center justify-center gap-2 border-t border-sky-400/10 pt-2.5 text-[11px] text-slate-400 sm:text-xs">
        <Mic className="h-3.5 w-3.5 text-sky-400" />
        <span>
          {isCompleted
            ? 'Voice only · Say "play again" or "stop quiz"'
            : quizState.showOptions
              ? 'Voice only · Speak your answer or say "stop quiz"'
              : 'Voice only · Speak your answer, say "give me options", or "stop quiz"'}
        </span>
      </div>
    </div>
  );
}
