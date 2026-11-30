'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { GeminiLive } from '@codingpheonix/gemini-live-wrapper';
import VoiceStage from './VoiceStage';
import type { AuraState } from './AuraVisualizer';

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

  const clientRef = useRef<GeminiLive | null>(null);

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
  }, []);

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
        'You are an enthusiastic, warm, and concise voice assistant. Keep answers clear, upbeat, and conversational.',
        [],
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
      : "I'm listening — go ahead!";

  const statusSubtext = `Status: ${status} · Ephemeral WebSocket active`;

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
      onStart={handleConnect}
      onToggleMic={toggleMic}
      onDisconnect={cleanup}
      onSendText={handleSendText}
    />
  );
}
