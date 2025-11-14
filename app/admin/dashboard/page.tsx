'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, FileText, Users, Plus, LogOut, TrendingUp, Clock } from 'lucide-react';
import Link from 'next/link';

interface Survey {
  id: string;
  title: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  _count: {
    responses: number;
    questions: number;
  };
}

export default function AdminDashboard() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const router = useRouter();

  useEffect(() => {
    checkAuth();
    loadSurveys();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/admin/check');
      if (!response.ok) {
        router.push('/admin');
        return;
      }
      const data = await response.json();
      setUsername(data.username);
    } catch (error) {
      router.push('/admin');
    }
  };

  const loadSurveys = async () => {
    try {
      const response = await fetch('/api/admin/surveys');
      if (response.ok) {
        const data = await response.json();
        setSurveys(data);
      }
    } catch (error) {
      console.error('Failed to load surveys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin');
  };

  const totalResponses = surveys.reduce((sum, s) => sum + s._count.responses, 0);
  const activeSurveys = surveys.filter((s) => s.isActive).length;

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-pink-900/20"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,0),rgba(0,0,0,1))]"></div>

      <div className="relative z-10 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Панель управления
              </h1>
              <p className="text-gray-400 mt-2">Добро пожаловать, {username}</p>
            </div>
            <div className="flex gap-4">
              <Link
                href="/admin/surveys/create"
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-semibold text-white hover:shadow-lg hover:shadow-purple-500/50 transition-all"
              >
                <Plus size={20} />
                Создать опрос
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-6 py-3 glass rounded-xl text-white hover:bg-white/10 transition-all"
              >
                <LogOut size={20} />
                Выйти
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="glass-strong rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 glass rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                  <FileText className="w-6 h-6 text-purple-400" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{surveys.length}</div>
              <div className="text-gray-400 text-sm">Всего опросов</div>
            </div>

            <div className="glass-strong rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 glass rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                  <Users className="w-6 h-6 text-blue-400" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{totalResponses}</div>
              <div className="text-gray-400 text-sm">Всего ответов</div>
            </div>

            <div className="glass-strong rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 glass rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20">
                  <BarChart3 className="w-6 h-6 text-green-400" />
                </div>
                <Clock className="w-5 h-5 text-yellow-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{activeSurveys}</div>
              <div className="text-gray-400 text-sm">Активных опросов</div>
            </div>
          </div>

          <div className="glass-strong rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Ваши опросы</h2>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
                <p className="mt-4 text-gray-400">Загрузка...</p>
              </div>
            ) : surveys.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">Опросов пока нет</p>
                <Link
                  href="/admin/surveys/create"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-semibold text-white hover:shadow-lg hover:shadow-purple-500/50 transition-all"
                >
                  <Plus size={20} />
                  Создать первый опрос
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {surveys.map((survey) => (
                  <Link
                    key={survey.id}
                    href={`/admin/surveys/${survey.id}`}
                    className="block glass rounded-xl p-6 hover:bg-white/10 transition-all"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-semibold text-white">{survey.title}</h3>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              survey.isActive
                                ? 'bg-green-500/20 text-green-400'
                                : 'bg-gray-500/20 text-gray-400'
                            }`}
                          >
                            {survey.isActive ? 'Активен' : 'Неактивен'}
                          </span>
                        </div>
                        {survey.description && (
                          <p className="text-gray-400 text-sm">{survey.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-6 text-sm">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Users size={16} />
                        <span>{survey._count.responses} ответов</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400">
                        <FileText size={16} />
                        <span>{survey._count.questions} вопросов</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400">
                        <Clock size={16} />
                        <span>{new Date(survey.createdAt).toLocaleDateString('ru-RU')}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
