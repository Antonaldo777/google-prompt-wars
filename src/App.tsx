import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import type { UserRole } from './components/AuthGate';
import { Navbar, type PortalMode, type StudentTab } from './components/Navbar';
import {
  DEMO_STUDENT_PROFILE,
  INITIAL_DRIVES,
  INITIAL_QUIZ_ATTEMPTS,
} from './data/seedData';
import { auth, isFirebaseConfigured } from './lib/firebase';
import { aiGenerate30DayPlan } from './services/aiService';
import {
  getOrCreateUserRole,
  loadCohortStudents,
  loadStudentWorkspace,
  saveApplicationStatus,
  saveCustomDrive,
  savePrepPlan,
  saveQuizAttempt,
  saveStudentProfile,
} from './services/firestoreService';
import type {
  CohortStudent,
  DriveStatus,
  PlacementDrive,
  PrepDay,
  QuizAttempt,
  StudentProfile,
} from './types';
import { computeReadiness, generate30DayPlan } from './utils/engine';

const AuthGate = lazy(() =>
  import('./components/AuthGate').then((module) => ({ default: module.AuthGate }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((module) => ({ default: module.AdminDashboard }))
);
const DashboardOverview = lazy(() =>
  import('./components/DashboardOverview').then((module) => ({ default: module.DashboardOverview }))
);
const OnboardingModal = lazy(() =>
  import('./components/OnboardingModal').then((module) => ({ default: module.OnboardingModal }))
);
const PlacementTracker = lazy(() =>
  import('./components/PlacementTracker').then((module) => ({ default: module.PlacementTracker }))
);
const PrepPlanView = lazy(() =>
  import('./components/PrepPlanView').then((module) => ({ default: module.PrepPlanView }))
);
const QuizModule = lazy(() =>
  import('./components/QuizModule').then((module) => ({ default: module.QuizModule }))
);

const STORAGE_KEYS = {
  profile: 'campusedge_profile_v1',
  attempts: 'campusedge_attempts_v1',
  plan: 'campusedge_plan_v1',
  drives: 'campusedge_drives_v1',
};

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function App() {
  const [authState, setAuthState] = useState<'loading' | 'signed_out' | 'demo' | 'firebase'>(
    isFirebaseConfigured ? 'loading' : 'signed_out'
  );
  const [uid, setUid] = useState<string>('demo-user');
  const [userRole, setUserRole] = useState<UserRole>('student');
  const [portalMode, setPortalMode] = useState<PortalMode>('student');
  const [activeTab, setActiveTab] = useState<StudentTab>('overview');
  const [isRegeneratingPlan, setIsRegeneratingPlan] = useState(false);

  const [profile, setProfile] = useState<StudentProfile>(() =>
    loadState(STORAGE_KEYS.profile, DEMO_STUDENT_PROFILE)
  );
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() =>
    loadState(STORAGE_KEYS.attempts, INITIAL_QUIZ_ATTEMPTS)
  );
  const [drives, setDrives] = useState<PlacementDrive[]>(() =>
    loadState(STORAGE_KEYS.drives, INITIAL_DRIVES)
  );
  const [liveCohort, setLiveCohort] = useState<CohortStudent[]>([]);

  const readiness = useMemo(
    () => computeReadiness(profile, attempts),
    [profile, attempts]
  );

  const [plan, setPlan] = useState<PrepDay[]>(() =>
    loadState(STORAGE_KEYS.plan, generate30DayPlan(profile, readiness))
  );

  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);

  // Listen to Firebase Auth state when configured
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAuthState('signed_out');
        return;
      }
      setUid(user.uid);
      const role = await getOrCreateUserRole(
        user.uid,
        user.email || '',
        user.displayName || 'Student',
        'student'
      );
      setUserRole(role);
      setPortalMode(role === 'admin' ? 'admin' : 'student');

      const workspace = await loadStudentWorkspace(
        user.uid,
        user.email || '',
        user.displayName || 'Student'
      );
      setProfile(workspace.profile);
      setAttempts(workspace.attempts);
      setDrives(workspace.drives);
      const nextReadiness = computeReadiness(workspace.profile, workspace.attempts);
      setPlan(workspace.plan || generate30DayPlan(workspace.profile, nextReadiness));
      setShowOnboarding(!workspace.profile.onboardingComplete && role === 'student');

      if (role === 'admin') {
        const cohort = await loadCohortStudents();
        setLiveCohort(cohort);
      }
      setAuthState('firebase');
    });
    return () => unsub();
  }, []);

  // Persist to localStorage in Demo mode
  useEffect(() => {
    if (authState === 'demo') {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
      localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(attempts));
      localStorage.setItem(STORAGE_KEYS.plan, JSON.stringify(plan));
      localStorage.setItem(STORAGE_KEYS.drives, JSON.stringify(drives));
    }
  }, [authState, profile, attempts, plan, drives]);

  const activeApplicationsCount = drives.filter(
    (d) => d.status === 'Applied' || d.status === 'Shortlisted' || d.status === 'Interviewing'
  ).length;

  const handleDemoLogin = (role: UserRole) => {
    setUid('demo-user');
    setUserRole(role);
    setPortalMode(role === 'admin' ? 'admin' : 'student');
    setAuthState('demo');
    if (!profile.onboardingComplete && role === 'student') {
      setShowOnboarding(true);
    }
  };

  const handleAuthSuccess = async (
    nextUid: string,
    email: string,
    name: string,
    preferredRole: UserRole
  ) => {
    setUid(nextUid);
    const role = await getOrCreateUserRole(nextUid, email, name, preferredRole);
    setUserRole(role);
    setPortalMode(role === 'admin' ? 'admin' : 'student');
    setAuthState('firebase');
  };

  const handleSignOut = async () => {
    if (auth && authState === 'firebase') {
      await signOut(auth);
    }
    setAuthState('signed_out');
  };

  const handleCompleteOnboarding = async (updated: StudentProfile) => {
    setProfile(updated);
    setShowOnboarding(false);
    const nextReadiness = computeReadiness(updated, attempts);
    const { days } = await aiGenerate30DayPlan(updated, nextReadiness);
    setPlan(days);

    if (authState === 'firebase') {
      await Promise.all([
        saveStudentProfile(uid, updated, nextReadiness, activeApplicationsCount),
        savePrepPlan(uid, days),
      ]);
    }
  };

  const handleToggleTask = async (dayNum: number, taskId: string) => {
    const nextPlan = plan.map((d) =>
      d.day !== dayNum
        ? d
        : {
            ...d,
            tasks: d.tasks.map((t) =>
              t.id === taskId ? { ...t, completed: !t.completed } : t
            ),
          }
    );
    setPlan(nextPlan);
    if (authState === 'firebase') {
      await savePrepPlan(uid, nextPlan);
    }
  };

  const handleRegeneratePlan = async () => {
    setIsRegeneratingPlan(true);
    try {
      const { days } = await aiGenerate30DayPlan(profile, readiness);
      setPlan(days);
      if (authState === 'firebase') {
        await savePrepPlan(uid, days);
      }
    } finally {
      setIsRegeneratingPlan(false);
    }
  };

  const handleCompleteQuiz = async (attempt: QuizAttempt) => {
    const nextAttempts = [...attempts, attempt];
    setAttempts(nextAttempts);
    if (authState === 'firebase') {
      const nextReadiness = computeReadiness(profile, nextAttempts);
      await Promise.all([
        saveQuizAttempt(uid, attempt),
        saveStudentProfile(uid, profile, nextReadiness, activeApplicationsCount),
      ]);
    }
  };

  const handleUpdateDriveStatus = async (id: string, status: DriveStatus) => {
    const nextDrives = drives.map((d) => (d.id === id ? { ...d, status } : d));
    setDrives(nextDrives);
    if (authState === 'firebase') {
      const nextApps = nextDrives.filter(
        (d) =>
          d.status === 'Applied' ||
          d.status === 'Shortlisted' ||
          d.status === 'Interviewing'
      ).length;
      await Promise.all([
        saveApplicationStatus(uid, id, status),
        saveStudentProfile(uid, profile, readiness, nextApps),
      ]);
    }
  };

  const handleAddDrive = async (drive: PlacementDrive) => {
    setDrives((prev) => [drive, ...prev]);
    if (authState === 'firebase') {
      await saveCustomDrive(uid, drive);
    }
  };

  if (authState === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center" role="status" aria-live="polite">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" aria-hidden="true" />
          <p className="text-xs font-semibold text-slate-500">
            Loading CampusEdge workspace...
          </p>
        </div>
      </div>
    );
  }

  if (authState === 'signed_out') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-slate-50 flex items-center justify-center" role="status">
            Loading sign-in...
          </div>
        }
      >
        <AuthGate
          onDemoLogin={handleDemoLogin}
          onAuthSuccess={handleAuthSuccess}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Navbar
        portalMode={portalMode}
        setPortalMode={setPortalMode}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        studentName={profile.name}
        readinessScore={readiness.overall}
        onOpenOnboarding={() => setShowOnboarding(true)}
        canAccessAdmin={authState === 'demo' || userRole === 'admin'}
        isLiveFirebase={authState === 'firebase'}
        onSignOut={handleSignOut}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-slate-500" role="status">
              Loading workspace...
            </div>
          }
        >
          {portalMode === 'student' ? (
          <>
            {activeTab === 'overview' && (
              <DashboardOverview
                profile={profile}
                readiness={readiness}
                plan={plan}
                drives={drives}
                onNavigate={setActiveTab}
                onEditProfile={() => setShowOnboarding(true)}
              />
            )}
            {activeTab === 'plan' && (
              <PrepPlanView
                profile={profile}
                readiness={readiness}
                plan={plan}
                onToggleTask={handleToggleTask}
                onRegeneratePlan={handleRegeneratePlan}
                isRegenerating={isRegeneratingPlan}
              />
            )}
            {activeTab === 'quiz' && (
              <QuizModule
                attempts={attempts}
                onCompleteQuiz={handleCompleteQuiz}
              />
            )}
            {activeTab === 'deadlines' && (
              <PlacementTracker
                profile={profile}
                drives={drives}
                onUpdateStatus={handleUpdateDriveStatus}
                onAddDrive={handleAddDrive}
              />
            )}
          </>
          ) : (
          <AdminDashboard
            activeStudent={profile}
            activeReadiness={readiness}
            activeApplicationsCount={activeApplicationsCount}
            liveCohortStudents={liveCohort}
          />
          )}
        </Suspense>
      </main>

      {showOnboarding && (
        <Suspense fallback={null}>
          <OnboardingModal
            initialProfile={profile}
            isFirstRun={!profile.onboardingComplete}
            onComplete={handleCompleteOnboarding}
            onClose={() => setShowOnboarding(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
