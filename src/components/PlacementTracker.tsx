import React, { useRef, useState } from 'react';
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type { DriveStatus, PlacementDrive, StudentProfile } from '../types';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility';

interface PlacementTrackerProps {
  profile: StudentProfile;
  drives: PlacementDrive[];
  onUpdateStatus: (id: string, status: DriveStatus) => void;
  onAddDrive: (drive: PlacementDrive) => void;
}

const STATUS_OPTIONS: DriveStatus[] = [
  'Upcoming',
  'Applied',
  'Shortlisted',
  'Interviewing',
  'Rejected',
];

export const PlacementTracker: React.FC<PlacementTrackerProps> = ({
  profile,
  drives,
  onUpdateStatus,
  onAddDrive,
}) => {
  const addDriveDialogRef = useRef<HTMLFormElement>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DriveStatus | 'All'>('All');
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Add drive form
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('Software Engineer (SDE)');
  const [pkg, setPkg] = useState('12 LPA');
  const [deadline, setDeadline] = useState('2026-12-18');
  const [minCgpa, setMinCgpa] = useState('7.0');
  const [location, setLocation] = useState('Bengaluru');
  useDialogAccessibility(addDriveDialogRef, showAddModal, showAddModal ? () => setShowAddModal(false) : undefined);

  const studentSkills = new Set(profile.skills.map((s) => s.toLowerCase()));

  const getDaysLeft = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${dateStr}T00:00:00`);
    return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const filteredDrives = drives
    .filter((d) => {
      const matchesSearch =
        d.company.toLowerCase().includes(search.toLowerCase()) ||
        d.role.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
      const eligible = profile.cgpa >= d.minCgpa;
      return matchesSearch && matchesStatus && (!onlyEligible || eligible);
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const handleCreateDrive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;
    onAddDrive({
      id: `drv-${Date.now()}`,
      company: company.trim(),
      role: role.trim(),
      packageLpa: pkg.trim() || 'TBD',
      deadline,
      driveDate: deadline,
      minCgpa: parseFloat(minCgpa) || 6.5,
      requiredSkills: ['Data Structures & Algorithms', 'SQL'],
      location: location.trim() || 'Remote / Pan India',
      status: 'Upcoming',
      notes: 'Custom tracked placement opportunity.',
    });
    setCompany('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Placement Deadline & Eligibility Tracker
            </h1>
            <p className="text-xs text-slate-500">
              Track campus drives, CGPA eligibility ({profile.cgpa} CGPA), skill match, and application stages
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add Drive
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              aria-label="Search company or role"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company or role..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyEligible}
                onChange={(e) => setOnlyEligible(e.target.checked)}
                className="rounded text-indigo-600"
              />
              Eligible Only
            </label>
            {(['All', ...STATUS_OPTIONS] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                aria-pressed={statusFilter === st}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Drive Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDrives.map((drive) => {
          const daysLeft = getDaysLeft(drive.deadline);
          const eligible = profile.cgpa >= drive.minCgpa;
          const matchedSkills = drive.requiredSkills.filter((s) =>
            studentSkills.has(s.toLowerCase())
          ).length;
          const skillPct = Math.round(
            (matchedSkills / Math.max(1, drive.requiredSkills.length)) * 100
          );

          return (
            <div
              key={drive.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-extrabold text-sm text-indigo-700">
                      {drive.company.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-slate-900">
                          {drive.company}
                        </h2>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                          {drive.packageLpa}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        {drive.role}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                      daysLeft <= 3
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : daysLeft <= 7
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {daysLeft > 0 ? `${daysLeft}d left` : 'Due today'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="w-3.5 h-3.5" />
                    Deadline: <strong className="text-slate-700">{drive.deadline}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {drive.location}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      eligible ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {eligible
                      ? `Eligible (Min ${drive.minCgpa})`
                      : `Requires ${drive.minCgpa} CGPA`}
                  </span>
                </div>

                {drive.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    {drive.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 mr-1">
                    Skill Match ({skillPct}%):
                  </span>
                  {drive.requiredSkills.map((sk) => {
                    const has = studentSkills.has(sk.toLowerCase());
                    return (
                      <span
                        key={sk}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                          has
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-50 text-slate-500 border-slate-200'
                        }`}
                      >
                        {has ? '✓ ' : ''}
                        {sk}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-500">
                  Application Status
                </span>
                <select
                  aria-label={`Application status for ${drive.company}`}
                  value={drive.status}
                  onChange={(e) =>
                    onUpdateStatus(drive.id, e.target.value as DriveStatus)
                  }
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Drive Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4" role="presentation">
          <form
            ref={addDriveDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-drive-title"
            onSubmit={handleCreateDrive}
            className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 id="add-drive-title" className="text-base font-bold text-slate-900">
                Add Placement Drive
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close add drive dialog"
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  required
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., Atlassian"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Role
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Package
                  </label>
                  <input
                    type="text"
                    value={pkg}
                    onChange={(e) => setPkg(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Min CGPA
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={minCgpa}
                    onChange={(e) => setMinCgpa(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
              >
                Save Drive
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
