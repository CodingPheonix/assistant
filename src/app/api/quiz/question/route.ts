import { NextRequest, NextResponse } from 'next/server';
import { requireVerifiedUser } from '@/lib/require-verified-user';
import { generateQuizRound } from '@/lib/quiz-generator';
import type { QuizCategory } from '@/types/quiz';

export async function POST(req: NextRequest) {
  const authResult = await requireVerifiedUser();
  if (authResult.errorResponse) {
    return authResult.errorResponse;
  }

  try {
    const body = await req.json().catch(() => ({}));
    const rawCat = body?.category;
    const category: QuizCategory | 'all' =
      rawCat === 'hill_areas' || rawCat === 'jotirlingas' ? rawCat : 'all';

    const questions = await generateQuizRound(category, 5);
    return NextResponse.json({ questions });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to generate quiz';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
