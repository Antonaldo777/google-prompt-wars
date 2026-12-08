import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Code2,
  Compass,
  FileText,
  FolderGit2,
  MessageSquare,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import type {
  PlacementDrive,
  PrepDay,
  ReadinessBreakdown,
  StudentProfile,
} from '../types';
import type { StudentTab } from './Navbar';

interface DashboardOverviewProps {
  profile: StudentProfile;
  readiness: ReadinessBreakdown;
  plan: PrepDay[];
  drives: PlacementDrive[];
  onNavigate: (tab: StudentTab) => void;
  onEditProfile: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  profile,
  readiness,
  plan,
  drives,
  onNavigate,
  onEditProfile,
}) => {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (readiness.overall / 100) * circumference;

  const tierColors: Record<ReadinessBreakdown['tier'], string> = {
    'Placement Ready': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'On Track': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'Needs Focus': 'bg-amber-50 text-amber-700 border-amber-200',
    'Critical Gap': 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const pillars = [
    {
      label: 'Coding & Core CS',
      score: readiness.coding,
      weight: '30%',
      icon: <Code2 className="w-4 h-4 text-indigo-600" />,
      bar: 'bg-indigo-600',
    },
    {
      label: 'Aptitude & Logic',
      score: readiness.aptitude,
      weight: '20%',
      icon: <BrainCircuit className="w-4 h-4 text-violet-600" />,
      bar: 'bg-violet-600',
    },
    {
      label: 'Project Evidence',
      score: readiness.projectEvidence,
      weight: '20%',
      icon: <FolderGit2 className="w-4 h-4 text-emerald-600" />,
      bar: 'bg-emerald-600',
    },
    {
      label: 'Resume Quality',
      score: readiness.resume,
      weight: '15%',
      icon: <FileText className="w-4 h-4 text-amber-600" />,
      bar: 'bg-amber-500',
    },
    {
      label: 'Communication',
      score: readiness.communication,
      weight: '15%',
      icon: <MessageSquare className="w-4 h-4 text-sky-600" />,
      bar: 'bg-sky-500',
    },
  ];

  const completedTasks = plan.reduce(
    (acc, d) => acc + d.tasks.filter((t) => t.completed).length,
    0
  );
  const totalTasks = plan.reduce((acc, d) => acc + d.tasks.length, 0);
  const nextDay =
    plan.find((d) => d.tasks.some((t) => !t.completed)) || plan[0];

  const upcomingDrives = [...drives]
    .filter((d) => d.status !== 'Rejected')
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Top Hero Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Readiness Score Card */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 132 132">
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="10"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke={
                  readiness.overall >= 80
                    ? '#10b981'
                    : readiness.overall >= 65
                    ? '#4f46e5'
                    : '#f59e0b'
                }
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-900">
                {readiness.overall}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                / 100 Ready
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-3 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  tierColors[readiness.tier]
                }`}
              >
                {readiness.tier}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {profile.branch} • {profile.year} • CGPA {profile.cgpa}
              </span>
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {profile.name}’s Placement Readiness
              </h1>
              <p className="text-sm text-slate-600 mt-0.5">
                Target: <span className="font-semibold text-slate-800">{profile.targetRole}</span>{' '}
                at{' '}
                <span className="font-semibold text-slate-800">
                  {profile.targetCompanies.slice(0, 3).join(', ') || 'Top Companies'}
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-2.5 text-left">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700">
                <span className="font-semibold text-indigo-900">Next Highest-Impact Action: </span>
                {readiness.topAction}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <button
                onClick={() => onNavigate('quiz')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Take Diagnostic Quiz
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onEditProfile}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                Update Resume & Skills
              </button>
            </div>
          </div>
        </div>

        {/* 30-Day Plan Snapshot */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                <Compass className="w-4 h-4" />
                30-Day AI Plan
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {completedTasks}/{totalTasks} tasks
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-2">
              Day {nextDay?.day || 1} Focus
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{nextDay?.theme}</p>

            <div className="mt-4 space-y-2">
              {nextDay?.tasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      t.completed ? 'text-emerald-500' : 'text-slate-300'
                    }`}
                  />
                  <span
                    className={`text-xs leading-snug ${
                      t.completed ? 'line-through text-slate-400' : 'text-slate-700 font-medium'
                    }`}
                  >
                    {t.title}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigate('plan')}
            className="mt-4 w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Open Full 30-Day Plan
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 5-Pillar Readiness Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              5-Pillar Readiness Breakdown
            </h2>
            <p className="text-xs text-slate-500">
              Weighted across coding, aptitude, project evidence, resume quality, and communication
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {pillars.map((p) => (
            <div
              key={p.label}
              className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="p-1.5 rounded-lg bg-white border border-slate-200">
                  {p.icon}
                </div>
                <span className="text-[11px] font-semibold text-slate-400">
                  Weight {p.weight}
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700">{p.label}</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                  {p.score}%
                </p>
              </div>
              <div
                className="w-full h-2 rounded-full bg-slate-200 overflow-hidden"
                role="progressbar"
                aria-label={`${p.label} readiness`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={p.score}
              >
                <div
                  className={`h-full rounded-full ${p.bar} transition-all duration-500`}
                  style={{ width: `${p.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Grid: Skill-Gap Engine + Upcoming Placement Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skill-Gap Engine */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Skill-Gap Engine ({profile.targetRole})
                </h2>
                <p className="text-xs text-slate-500">
                  {readiness.matchedCount} of {readiness.requiredCount} role benchmarks met
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100">
              <p className="text-xs font-bold text-emerald-800 mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Matched Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {readiness.skillGaps
                  .filter((g) => g.status === 'matched')
                  .map((g) => (
                    <span
                      key={g.skill}
                      className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-xs font-medium text-emerald-800"
                    >
                      {g.skill}
                    </span>
                  ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-100">
              <p className="text-xs font-bold text-rose-800 mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Missing Gaps to Close
              </p>
              <div className="flex flex-wrap gap-1.5">
                {readiness.skillGaps.filter((g) => g.status === 'missing').length === 0 ? (
                  <span className="text-xs text-emerald-700 font-medium">
                    All core benchmarks met!
                  </span>
                ) : (
                  readiness.skillGaps
                    .filter((g) => g.status === 'missing')
                    .map((g) => (
                      <span
                        key={g.skill}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                          g.importance === 'Critical'
                            ? 'bg-rose-100/80 border-rose-200 text-rose-900'
                            : 'bg-white border-amber-200 text-amber-800'
                        }`}
                      >
                        <XCircle className="w-3 h-3" />
                        {g.skill}
                        {g.importance === 'Critical' && (
                          <span className="text-[10px] font-bold uppercase ml-0.5">
                            • Core
                          </span>
                        )}
                      </span>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Placement Deadlines */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-indigo-600" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Upcoming Placement Deadlines
                  </h2>
                  <p className="text-xs text-slate-500">
                    Auto-checked against your CGPA ({profile.cgpa}) & skills
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigate('deadlines')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                View All →
              </button>
            </div>

            <div className="space-y-2.5">
              {upcomingDrives.map((drive) => {
                const eligible = profile.cgpa >= drive.minCgpa;
                return (
                  <div
                    key={drive.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-sm text-indigo-700">
                        {drive.company.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-slate-900">
                            {drive.company}
                          </p>
                          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            {drive.packageLpa}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Briefcase className="w-3 h-3" />
                          {drive.role} • Due {drive.deadline}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        eligible
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {drive.status === 'Upcoming'
                        ? eligible
                          ? 'Eligible'
                          : `Min ${drive.minCgpa}`
                        : drive.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
