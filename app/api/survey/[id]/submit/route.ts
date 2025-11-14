import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { headers } from 'next/headers';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { answers } = await request.json();
    const headersList = headers();
    const ipAddress = headersList.get('x-forwarded-for') || 'unknown';

    const response = await prisma.response.create({
      data: {
        surveyId: params.id,
        ipAddress,
        answers: {
          create: Object.entries(answers).map(([questionId, value]) => ({
            questionId,
            value: typeof value === 'string' ? value : JSON.stringify(value),
          })),
        },
      },
    });

    return NextResponse.json({ success: true, responseId: response.id });
  } catch (error) {
    console.error('Submit error:', error);
    return NextResponse.json({ error: 'Failed to submit survey' }, { status: 500 });
  }
}
