'use client';

import GeminiLiveVoiceAgent from './GeminiLiveVoiceAgent';
import LiveKitVoiceAgent from './LiveKitVoiceAgent';

export default function VoiceAgent({
  useLiveKit,
  userName,
}: {
  useLiveKit: boolean;
  userName?: string | null;
}) {
  return useLiveKit ? (
    <LiveKitVoiceAgent userName={userName} />
  ) : (
    <GeminiLiveVoiceAgent userName={userName} />
  );
}
