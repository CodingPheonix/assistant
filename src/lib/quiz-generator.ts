import { DESTINATIONS } from './quiz';
import type { DestinationEntry, QuizCategory, QuizQuestion } from '@/types/quiz';

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sanitizeClue(text: string, dest: DestinationEntry): string {
  const baseName = dest.name.split(',')[0].replace(/\s+Temple$/i, '').trim();
  const escaped = baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text
    .replace(new RegExp(`\\b${escaped}\\b`, 'gi'), 'this destination')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchTavilyFact(
  dest: DestinationEntry
): Promise<{ clue: string; fact: string }> {
  const apiKey = process.env.TAVILY_API_KEY?.trim();
  if (!apiKey) {
    return { clue: dest.fallbackClue, fact: dest.fallbackFact };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        api_key: apiKey,
        query: dest.searchQuery,
        search_depth: 'basic',
        include_answer: true,
        max_results: 2,
      }),
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return { clue: dest.fallbackClue, fact: dest.fallbackFact };
    }

    const data = await res.json();
    const rawSnippet: string =
      data?.answer || data?.results?.[0]?.content || '';
    const sentences = rawSnippet
      .split(/(?<=[.!?])\s+/)
      .map((s: string) => s.trim())
      .filter((s: string) => s.length > 25);

    if (sentences.length === 0) {
      return { clue: dest.fallbackClue, fact: dest.fallbackFact };
    }

    const clue = sanitizeClue(sentences[0], dest);
    const fact = sentences[1] || sentences[0] || dest.fallbackFact;
    return {
      clue: clue.length > 180 ? `${clue.slice(0, 177)}...` : clue,
      fact: fact.length > 180 ? `${fact.slice(0, 177)}...` : fact,
    };
  } catch {
    return { clue: dest.fallbackClue, fact: dest.fallbackFact };
  }
}

function buildOptions(target: DestinationEntry): string[] {
  const distractors = shuffle(
    DESTINATIONS.filter((d) => d.id !== target.id)
  )
    .slice(0, 3)
    .map((d) => d.name);

  return shuffle([target.name, ...distractors]);
}

export async function generateQuizRound(
  category: QuizCategory | 'all' = 'all',
  count = 5
): Promise<QuizQuestion[]> {
  const pool =
    category === 'all'
      ? DESTINATIONS
      : DESTINATIONS.filter((d) => d.category === category);

  const selected = shuffle(pool).slice(0, Math.min(count, pool.length));

  const questions = await Promise.all(
    selected.map(async (dest) => {
      const { clue, fact } = await fetchTavilyFact(dest);
      return {
        id: dest.id,
        category: dest.category,
        destinationName: dest.name,
        region: dest.region,
        question: `Look at this destination in ${dest.region}: ${clue} Which destination is this?`,
        options: buildOptions(dest),
        funFact: fact,
        imageUrl: `/api/quiz/image/${dest.category}/${dest.file}`,
      };
    })
  );

  return questions;
}
