'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2, GripVertical } from 'lucide-react';
import Link from 'next/link';

interface Question {
  text: string;
  type: 'text' | 'textarea' | 'radio' | 'checkbox';
  options: string[];
  required: boolean;
}

export default function CreateSurvey() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [articleUrl, setArticleUrl] = useState('');
  const [questions, setQuestions] = useState<Question[]>([
    { text: '', type: 'text', options: [], required: true },
  ]);
  const [submitting, setSubmitting] = useState(false);

  const addQuestion = () => {
    setQuestions([...questions, { text: '', type: 'text', options: [], required: true }]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const addOption = (questionIndex: number) => {
    const updated = [...questions];
    updated[questionIndex].options.push('');
    setQuestions(updated);
  };

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updated = [...questions];
    updated[questionIndex].options[optionIndex] = value;
    setQuestions(updated);
  };

  const removeOption = (questionIndex: number, optionIndex: number) => {
    const updated = [...questions];
    updated[questionIndex].options.splice(optionIndex, 1);
    setQuestions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch('/api/admin/surveys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          articleUrl,
          questions: questions.map((q) => ({
            text: q.text,
            type: q.type,
            options: q.options.filter((o) => o.trim()),
            required: q.required,
          })),
        }),
      });

      if (response.ok) {
        router.push('/admin/dashboard');
      } else {
        alert('Ошибка при создании опроса');
      }
    } catch (error) {
      alert('Ошибка подключения');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-pink-900/20"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,0),rgba(0,0,0,1))]"></div>

      <div className="relative z-10 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4"
            >
              <ArrowLeft size={20} />
              Назад в панель
            </Link>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Создать опрос
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="glass-strong rounded-2xl p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Основная информация</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Название опроса *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Например: Опрос для аудитории"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Описание
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                    placeholder="Краткое описание опроса"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Ссылка на статью (после прохождения)
                  </label>
                  <input
                    type="url"
                    value={articleUrl}
                    onChange={(e) => setArticleUrl(e.target.value)}
                    className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="https://example.com/article"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Эта ссылка будет показана после прохождения опроса
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-strong rounded-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-white">Вопросы</h2>
                <button
                  type="button"
                  onClick={addQuestion}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white text-sm hover:shadow-lg hover:shadow-purple-500/50 transition-all"
                >
                  <Plus size={16} />
                  Добавить вопрос
                </button>
              </div>

              <div className="space-y-6">
                {questions.map((question, qIndex) => (
                  <div key={qIndex} className="glass rounded-xl p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="mt-3 cursor-move">
                        <GripVertical size={20} className="text-gray-500" />
                      </div>
                      <div className="flex-1 space-y-4">
                        <div className="flex gap-4">
                          <input
                            type="text"
                            value={question.text}
                            onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
                            required
                            className="flex-1 px-4 py-2 glass rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder={`Вопрос ${qIndex + 1}`}
                          />
                          <button
                            type="button"
                            onClick={() => removeQuestion(qIndex)}
                            className="p-2 glass rounded-lg text-red-400 hover:bg-red-500/20 transition-all"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>

                        <div className="flex gap-4">
                          <select
                            value={question.type}
                            onChange={(e) =>
                              updateQuestion(
                                qIndex,
                                'type',
                                e.target.value as Question['type']
                              )
                            }
                            className="px-4 py-2 glass rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                          >
                            <option value="text">Короткий текст</option>
                            <option value="textarea">Длинный текст</option>
                            <option value="radio">Один вариант</option>
                            <option value="checkbox">Несколько вариантов</option>
                          </select>

                          <label className="flex items-center gap-2 px-4 py-2 glass rounded-lg cursor-pointer">
                            <input
                              type="checkbox"
                              checked={question.required}
                              onChange={(e) =>
                                updateQuestion(qIndex, 'required', e.target.checked)
                              }
                              className="accent-purple-500"
                            />
                            <span className="text-white text-sm">Обязательный</span>
                          </label>
                        </div>

                        {(question.type === 'radio' || question.type === 'checkbox') && (
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-400">
                              Варианты ответа:
                            </label>
                            {question.options.map((option, oIndex) => (
                              <div key={oIndex} className="flex gap-2">
                                <input
                                  type="text"
                                  value={option}
                                  onChange={(e) =>
                                    updateOption(qIndex, oIndex, e.target.value)
                                  }
                                  className="flex-1 px-4 py-2 glass rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                  placeholder={`Вариант ${oIndex + 1}`}
                                />
                                <button
                                  type="button"
                                  onClick={() => removeOption(qIndex, oIndex)}
                                  className="p-2 glass rounded-lg text-red-400 hover:bg-red-500/20 transition-all"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => addOption(qIndex)}
                              className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                            >
                              + Добавить вариант
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-semibold text-white hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Создание...' : 'Создать опрос'}
              </button>
              <Link
                href="/admin/dashboard"
                className="px-6 py-4 glass rounded-xl font-semibold text-white hover:bg-white/10 transition-all text-center"
              >
                Отмена
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
