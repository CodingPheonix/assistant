'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { GeminiLive, type LiveTool } from '@codingpheonix/gemini-live-wrapper';
import VoiceStage from './VoiceStage';
import type { AuraState } from './AuraVisualizer';
import {
  INITIAL_QUIZ_STATE,
  type QuizCategory,
  type QuizQuestion,
  type QuizState,
} from '@/types/quiz';
import {
  applyEndQuiz,
  applyShowOptions,
  applySubmitAnswer,
  createActiveQuizState,
  QUIZ_AGENT_INSTRUCTIONS,
} from '@/lib/quiz-controller';

const MIC_CONSTRAINTS: MediaStreamConstraints = {
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
    sampleRate: 16000,
    channelCount: 1,
  },
};

export default function GeminiLiveVoiceAgent({
  userName,
}: {
  userName?: string | null;
}) {
  const [status, setStatus] = useState<string>('Idle');
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMicEnabled, setIsMicEnabled] = useState(false);
  const [volume, setVolume] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<QuizState>(INITIAL_QUIZ_STATE);

  const clientRef = useRef<GeminiLive | null>(null);
  const quizStateRef = useRef<QuizState>(INITIAL_QUIZ_STATE);

  const updateQuizState = useCallback((next: QuizState) => {
    quizStateRef.current = next;
    setQuizState(next);
  }, []);

  const cleanup = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.disconnect();
      clientRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
    setIsMicEnabled(false);
    setVolume(0);
    setStatus('Disconnected');
    updateQuizState(INITIAL_QUIZ_STATE);
  }, [updateQuizState]);

  useEffect(() => {
    return () => {
      clientRef.current?.disconnect();
      clientRef.current = null;
    };
  }, []);

  const startMic = useCallback(async (client: GeminiLive) => {
    const audioStream = await navigator.mediaDevices.getUserMedia(MIC_CONSTRAINTS);
    await client.startRecording(audioStream, (vol) => {
      setVolume(vol);
    });
    setIsMicEnabled(true);
  }, []);

  const buildQuizTools = useCallback((): LiveTool[] => {
    return [
      {
        name: 'start_quiz',
        description:
          'Starts a 5-question visual Indian destination quiz using Tavily clues and destination photos.',
        parameters: {
          category: {
            type: 'string',
            enum: ['all', 'hill_areas', 'jotirlingas'],
            description:
              'Destination category requested by the user: all, hill_areas, or jotirlingas.',
          },
        },
        handler: async (args) => {
          const category =
            (args.category as QuizCategory | 'all' | undefined) ?? 'all';
          const res = await fetch('/api/quiz/question', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category }),
          });
          const data = await res.json();
          if (!res.ok || !Array.isArray(data.questions)) {
            return { error: data.error || 'Could not load quiz questions.' };
          }

          const questions = data.questions as QuizQuestion[];
          const next = createActiveQuizState(questions);
          updateQuizState(next);

          const first = questions[0];
          return {
            totalQuestions: questions.length,
            questionNumber: 1,
            question: first.question,
            answerHiddenFromUser: first.destinationName,
            options: first.options,
          };
        },
      },
      {
        name: 'show_quiz_options',
        description:
          'Shows or hides the 4 multiple-choice options on screen when the user asks for options or choices.',
        parameters: {
          visible: {
            type: 'boolean',
            description: 'True to display the 4 options on screen, false to hide.',
            required: true,
          },
        },
        handler: (args) => {
          const visible = Boolean(args.visible);
          const { nextState, options } = applyShowOptions(
            quizStateRef.current,
            visible
          );
          updateQuizState(nextState);
          return { visible, options };
        },
      },
      {
        name: 'submit_quiz_answer',
        description:
          'Records whether the user answered the current quiz question correctly and advances to the next question.',
        parameters: {
          isCorrect: {
            type: 'boolean',
            description: 'True if the user identified the destination correctly.',
            required: true,
          },
          feedback: {
            type: 'string',
            description: 'Short spoken feedback sentence for the user.',
          },
        },
        handler: (args) => {
          const { nextState, resultPayload } = applySubmitAnswer(
            quizStateRef.current,
            Boolean(args.isCorrect),
            typeof args.feedback === 'string' ? args.feedback : undefined
          );
          updateQuizState(nextState);
          return resultPayload;
        },
      },
      {
        name: 'end_quiz',
        description:
          'Ends the active quiz and returns the screen back to the normal voice assistant view.',
        parameters: {},
        handler: () => {
          updateQuizState(applyEndQuiz());
          return { ended: true };
        },
      },
    ];
  }, [updateQuizState]);

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);
    setStatus('Fetching token...');

    try {
      const res = await fetch('/api/gemini/token', {
        method: 'POST',
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get Gemini ephemeral token');
      }

      const client = new GeminiLive(
        '',
        data.model,
        true,
        data.ephemeralToken,
        QUIZ_AGENT_INSTRUCTIONS,
        buildQuizTools(),
        process.env.NODE_ENV !== 'production',
        true,
        true
      );

      clientRef.current = client;

      let micStarted = false;
      client.onStatusChange = async (nextStatus) => {
        setStatus(nextStatus);

        if (nextStatus === 'Connected') {
          setIsConnected(true);
          setIsConnecting(false);

          if (!micStarted) {
            micStarted = true;
            try {
              await startMic(client);
            } catch (micErr) {
              setError(
                micErr instanceof Error
                  ? micErr.message
                  : 'Microphone permission denied'
              );
              cleanup();
            }
          }
        } else if (
          nextStatus === 'Disconnected' ||
          nextStatus === 'Reconnect Failed'
        ) {
          setIsConnected(false);
          setIsConnecting(false);
          setIsMicEnabled(false);
          setVolume(0);
          if (nextStatus === 'Reconnect Failed') {
            setError('Connection failed after reconnect attempts.');
          }
        }
      };

      client.connect();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
      cleanup();
    }
  };

  const toggleMic = async () => {
    const client = clientRef.current;
    if (!client) return;

    if (isMicEnabled) {
      client.stopRecording();
      setIsMicEnabled(false);
      setVolume(0);
    } else {
      try {
        await startMic(client);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to enable mic');
      }
    }
  };

  const handleSendText = (text: string) => {
    clientRef.current?.sendText(text);
  };

  const auraState: AuraState = !isConnected
    ? isConnecting
      ? 'connecting'
      : 'idle'
    : volume > 0.035
      ? 'speaking'
      : isMicEnabled
        ? 'listening'
        : 'thinking';

  const statusHeadline = !isMicEnabled
    ? 'Microphone is muted'
    : volume > 0.035
      ? 'Hearing your voice...'
      : "I'm listening — try asking for a quiz!";

  const statusSubtext = `Status: ${status} · Say "Start a quiz" anytime`;

  return (
    <VoiceStage
      modeLabel="GEMINI LIVE DIRECT"
      userName={userName}
      isConnected={isConnected}
      isConnecting={isConnecting}
      isMicEnabled={isMicEnabled}
      auraState={auraState}
      statusHeadline={statusHeadline}
      statusSubtext={statusSubtext}
      volume={volume}
      error={error}
      quizState={quizState}
      onStart={handleConnect}
      onToggleMic={toggleMic}
      onDisconnect={cleanup}
      onSendText={handleSendText}
    />
  );
}
