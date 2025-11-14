import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/session';

export async function GET() {
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const surveys = await prisma.survey.findMany({
      include: {
        _count: {
          select: { responses: true, questions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(surveys);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch surveys' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session.isLoggedIn) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { title, description, articleUrl, questions } = await request.json();

    const survey = await prisma.survey.create({
      data: {
        title,
        description,
        articleUrl,
        questions: {
          create: questions.map((q: any, index: number) => ({
            text: q.text,
            type: q.type,
            options: q.options ? JSON.stringify(q.options) : null,
            required: q.required,
            order: index,
          })),
        },
      },
      include: { questions: true },
    });

    return NextResponse.json(survey);
  } catch (error) {
    console.error('Create survey error:', error);
    return NextResponse.json({ error: 'Failed to create survey' }, { status: 500 });
  }
}
