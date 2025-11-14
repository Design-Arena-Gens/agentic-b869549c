import Link from 'next/link';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const surveys = await prisma.survey.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
    take: 1,
  });

  const activeSurvey = surveys[0];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-pink-900/20"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,0),rgba(0,0,0,1))]"></div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-8">
        <div className="glass-strong rounded-3xl p-12 max-w-2xl w-full text-center animate-fade-in">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
            Добро пожаловать
          </h1>
          <p className="text-gray-300 text-lg mb-8">
            Пройдите опрос и получите доступ к эксклюзивным материалам
          </p>

          {activeSurvey ? (
            <div className="space-y-6">
              <div className="glass rounded-xl p-6 text-left">
                <h2 className="text-2xl font-semibold mb-2 text-white">{activeSurvey.title}</h2>
                {activeSurvey.description && (
                  <p className="text-gray-400">{activeSurvey.description}</p>
                )}
              </div>

              <Link
                href={`/survey/${activeSurvey.id}`}
                className="inline-block px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-semibold text-white text-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105"
              >
                Начать опрос
              </Link>
            </div>
          ) : (
            <div className="text-gray-400">
              Нет активных опросов в данный момент
            </div>
          )}
        </div>

        <div className="mt-8">
          <Link
            href="/admin"
            className="text-gray-500 hover:text-gray-300 text-sm transition-colors"
          >
            Вход для администратора
          </Link>
        </div>
      </div>
    </div>
  );
}
