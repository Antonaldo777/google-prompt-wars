import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { QUIZ_BANK } from '../data/seedData';
import type { QuizAttempt, QuizQuestion, QuizTrack } from '../types';

interface QuizModuleProps {
  attempts: QuizAttempt[];
  onCompleteQuiz: (attempt: QuizAttempt) => void;
}

export const QuizModule: React.FC<QuizModuleProps> = ({
  attempts,
  onCompleteQuiz,
}) => {
  const [subTab, setSubTab] = useState<'quiz' | 'analytics'>('quiz');
  const [selectedTrack, setSelectedTrack] = useState<QuizTrack>('Mixed Diagnostic');
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizState, setQuizState] = useState<'idle' | 'running' | 'submitted'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(480); // 8 mins
  const [startTimeSec, setStartTimeSec] = useState(480);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    if (quizState !== 'running') return;
    const timer = setInterval(() => {
      setSecondsLeft((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [quizState]);

  const startQuiz = (track: QuizTrack) => {
    let pool = QUIZ_BANK;
    if (track === 'Coding & DSA') {
      pool = QUIZ_BANK.filter((q) => q.track === 'Coding & DSA');
    } else if (track === 'Aptitude & Logic') {
      pool = QUIZ_BANK.filter((q) => q.track === 'Aptitude & Logic');
    } else {
      // Mixed: 4 coding + 4 aptitude
      const coding = QUIZ_BANK.filter((q) => q.track === 'Coding & DSA').slice(0, 4);
      const apt = QUIZ_BANK.filter((q) => q.track === 'Aptitude & Logic').slice(0, 4);
      pool = [...coding, ...apt];
    }

    const duration = pool.length * 60;
    setSelectedTrack(track);
    setActiveQuestions(pool);
    setAnswers({});
    setSecondsLeft(duration);
    setStartTimeSec(duration);
    setQuizState('running');
    setLastAttempt(null);
  };

  const handleSubmitQuiz = useCallback(() => {
    let correctCount = 0;
    const topicBreakdown: Record<string, { correct: number; total: number }> = {};

    for (const q of activeQuestions) {
      if (!topicBreakdown[q.topic]) {
        topicBreakdown[q.topic] = { correct: 0, total: 0 };
      }
      topicBreakdown[q.topic].total += 1;
      if (answers[q.id] === q.correctIndex) {
        correctCount += 1;
        topicBreakdown[q.topic].correct += 1;
      }
    }

    const total = activeQuestions.length;
    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const attempt: QuizAttempt = {
      id: `att-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      track: selectedTrack,
      score: correctCount,
      total,
      percentage,
      timeSpentSec: Math.max(10, startTimeSec - secondsLeft),
      topicBreakdown,
    };

    setLastAttempt(attempt);
    setQuizState('submitted');
    onCompleteQuiz(attempt);
  }, [activeQuestions, answers, onCompleteQuiz, selectedTrack, secondsLeft, startTimeSec]);

  useEffect(() => {
    if (quizState === 'running' && secondsLeft === 0) {
      handleSubmitQuiz();
    }
  }, [handleSubmitQuiz, quizState, secondsLeft]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Aggregate topic analytics across all attempts
  const topicTotals: Record<string, { correct: number; total: number }> = {};
  for (const att of attempts) {
    for (const [topic, stats] of Object.entries(att.topicBreakdown)) {
      if (!topicTotals[topic]) topicTotals[topic] = { correct: 0, total: 0 };
      topicTotals[topic].correct += stats.correct;
      topicTotals[topic].total += stats.total;
    }
  }
  const topicList = Object.entries(topicTotals)
    .map(([topic, s]) => ({
      topic,
      correct: s.correct,
      total: s.total,
      pct: Math.round((s.correct / Math.max(1, s.total)) * 100),
    }))
    .sort((a, b) => a.pct - b.pct);

  const avgScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((a, b) => a + b.percentage, 0) / attempts.length)
      : 0;

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Aptitude & Coding Assessment Center
          </h1>
          <p className="text-xs text-slate-500">
            Timed mock quizzes feed directly into your Readiness Score and 30-day plan
          </p>
        </div>
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
          <button
            onClick={() => setSubTab('quiz')}
            role="tab"
            aria-selected={subTab === 'quiz'}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              subTab === 'quiz'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Timed Quiz
          </button>
          <button
            onClick={() => setSubTab('analytics')}
            role="tab"
            aria-selected={subTab === 'analytics'}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              subTab === 'analytics'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Performance Analytics ({attempts.length})
          </button>
        </div>
      </div>

      {subTab === 'quiz' && quizState === 'idle' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(
            [
              {
                track: 'Mixed Diagnostic' as QuizTrack,
                desc: '4 Coding/Core CS + 4 Quantitative & Logical Aptitude questions.',
                time: '8 mins • 8 questions',
                badge: 'Recommended',
              },
              {
                track: 'Coding & DSA' as QuizTrack,
                desc: 'Time complexity, Hashing, Graphs, DP, DBMS, OS & System Design.',
                time: '8 mins • 8 questions',
                badge: 'Technical OA',
              },
              {
                track: 'Aptitude & Logic' as QuizTrack,
                desc: 'Time & Work, Probability, Permutations, Percentages & Series.',
                time: '8 mins • 8 questions',
                badge: 'Aptitude Round',
              },
            ] as const
          ).map((item) => (
            <div
              key={item.track}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between hover:border-indigo-300 transition-all"
            >
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {item.badge}
                </span>
                <h2 className="text-base font-bold text-slate-900 mt-3">
                  {item.track}
                </h2>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {item.time}
                </span>
                <button
                  onClick={() => startQuiz(item.track)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Start
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'quiz' && quizState === 'running' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">{selectedTrack}</h2>
              <p className="text-xs text-slate-500">
                Answered {Object.keys(answers).length} of {activeQuestions.length}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div
                role="timer"
                aria-live="polite"
                aria-label={`Time remaining: ${formatTime(secondsLeft)}`}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold border ${
                  secondsLeft < 60
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-slate-50 text-slate-800 border-slate-200'
                }`}
              >
                <Clock className="w-4 h-4" />
                {formatTime(secondsLeft)}
              </div>
              <button
                onClick={handleSubmitQuiz}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Submit Quiz
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {activeQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-700">
                    Q{idx + 1} • {q.topic}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-600">
                    {q.difficulty}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setAnswers({ ...answers, [q.id]: optIdx })}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          selected
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <span className="font-bold mr-1.5">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'quiz' && quizState === 'submitted' && lastAttempt && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                <Award className="w-7 h-7 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Score: {lastAttempt.score}/{lastAttempt.total} ({lastAttempt.percentage}%)
                </h2>
                <p className="text-xs text-slate-600">
                  {lastAttempt.track} • Completed in {formatTime(lastAttempt.timeSpentSec)} • Readiness Score updated!
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSubTab('analytics')}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                View Analytics
              </button>
              <button
                onClick={() => setQuizState('idle')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Take Another
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {activeQuestions.map((q, idx) => {
              const userAns = answers[q.id];
              const isCorrect = userAns === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-2xl border bg-white ${
                    isCorrect ? 'border-emerald-200' : 'border-rose-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">
                      Q{idx + 1}. {q.question}
                    </p>
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-2">
                    Your answer:{' '}
                    <span className="font-semibold">
                      {userAns !== undefined ? q.options[userAns] : 'Unanswered'}
                    </span>{' '}
                    • Correct:{' '}
                    <span className="font-semibold text-emerald-700">
                      {q.options[q.correctIndex]}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5 bg-slate-50 p-2.5 rounded-lg">
                    {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Summary Stats */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">Score History</h2>
            </div>
            <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100">
              <p className="text-xs text-indigo-800 font-medium">Average Quiz Accuracy</p>
              <p className="text-3xl font-extrabold text-indigo-900 mt-0.5">{avgScore}%</p>
              <p className="text-[11px] text-indigo-700 mt-1">
                Across {attempts.length} completed assessment(s)
              </p>
            </div>
            <div className="space-y-2.5">
              {attempts
                .slice()
                .reverse()
                .map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{att.track}</p>
                      <p className="text-[11px] text-slate-500">
                        {att.date} • {formatTime(att.timeSpentSec)}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        att.percentage >= 75
                          ? 'bg-emerald-100 text-emerald-800'
                          : att.percentage >= 55
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {att.percentage}% ({att.score}/{att.total})
                    </span>
                  </div>
                ))}
            </div>
          </div>

          {/* Topic Breakdown */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Topic-Level Accuracy & Weak Areas
                </h2>
                <p className="text-xs text-slate-500">
                  Sorted from lowest accuracy to highest so you know what to revise first
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {topicList.map((item) => (
                <div key={item.topic} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{item.topic}</span>
                    <span className="text-slate-600 font-medium">
                      {item.correct}/{item.total} ({item.pct}%)
                    </span>
                  </div>
                  <div
                    className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden"
                    role="progressbar"
                    aria-label={`${item.topic} accuracy`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={item.pct}
                  >
                    <div
                      className={`h-full rounded-full ${
                        item.pct >= 75
                          ? 'bg-emerald-500'
                          : item.pct >= 50
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.max(6, item.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
