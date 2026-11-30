'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  StartAudio,
  useLocalParticipant,
  useRoomContext,
  useVoiceAssistant,
} from '@livekit/components-react';
import { RoomEvent } from 'livekit-client';
import VoiceStage from './VoiceStage';
import type { AuraState } from './AuraVisualizer';
import { INITIAL_QUIZ_STATE, type QuizState } from '@/types/quiz';
import { INITIAL_NOTES_STATE, type NotesState } from '@/types/note';

function LiveKitActiveStage({
  userName,
  error,
  onDisconnect,
}: {
  userName?: string | null;
  error: string | null;
  onDisconnect: () => void;
}) {
  const { state } = useVoiceAssistant();
  const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
  const room = useRoomContext();
  const [quizState, setQuizState] = useState<QuizState>(INITIAL_QUIZ_STATE);
  const [notesState, setNotesState] = useState<NotesState>(INITIAL_NOTES_STATE);

  useEffect(() => {
    const handleData = (
      payload: Uint8Array,
      _participant?: unknown,
      _kind?: unknown,
      topic?: string
    ) => {
      try {
        const text = new TextDecoder().decode(payload);
        if (topic === 'quiz-state') {
          setQuizState(JSON.parse(text) as QuizState);
        } else if (topic === 'notes-state') {
          setNotesState(JSON.parse(text) as NotesState);
        }
      } catch {
        // Ignore malformed payloads
      }
    };

    room.on(RoomEvent.DataReceived, handleData);
    return () => {
      room.off(RoomEvent.DataReceived, handleData);
    };
  }, [room]);

  const toggleMic = useCallback(async () => {
    await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
  }, [isMicrophoneEnabled, localParticipant]);

  const auraState: AuraState =
    state === 'speaking'
      ? 'speaking'
      : state === 'thinking'
        ? 'thinking'
        : state === 'listening'
          ? 'listening'
          : 'connecting';

  const headlineMap: Record<AuraState, string> = {
    idle: 'Ready when you are!',
    connecting: 'Connecting to Gemini...',
    listening: "I'm listening — try a quiz or make a note!",
    thinking: 'Thinking it through...',
    speaking: 'Gemini is speaking...',
  };

  return (
    <VoiceStage
      modeLabel="LIVEKIT REALTIME"
      userName={userName}
      isConnected={true}
      isConnecting={false}
      isMicEnabled={isMicrophoneEnabled}
      auraState={auraState}
      statusHeadline={headlineMap[auraState]}
      statusSubtext={`LiveKit Room · Agent ${state}`}
      error={error}
      quizState={quizState}
      notesState={notesState}
      onStart={() => {}}
      onToggleMic={toggleMic}
      onDisconnect={onDisconnect}
      extraAudioNode={
        <>
          <RoomAudioRenderer />
          <div className="mb-1 flex justify-center">
            <StartAudio
              label="Click to enable audio"
              className="rounded-full bg-sky-500/20 px-3 py-1 text-xs font-medium text-sky-300 underline cursor-pointer"
            />
          </div>
        </>
      }
    />
  );
}

export default function LiveKitVoiceAgent({
  userName,
}: {
  userName?: string | null;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const res = await fetch('/api/livekit/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get LiveKit token');
      }

      setToken(data.participantToken);
      setServerUrl(data.serverUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = useCallback(() => {
    setToken(null);
    setServerUrl(null);
  }, []);

  if (token && serverUrl) {
    return (
      <LiveKitRoom
        token={token}
        serverUrl={serverUrl}
        connect={true}
        audio={true}
        video={false}
        onDisconnected={handleDisconnect}
        onError={(err) => {
          console.error('LiveKitRoom error:', err);
          setError(err.message || 'LiveKit connection error');
          handleDisconnect();
        }}
      >
        <LiveKitActiveStage
          userName={userName}
          error={error}
          onDisconnect={handleDisconnect}
        />
      </LiveKitRoom>
    );
  }

  return (
    <VoiceStage
      modeLabel="LIVEKIT REALTIME"
      userName={userName}
      isConnected={false}
      isConnecting={isConnecting}
      isMicEnabled={false}
      auraState={isConnecting ? 'connecting' : 'idle'}
      statusHeadline="Ready when you are!"
      statusSubtext="LiveKit + Gemini Live API"
      error={error}
      onStart={handleConnect}
      onToggleMic={() => {}}
      onDisconnect={handleDisconnect}
    />
  );
}
