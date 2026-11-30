import { NextRequest, NextResponse } from 'next/server';
import {
  AccessToken,
  RoomAgentDispatch,
  RoomConfiguration,
  type VideoGrant,
} from 'livekit-server-sdk';
import { requireVerifiedUser } from '@/lib/require-verified-user';

export async function POST(req: NextRequest) {
  try {
    const authResult = await requireVerifiedUser();
    if (authResult.errorResponse) {
      return authResult.errorResponse;
    }

    const apiKey = process.env.LIVEKIT_API_KEY?.trim();
    const apiSecret = process.env.LIVEKIT_API_SECRET?.trim();
    const serverUrl = process.env.LIVEKIT_URL?.trim();

    if (!serverUrl || !apiKey || !apiSecret) {
      return NextResponse.json(
        {
          error:
            'Missing LIVEKIT_URL, LIVEKIT_API_KEY, or LIVEKIT_API_SECRET in environment variables.',
        },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const agentName =
      (typeof body?.agentName === 'string' && body.agentName.trim()) ||
      process.env.LIVEKIT_AGENT_NAME ||
      'gemini-voice-agent';

    const participantName = authResult.user.name || 'user';
    const participantIdentity = `voice_user_${authResult.user.id}`;
    const roomName = `voice_room_${Math.floor(Math.random() * 10_000)}`;
    const userMetadata = JSON.stringify({ userId: authResult.user.id });

    const at = new AccessToken(apiKey, apiSecret, {
      identity: participantIdentity,
      name: participantName,
      metadata: userMetadata,
      ttl: '15m',
    });

    const grant: VideoGrant = {
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canPublishData: true,
      canSubscribe: true,
    };
    at.addGrant(grant);

    at.roomConfig = new RoomConfiguration({
      agents: [
        new RoomAgentDispatch({
          agentName,
          metadata: userMetadata,
        }),
      ],
    });

    const participantToken = await at.toJwt();

    return NextResponse.json(
      {
        serverUrl,
        roomName,
        participantName,
        participantToken,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to generate token';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
