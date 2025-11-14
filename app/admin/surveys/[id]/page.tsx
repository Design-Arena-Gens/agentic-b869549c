'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Users, BarChart, Trash2, Settings, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import {
  BarChart as RechartsBar,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface Answer {
  id: string;
  value: string;
  question: {
    id: string;
    text: string;
    type: string;
  };
}

interface Response {
  id: string;
  completedAt: string;
  ipAddress: string | null;
  answers: Answer[];
}

interface Question {
  id: string;
  text: string;
  type: string;
  options: string | null;
  required: boolean;
  order: number;
}

interface Survey {
  id: string;
  title: string;
  description: string | null;
  articleUrl: string | null;
  isActive: boolean;
  createdAt: string;
  questions: Question[];
  responses: Response[];
}

const COLORS = ['#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function SurveyDetails() {
  const params = useParams();
  const router = useRouter();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadSurvey();
  }, []);

  const loadSurvey = async () => {
    try {
      const response = await fetch(`/api/admin/surveys/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setSurvey(data);
      } else if (response.status === 401) {
        router.push('/admin');
      }
    } catch (error) {
      console.error('Failed to load survey:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async () => {
    if (!survey) return;
    try {
      const response = await fetch(`/api/admin/surveys/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: survey.title,
          description: survey.description,
          articleUrl: survey.articleUrl,
          isActive: !survey.isActive,
        }),
      });

      if (response.ok) {
        loadSurvey();
      }
    } catch (error) {
      console.error('Failed to toggle survey:', error);
    }
  };

  const deleteSurvey = async () => {
    if (!confirm('Вы уверены, что хотите удалить этот опрос?')) return;

    try {
      const response = await fetch(`/api/admin/surveys/${params.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/admin/dashboard');
      }
    } catch (error) {
      console.error('Failed to delete survey:', error);
    }
  };

  const getQuestionAnalytics = (question: Question) => {
    if (!survey) return null;

    const answers = survey.responses.flatMap((r) =>
      r.answers.filter((a) => a.question.id === question.id)
    );

    if (question.type === 'radio') {
      const options = question.options ? JSON.parse(question.options) : [];
      const counts: { [key: string]: number } = {};
      options.forEach((opt: string) => (counts[opt] = 0));
      answers.forEach((a) => {
        if (counts[a.value] !== undefined) counts[a.value]++;
      });

      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }

    if (question.type === 'checkbox') {
      const options = question.options ? JSON.parse(question.options) : [];
      const counts: { [key: string]: number } = {};
      options.forEach((opt: string) => (counts[opt] = 0));
      answers.forEach((a) => {
        try {
          const selected = JSON.parse(a.value);
          selected.forEach((s: string) => {
            if (counts[s] !== undefined) counts[s]++;
          });
        } catch (e) {}
      });

      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }

    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-strong rounded-3xl p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-300">Загрузка...</p>
        </div>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-strong rounded-3xl p-8 text-center">
          <p className="text-gray-300">Опрос не найден</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-pink-900/20"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,0),rgba(0,0,0,1))]"></div>

      <div className="relative z-10 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4"
            >
              <ArrowLeft size={20} />
              Назад в панель
            </Link>

            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    {survey.title}
                  </h1>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      survey.isActive
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-gray-500/20 text-gray-400'
                    }`}
                  >
                    {survey.isActive ? 'Активен' : 'Неактивен'}
                  </span>
                </div>
                {survey.description && <p className="text-gray-400">{survey.description}</p>}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={toggleActive}
                  className="flex items-center gap-2 px-4 py-2 glass rounded-xl text-white hover:bg-white/10 transition-all"
                >
                  {survey.isActive ? <EyeOff size={20} /> : <Eye size={20} />}
                  {survey.isActive ? 'Деактивировать' : 'Активировать'}
                </button>
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className="flex items-center gap-2 px-4 py-2 glass rounded-xl text-white hover:bg-white/10 transition-all"
                >
                  <Settings size={20} />
                </button>
                <button
                  onClick={deleteSurvey}
                  className="flex items-center gap-2 px-4 py-2 glass rounded-xl text-red-400 hover:bg-red-500/20 transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          </div>

          {showSettings && (
            <div className="glass-strong rounded-2xl p-6 mb-8 animate-fade-in">
              <h3 className="text-xl font-semibold text-white mb-4">Настройки</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">ID опроса:</span>
                  <span className="text-white font-mono">{survey.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Создан:</span>
                  <span className="text-white">
                    {new Date(survey.createdAt).toLocaleString('ru-RU')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Ссылка на статью:</span>
                  <span className="text-white">{survey.articleUrl || 'Не указана'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Публичная ссылка:</span>
                  <a
                    href={`/survey/${survey.id}`}
                    target="_blank"
                    className="text-purple-400 hover:text-purple-300"
                  >
                    /survey/{survey.id}
                  </a>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="glass-strong rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-6 h-6 text-purple-400" />
                <span className="text-gray-400">Всего ответов</span>
              </div>
              <div className="text-3xl font-bold text-white">{survey.responses.length}</div>
            </div>

            <div className="glass-strong rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <BarChart className="w-6 h-6 text-blue-400" />
                <span className="text-gray-400">Вопросов</span>
              </div>
              <div className="text-3xl font-bold text-white">{survey.questions.length}</div>
            </div>

            <div className="glass-strong rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-6 h-6 text-green-400" />
                <span className="text-gray-400">Средний охват</span>
              </div>
              <div className="text-3xl font-bold text-white">
                {survey.responses.length > 0
                  ? (
                      (survey.responses.reduce(
                        (sum, r) => sum + r.answers.length,
                        0
                      ) /
                        survey.responses.length /
                        survey.questions.length) *
                      100
                    ).toFixed(0)
                  : 0}
                %
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {survey.questions.map((question, index) => {
              const analytics = getQuestionAnalytics(question);

              return (
                <div key={question.id} className="glass-strong rounded-2xl p-6">
                  <h3 className="text-xl font-semibold text-white mb-4">
                    {index + 1}. {question.text}
                  </h3>

                  {analytics && analytics.length > 0 ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <ResponsiveContainer width="100%" height={300}>
                          <RechartsBar data={analytics}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis
                              dataKey="name"
                              stroke="rgba(255,255,255,0.5)"
                              tick={{ fill: 'rgba(255,255,255,0.7)' }}
                            />
                            <YAxis stroke="rgba(255,255,255,0.5)" tick={{ fill: 'rgba(255,255,255,0.7)' }} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: 'rgba(0,0,0,0.8)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                              }}
                            />
                            <Bar dataKey="value" fill="#a855f7" radius={[8, 8, 0, 0]} />
                          </RechartsBar>
                        </ResponsiveContainer>
                      </div>

                      <div>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={analytics}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) =>
                                `${name}: ${(percent * 100).toFixed(0)}%`
                              }
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {analytics.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: 'rgba(0,0,0,0.8)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {survey.responses
                        .flatMap((r) =>
                          r.answers.filter((a) => a.question.id === question.id)
                        )
                        .map((answer, idx) => (
                          <div key={idx} className="glass rounded-lg p-3">
                            <p className="text-gray-300">{answer.value}</p>
                          </div>
                        ))}
                      {survey.responses.filter((r) =>
                        r.answers.some((a) => a.question.id === question.id)
                      ).length === 0 && (
                        <p className="text-gray-500 text-center py-4">Ответов пока нет</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
