'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';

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
  questions: Question[];
}

export default function SurveyPage() {
  const params = useParams();
  const router = useRouter();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    fetch(`/api/survey/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        setSurvey(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [params.id]);

  const currentQuestion = survey?.questions?.[currentQuestionIndex];

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const canProceed = () => {
    if (!currentQuestion) return false;
    if (currentQuestion.required) {
      return !!answers[currentQuestion.id];
    }
    return true;
  };

  const handleNext = () => {
    if (currentQuestionIndex < (survey?.questions?.length || 0) - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const response = await fetch(`/api/survey/${params.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });

      if (response.ok) {
        setShowSuccess(true);
      }
    } catch (error) {
      alert('Ошибка при отправке опроса');
    } finally {
      setSubmitting(false);
    }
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

  if (showSuccess) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-gradient-to-br from-green-900/20 via-blue-900/20 to-purple-900/20"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,0),rgba(0,0,0,1))]"></div>

        <div className="relative z-10 glass-strong rounded-3xl p-12 max-w-2xl w-full text-center animate-fade-in">
          <div className="mb-6">
            <CheckCircle className="w-20 h-20 text-green-400 mx-auto" />
          </div>
          <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
            Спасибо за участие!
          </h2>
          <p className="text-gray-300 text-lg mb-8">
            Ваши ответы успешно сохранены
          </p>

          {survey.articleUrl && (
            <div className="glass rounded-xl p-6 mb-6">
              <p className="text-gray-300 mb-4">
                Теперь у вас есть доступ к эксклюзивной статье:
              </p>
              <h3 className="text-xl font-semibold text-white mb-4">
                «Как любую нейросеть обучить под твой стиль речи»
              </h3>
              <a
                href={survey.articleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-semibold text-white hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105"
              >
                Перейти к статье
              </a>
            </div>
          )}

          <button
            onClick={() => router.push('/')}
            className="text-gray-400 hover:text-white transition-colors"
          >
            Вернуться на главную
          </button>
        </div>
      </div>
    );
  }

  const progress = ((currentQuestionIndex + 1) / survey.questions.length) * 100;

  return (
    <div className="min-h-screen relative overflow-hidden p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-pink-900/20"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,0),rgba(0,0,0,1))]"></div>

      <div className="relative z-10 max-w-3xl mx-auto pt-8">
        <div className="glass-strong rounded-3xl p-8 md:p-12 animate-fade-in">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {survey.title}
            </h1>
            {survey.description && (
              <p className="text-gray-400">{survey.description}</p>
            )}
          </div>

          <div className="mb-8">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Вопрос {currentQuestionIndex + 1} из {survey.questions.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 glass rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {currentQuestion && (
            <div className="mb-8" key={currentQuestion.id}>
              <h2 className="text-2xl font-semibold mb-6 text-white">
                {currentQuestion.text}
                {currentQuestion.required && <span className="text-pink-400 ml-1">*</span>}
              </h2>

              {currentQuestion.type === 'text' && (
                <input
                  type="text"
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                  className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Ваш ответ..."
                />
              )}

              {currentQuestion.type === 'textarea' && (
                <textarea
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  placeholder="Ваш ответ..."
                />
              )}

              {currentQuestion.type === 'radio' && currentQuestion.options && (
                <div className="space-y-3">
                  {JSON.parse(currentQuestion.options).map((option: string, index: number) => (
                    <label
                      key={index}
                      className={`flex items-center p-4 glass rounded-xl cursor-pointer transition-all hover:bg-white/10 ${
                        answers[currentQuestion.id] === option ? 'ring-2 ring-purple-500' : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name={currentQuestion.id}
                        value={option}
                        checked={answers[currentQuestion.id] === option}
                        onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                        className="mr-3 accent-purple-500"
                      />
                      <span className="text-white">{option}</span>
                    </label>
                  ))}
                </div>
              )}

              {currentQuestion.type === 'checkbox' && currentQuestion.options && (
                <div className="space-y-3">
                  {JSON.parse(currentQuestion.options).map((option: string, index: number) => {
                    const selectedOptions = answers[currentQuestion.id]
                      ? JSON.parse(answers[currentQuestion.id])
                      : [];
                    return (
                      <label
                        key={index}
                        className={`flex items-center p-4 glass rounded-xl cursor-pointer transition-all hover:bg-white/10 ${
                          selectedOptions.includes(option) ? 'ring-2 ring-purple-500' : ''
                        }`}
                      >
                        <input
                          type="checkbox"
                          value={option}
                          checked={selectedOptions.includes(option)}
                          onChange={(e) => {
                            const newSelected = e.target.checked
                              ? [...selectedOptions, option]
                              : selectedOptions.filter((o: string) => o !== option);
                            handleAnswer(currentQuestion.id, JSON.stringify(newSelected));
                          }}
                          className="mr-3 accent-purple-500"
                        />
                        <span className="text-white">{option}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between items-center">
            <button
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
              className="flex items-center gap-2 px-6 py-3 glass rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 transition-all"
            >
              <ArrowLeft size={20} />
              Назад
            </button>

            {currentQuestionIndex < survey.questions.length - 1 ? (
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-purple-500/50 transition-all"
              >
                Далее
                <ArrowRight size={20} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!canProceed() || submitting}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-green-500/50 transition-all"
              >
                {submitting ? 'Отправка...' : 'Завершить'}
                <CheckCircle size={20} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
