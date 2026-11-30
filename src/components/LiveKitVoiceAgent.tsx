'use client';

import { useCallback, useState } from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  StartAudio,
  useLocalParticipant,
  useVoiceAssistant,
} from '@livekit/components-react';
import VoiceStage from './VoiceStage';
import type { AuraState } from './AuraVisualizer';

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
    listening: "I'm listening — go ahead!",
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
      onStart={() => {}}
      onToggleMic={toggleMic}
      onDisconnect={onDisconnect}
      extraAudioNode={
        <>
          <RoomAudioRenderer />
          <div className="mb-2 flex justify-center">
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
