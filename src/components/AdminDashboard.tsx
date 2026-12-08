import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  Search,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { COHORT_SEED_STUDENTS } from '../data/seedData';
import type { CohortStudent, ReadinessBreakdown, StudentProfile } from '../types';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility';

interface AdminDashboardProps {
  activeStudent: StudentProfile;
  activeReadiness: ReadinessBreakdown;
  activeApplicationsCount: number;
  liveCohortStudents?: CohortStudent[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  activeStudent,
  activeReadiness,
  activeApplicationsCount,
  liveCohortStudents,
}) => {
  const studentDialogRef = useRef<HTMLDivElement>(null);
  const [branchFilter, setBranchFilter] = useState<string>('All');
  const [tierFilter, setTierFilter] = useState<'All' | 'Ready' | 'Needs Focus' | 'Critical'>('All');
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<CohortStudent | null>(null);
  useDialogAccessibility(studentDialogRef, Boolean(selectedStudent), () => setSelectedStudent(null));

  // Merge the active student live into the cohort so placement-cell reflects real-time changes
  const activeCohortEntry: CohortStudent = {
    id: activeStudent.id,
    name: `${activeStudent.name} (You)`,
    branch: activeStudent.branch,
    year: activeStudent.year.includes('4th') ? '4th Year' : activeStudent.year,
    cgpa: activeStudent.cgpa,
    targetRole: activeStudent.targetRole,
    readiness: activeReadiness.overall,
    coding: activeReadiness.coding,
    aptitude: activeReadiness.aptitude,
    communication: activeReadiness.communication,
    resume: activeReadiness.resume,
    projectEvidence: activeReadiness.projectEvidence,
    missingSkills: activeReadiness.skillGaps
      .filter((g) => g.status === 'missing')
      .map((g) => g.skill),
    applicationsCount: activeApplicationsCount,
  };

  const allStudents: CohortStudent[] =
    liveCohortStudents && liveCohortStudents.length > 0
      ? liveCohortStudents
      : [activeCohortEntry, ...COHORT_SEED_STUDENTS];

  const avgReadiness = Math.round(
    allStudents.reduce((acc, s) => acc + s.readiness, 0) / allStudents.length
  );
  const readyCount = allStudents.filter((s) => s.readiness >= 75).length;
  const criticalCount = allStudents.filter((s) => s.readiness < 55).length;

  // Branch breakdown
  const branches = ['CSE', 'IT', 'ECE', 'MECH'];
  const branchStats = branches.map((b) => {
    const list = allStudents.filter((s) => s.branch === b);
    const avg =
      list.length > 0
        ? Math.round(list.reduce((acc, s) => acc + s.readiness, 0) / list.length)
        : 0;
    return { branch: b, count: list.length, avg };
  });

  // Top missing skills across cohort
  const gapCounts: Record<string, number> = {};
  for (const stu of allStudents) {
    for (const sk of stu.missingSkills) {
      gapCounts[sk] = (gapCounts[sk] || 0) + 1;
    }
  }
  const topGaps = Object.entries(gapCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const filteredStudents = allStudents.filter((s) => {
    const matchBranch = branchFilter === 'All' || s.branch === branchFilter;
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.targetRole.toLowerCase().includes(search.toLowerCase());
    const matchTier =
      tierFilter === 'All' ||
      (tierFilter === 'Ready' && s.readiness >= 75) ||
      (tierFilter === 'Needs Focus' && s.readiness >= 55 && s.readiness < 75) ||
      (tierFilter === 'Critical' && s.readiness < 55);
    return matchBranch && matchSearch && matchTier;
  });

  const exportCsv = () => {
    const headers = [
      'Name',
      'Branch',
      'CGPA',
      'Target Role',
      'Readiness %',
      'Coding %',
      'Aptitude %',
      'Missing Skills',
    ];
    const rows = filteredStudents.map((s) => [
      `"${s.name}"`,
      s.branch,
      s.cgpa,
      `"${s.targetRole}"`,
      s.readiness,
      s.coding,
      s.aptitude,
      `"${s.missingSkills.join('; ')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campusedge-cohort-readiness.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Admin KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Tracked Students</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">
            {allStudents.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Across CSE, IT, ECE & MECH
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Batch Avg Readiness</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-3xl font-extrabold text-indigo-700 mt-2">
            {avgReadiness}%
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Weighted 5-pillar cohort score
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Placement Ready (≥75%)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-600 mt-2">
            {readyCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {Math.round((readyCount / allStudents.length) * 100)}% of tracked cohort
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Critical Gap (&lt;55%)</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-3xl font-extrabold text-rose-600 mt-2">
            {criticalCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Recommended for remedial bootcamps
          </p>
        </div>
      </div>

      {/* Analytics Row: Branch Readiness + Top Cohort Skill Gaps */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Branch-Wise Readiness
              </h2>
              <p className="text-xs text-slate-500">
                Average readiness score by department
              </p>
            </div>
          </div>
          <div className="space-y-4">
            {branchStats.map((b) => (
              <div key={b.branch} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">
                    {b.branch} <span className="font-normal text-slate-500">({b.count} students)</span>
                  </span>
                  <span className="font-bold text-slate-900">{b.avg}%</span>
                </div>
                <div
                  className="w-full h-3 rounded-full bg-slate-100 overflow-hidden"
                  role="progressbar"
                  aria-label={`${b.branch} average readiness`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={b.avg}
                >
                  <div
                    className={`h-full rounded-full ${
                      b.avg >= 75
                        ? 'bg-emerald-500'
                        : b.avg >= 60
                        ? 'bg-indigo-600'
                        : 'bg-amber-500'
                    }`}
                    style={{ width: `${b.avg}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Top Cohort Skill Gaps
              </h2>
              <p className="text-xs text-slate-500">
                Most common missing skills across students — plan workshops here
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {topGaps.map(([skill, count]) => {
              const pct = Math.round((count / allStudents.length) * 100);
              return (
                <div key={skill} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{skill}</span>
                    <span className="text-rose-700 font-semibold">
                      {count} students ({pct}%)
                    </span>
                  </div>
                  <div
                    className="w-full h-2.5 rounded-full bg-rose-50 overflow-hidden"
                    role="progressbar"
                    aria-label={`${skill} missing skill percentage`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                  >
                    <div
                      className="h-full rounded-full bg-rose-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Student Readiness Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Student Readiness & Skill-Gap Directory
            </h2>
            <p className="text-xs text-slate-500">
              Click any student row to inspect their 5-pillar breakdown
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                aria-label="Search student or role"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student or role..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <select
              aria-label="Filter by branch"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              <option value="All">All Branches</option>
              {branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by readiness tier"
              value={tierFilter}
              onChange={(e) =>
                setTierFilter(e.target.value as 'All' | 'Ready' | 'Needs Focus' | 'Critical')
              }
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              <option value="All">All Tiers</option>
              <option value="Ready">Ready (≥75%)</option>
              <option value="Needs Focus">Needs Focus (55–74%)</option>
              <option value="Critical">Critical (&lt;55%)</option>
            </select>
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5">Student</th>
                <th className="py-3 px-4">Branch / CGPA</th>
                <th className="py-3 px-4">Target Role</th>
                <th className="py-3 px-4">Readiness</th>
                <th className="py-3 px-4">Top Missing Skills</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredStudents.map((stu) => (
                <tr
                  key={stu.id}
                  onClick={() => setSelectedStudent(stu)}
                  className="hover:bg-indigo-50/30 transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-5 font-bold text-slate-900">
                    <button
                      type="button"
                      onClick={() => setSelectedStudent(stu)}
                      className="font-bold text-slate-900 text-left cursor-pointer"
                      aria-label={`Inspect ${stu.name}, ${stu.readiness}% ready`}
                    >
                      {stu.name}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {stu.branch} • <span className="font-semibold">{stu.cgpa}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-medium">
                    {stu.targetRole}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-lg font-bold ${
                        stu.readiness >= 75
                          ? 'bg-emerald-100 text-emerald-800'
                          : stu.readiness >= 55
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {stu.readiness}%
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1">
                      {stu.missingSkills.slice(0, 3).map((sk) => (
                        <span
                          key={sk}
                          className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-semibold"
                        >
                          {sk}
                        </span>
                      ))}
                      {stu.missingSkills.length > 3 && (
                        <span className="text-[10px] text-slate-500 font-semibold">
                          +{stu.missingSkills.length - 3} more
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div ref={studentDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="student-detail-title" className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 id="student-detail-title" className="text-lg font-bold text-slate-900">
                  {selectedStudent.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedStudent.branch} • CGPA {selectedStudent.cgpa} •{' '}
                  {selectedStudent.targetRole}
                </p>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                aria-label="Close student details"
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {[
                { label: 'Coding & Core CS', val: selectedStudent.coding },
                { label: 'Aptitude & Logic', val: selectedStudent.aptitude },
                { label: 'Project Evidence', val: selectedStudent.projectEvidence },
                { label: 'Resume Quality', val: selectedStudent.resume },
                { label: 'Communication', val: selectedStudent.communication },
              ].map((m) => (
                <div key={m.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">{m.label}</span>
                    <span className="font-bold text-slate-900">{m.val}%</span>
                  </div>
                  <div
                    className="w-full h-2 rounded-full bg-slate-100 overflow-hidden"
                    role="progressbar"
                    aria-label={`${m.label} score`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={m.val}
                  >
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${m.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100">
              <p className="text-xs font-bold text-rose-900 mb-1.5">
                Skill Gaps to Address
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedStudent.missingSkills.length > 0 ? (
                  selectedStudent.missingSkills.map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded-md bg-white border border-rose-200 text-[11px] font-semibold text-rose-800"
                    >
                      {sk}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-emerald-700 font-semibold">
                    No critical skill gaps!
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
