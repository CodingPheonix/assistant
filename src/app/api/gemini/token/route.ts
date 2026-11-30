import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { requireVerifiedUser } from '@/lib/require-verified-user';

const DEFAULT_MODEL = 'gemini-3.1-flash-live-preview';

export async function POST() {
  try {
    const authResult = await requireVerifiedUser();
    if (authResult.errorResponse) {
      return authResult.errorResponse;
    }

    const apiKey = process.env.GOOGLE_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Missing GOOGLE_API_KEY in environment variables.' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: 'v1alpha' },
    });

    const expireTime = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const newSessionExpireTime = new Date(Date.now() + 60 * 1000).toISOString();

    const token = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime,
        newSessionExpireTime,
        httpOptions: { apiVersion: 'v1alpha' },
      },
    });

    if (!token.name) {
      return NextResponse.json(
        { error: 'Failed to create Gemini ephemeral token.' },
        { status: 500 }
      );
    }

    const model = process.env.GEMINI_LIVE_MODEL?.trim() || DEFAULT_MODEL;

    return NextResponse.json(
      {
        ephemeralToken: token.name,
        model,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to generate ephemeral token';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
