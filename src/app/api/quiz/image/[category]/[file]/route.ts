import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { requireVerifiedUser } from '@/lib/require-verified-user';
import { isValidAssetPath } from '@/lib/quiz';

export async function GET(
  _req: Request,
  context: { params: Promise<{ category: string; file: string }> }
) {
  const authResult = await requireVerifiedUser();
  if (authResult.errorResponse) {
    return authResult.errorResponse;
  }

  const { category, file } = await context.params;

  if (!isValidAssetPath(category, file)) {
    return NextResponse.json({ error: 'Image not found' }, { status: 404 });
  }

  const imagePath = path.join(process.cwd(), 'src', 'assets', category, file);
  const buffer = await readFile(imagePath);

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'private, max-age=3600',
    },
  });
}
