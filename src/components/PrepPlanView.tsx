import React, { useState } from 'react';
import {
  BrainCircuit,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  FileText,
  FolderGit2,
  MessageSquare,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { PrepCategory, PrepDay, ReadinessBreakdown, StudentProfile } from '../types';

interface PrepPlanViewProps {
  profile: StudentProfile;
  readiness: ReadinessBreakdown;
  plan: PrepDay[];
  onToggleTask: (dayNum: number, taskId: string) => void;
  onRegeneratePlan: () => void;
  isRegenerating?: boolean;
}

const CATEGORY_META: Record<
  PrepCategory,
  { label: string; badge: string; icon: React.ReactNode }
> = {
  coding: {
    label: 'Coding',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: <Code2 className="w-3.5 h-3.5" />,
  },
  aptitude: {
    label: 'Aptitude',
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    icon: <BrainCircuit className="w-3.5 h-3.5" />,
  },
  communication: {
    label: 'Communication',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: <MessageSquare className="w-3.5 h-3.5" />,
  },
  project: {
    label: 'Project',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: <FolderGit2 className="w-3.5 h-3.5" />,
  },
  resume: {
    label: 'Resume',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: <FileText className="w-3.5 h-3.5" />,
  },
};

export const PrepPlanView: React.FC<PrepPlanViewProps> = ({
  profile,
  readiness,
  plan,
  onToggleTask,
  onRegeneratePlan,
  isRegenerating = false,
}) => {
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [categoryFilter, setCategoryFilter] = useState<PrepCategory | 'all'>('all');

  const totalTasks = plan.reduce((acc, d) => acc + d.tasks.length, 0);
  const completedTasks = plan.reduce(
    (acc, d) => acc + d.tasks.filter((t) => t.completed).length,
    0
  );
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const weekDays = plan.filter((d) => d.week === selectedWeek);
  const missingCritical = readiness.skillGaps
    .filter((g) => g.importance === 'Critical' && g.status === 'missing')
    .map((g) => g.skill);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                AI-Generated Roadmap
              </span>
              <span className="text-xs text-slate-500 font-medium">
                Tailored for {profile.targetRole}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-2">
              Your 30-Day Placement Preparation Plan
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              {missingCritical.length > 0
                ? `Prioritizing your missing core skills (${missingCritical.join(', ')}) alongside daily aptitude & company drills.`
                : `All core skills matched! Focusing on ${
                    profile.targetCompanies[0] || 'top-tier'
                  } mock rounds, speed, and project depth.`}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <p className="text-xs text-slate-500 font-medium">Overall Progress</p>
              <p className="text-lg font-extrabold text-slate-900">
                {completedTasks}/{totalTasks} Tasks ({progressPct}%)
              </p>
            </div>
            <button
              onClick={onRegeneratePlan}
              disabled={isRegenerating}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
              title="Re-adapt plan to latest quiz & skill-gap results"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
              {isRegenerating ? 'Generating...' : 'Re-Adapt Plan'}
            </button>
          </div>
        </div>

        <div
          className="w-full h-2.5 rounded-full bg-slate-100 mt-4 overflow-hidden"
          role="progressbar"
          aria-label="Overall preparation task progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Week & Category Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 overflow-x-auto">
          {[1, 2, 3, 4].map((w) => {
            const wDays = plan.filter((d) => d.week === w);
            const wDone = wDays.reduce(
              (acc, d) => acc + d.tasks.filter((t) => t.completed).length,
              0
            );
            const wTotal = wDays.reduce((acc, d) => acc + d.tasks.length, 0);
            const active = selectedWeek === w;
            return (
              <button
                key={w}
                onClick={() => setSelectedWeek(w)}
                aria-pressed={active}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Week {w} ({wDone}/{wTotal})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'coding', 'aptitude', 'communication', 'project', 'resume'] as const).map(
            (cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                aria-pressed={categoryFilter === cat}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat === 'all' ? 'All Tasks' : CATEGORY_META[cat].label}
              </button>
            )
          )}
        </div>
      </div>

      {/* Week Theme */}
      {weekDays[0] && (
        <div className="px-4 py-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs font-semibold text-indigo-900">
          {weekDays[0].theme}
        </div>
      )}

      {/* Day Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {weekDays.map((dayObj) => {
          const visibleTasks =
            categoryFilter === 'all'
              ? dayObj.tasks
              : dayObj.tasks.filter((t) => t.category === categoryFilter);
          const dayDone = dayObj.tasks.filter((t) => t.completed).length;
          const allDayDone = dayDone === dayObj.tasks.length;

          return (
            <div
              key={dayObj.day}
              className={`bg-white rounded-2xl border p-5 shadow-xs transition-all ${
                allDayDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                      allDayDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-white'
                    }`}
                  >
                    D{dayObj.day}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">
                    Day {dayObj.day}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {dayDone}/{dayObj.tasks.length} done
                </span>
              </div>

              <div className="space-y-2.5">
                {visibleTasks.map((task) => {
                  const meta = CATEGORY_META[task.category];
                  return (
                    <button
                      key={task.id}
                      onClick={() => onToggleTask(dayObj.day, task.id)}
                      aria-pressed={task.completed}
                      aria-label={`${task.completed ? 'Mark incomplete' : 'Mark complete'}: ${task.title}`}
                      className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                        task.completed
                          ? 'bg-slate-50 border-slate-200/70 opacity-75'
                          : 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/20'
                      }`}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-xs font-semibold leading-snug ${
                            task.completed
                              ? 'line-through text-slate-400'
                              : 'text-slate-800'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-semibold ${meta.badge}`}
                          >
                            {meta.icon}
                            {meta.label}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                            <Clock className="w-3 h-3" />
                            {task.durationMin} min
                          </span>
                          <span className="text-[10px] text-slate-400 truncate">
                            • {task.resourceHint}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
