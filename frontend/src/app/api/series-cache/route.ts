import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withRole } from '@/lib/api-guard';

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug');
  if (!slug) return NextResponse.json({ error: 'Missing slug' }, { status: 400 });
  const series = await prisma.cachedSeries.findUnique({ where: { slug } });
  return NextResponse.json({ series });
}

export const POST = withRole('ADMIN', async (req: NextRequest) => {
  try {
    const body = await req.json();
    const {
      slug,
      englishTitle,
      altTitles = [],
      cover,
      description,
      tags = [],
      genres = [],
      rating,
      status,
      bestServer,
    } = body;
    if (!slug || !englishTitle) {
      return NextResponse.json({ error: 'Missing slug or englishTitle' }, { status: 400 });
    }
    const series = await prisma.cachedSeries.upsert({
      where: { slug },
      update: {
        englishTitle,
        altTitles,
        cover,
        description,
        tags,
        genres,
        rating: typeof rating === 'number' ? rating : null,
        status,
        ...(bestServer ? { bestServer } : {}),
      },
      create: {
        slug,
        englishTitle,
        altTitles,
        cover,
        description,
        tags,
        genres,
        rating: typeof rating === 'number' ? rating : null,
        status,
        bestServer: bestServer || null,
      },
    });
    return NextResponse.json({ series });
  } catch {
    return NextResponse.json({ error: 'Failed to cache series' }, { status: 500 });
  }
});
