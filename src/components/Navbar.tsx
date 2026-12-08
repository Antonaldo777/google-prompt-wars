import React from 'react';
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserCog,
} from 'lucide-react';

export type StudentTab = 'overview' | 'plan' | 'quiz' | 'deadlines';
export type PortalMode = 'student' | 'admin';

interface NavbarProps {
  portalMode: PortalMode;
  setPortalMode: (mode: PortalMode) => void;
  activeTab: StudentTab;
  setActiveTab: (tab: StudentTab) => void;
  studentName: string;
  readinessScore: number;
  onOpenOnboarding: () => void;
  canAccessAdmin: boolean;
  isLiveFirebase: boolean;
  onSignOut: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  portalMode,
  setPortalMode,
  activeTab,
  setActiveTab,
  studentName,
  readinessScore,
  onOpenOnboarding,
  canAccessAdmin,
  isLiveFirebase,
  onSignOut,
}) => {
  const navItems: { id: StudentTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Readiness', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'plan', label: '30-Day Plan', icon: <Compass className="w-4 h-4" /> },
    { id: 'quiz', label: 'Quizzes & Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'deadlines', label: 'Deadlines', icon: <CalendarClock className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-lg tracking-tight">
                CampusEdge
              </span>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                {isLiveFirebase ? 'Firebase Live' : 'Demo Mode'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden md:block">
              AI Placement Readiness & Career Prep
            </p>
          </div>
        </div>

        {/* Center Navigation (Student Portal) */}
        {portalMode === 'student' ? (
          <nav aria-label="Student sections" className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/70">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Placement-Cell Admin Console
          </div>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {portalMode === 'student' && (
            <>
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>{readinessScore}% Ready</span>
              </div>
              <button
                onClick={onOpenOnboarding}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                title="Edit Profile & Resume"
              >
                <UserCog className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">{studentName.split(' ')[0]}</span>
                <span className="sm:hidden">Profile</span>
              </button>
            </>
          )}

          {/* Portal Switcher (only shown if admin or demo) */}
          {canAccessAdmin && (
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                onClick={() => setPortalMode('student')}
                aria-pressed={portalMode === 'student'}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  portalMode === 'student'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Student
              </button>
              <button
                onClick={() => setPortalMode('admin')}
                aria-pressed={portalMode === 'admin'}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  portalMode === 'admin'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Placement Cell
              </button>
            </div>
          )}

          <button
            onClick={onSignOut}
            aria-label="Sign out"
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Student Nav */}
      {portalMode === 'student' && (
        <div className="md:hidden flex items-center justify-around border-t border-slate-200 bg-white px-2 py-1.5">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium ${
                  active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
                }`}
              >
                {item.icon}
                <span>{item.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
