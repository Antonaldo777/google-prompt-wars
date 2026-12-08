import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import type { UserRole } from '../components/AuthGate';
import {
  DEMO_STUDENT_PROFILE,
  INITIAL_DRIVES,
  INITIAL_QUIZ_ATTEMPTS,
} from '../data/seedData';
import { db } from '../lib/firebase';
import type {
  CohortStudent,
  DriveStatus,
  PlacementDrive,
  PrepDay,
  QuizAttempt,
  ReadinessBreakdown,
  StudentProfile,
} from '../types';

export async function getOrCreateUserRole(
  uid: string,
  email: string,
  name: string,
  preferredRole: UserRole
): Promise<UserRole> {
  if (!db) return preferredRole;
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  if (snap.exists()) {
    const data = snap.data();
    return (data.role as UserRole) || preferredRole;
  }
  await setDoc(userRef, {
    email,
    name,
    role: preferredRole,
    createdAt: serverTimestamp(),
  });
  return preferredRole;
}

export async function saveStudentProfile(
  uid: string,
  profile: StudentProfile,
  readiness: ReadinessBreakdown,
  applicationsCount: number
): Promise<void> {
  if (!db) return;
  const ref = doc(db, 'students', uid);
  await setDoc(
    ref,
    {
      ...profile,
      id: uid,
      readinessSummary: {
        overall: readiness.overall,
        coding: readiness.coding,
        aptitude: readiness.aptitude,
        communication: readiness.communication,
        resume: readiness.resume,
        projectEvidence: readiness.projectEvidence,
        missingSkills: readiness.skillGaps
          .filter((g) => g.status === 'missing')
          .map((g) => g.skill),
      },
      applicationsCount,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function savePrepPlan(uid: string, days: PrepDay[]): Promise<void> {
  if (!db) return;
  const ref = doc(db, 'students', uid, 'meta', 'plan');
  await setDoc(ref, {
    days,
    updatedAt: serverTimestamp(),
  });
}

export async function saveQuizAttempt(
  uid: string,
  attempt: QuizAttempt
): Promise<void> {
  if (!db) return;
  const ref = doc(db, 'students', uid, 'quizAttempts', attempt.id);
  await setDoc(ref, {
    ...attempt,
    createdAt: serverTimestamp(),
  });
}

export async function saveApplicationStatus(
  uid: string,
  driveId: string,
  status: DriveStatus
): Promise<void> {
  if (!db) return;
  const ref = doc(db, 'students', uid, 'applications', driveId);
  await setDoc(ref, {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function saveCustomDrive(
  uid: string,
  drive: PlacementDrive
): Promise<void> {
  if (!db) return;
  const ref = doc(db, 'students', uid, 'customDrives', drive.id);
  await setDoc(ref, {
    ...drive,
    createdAt: serverTimestamp(),
  });
}

export async function loadStudentWorkspace(
  uid: string,
  fallbackEmail: string,
  fallbackName: string
): Promise<{
  profile: StudentProfile;
  attempts: QuizAttempt[];
  plan: PrepDay[] | null;
  drives: PlacementDrive[];
}> {
  if (!db) {
    return {
      profile: {
        ...DEMO_STUDENT_PROFILE,
        id: uid,
        email: fallbackEmail || DEMO_STUDENT_PROFILE.email,
        name: fallbackName || DEMO_STUDENT_PROFILE.name,
      },
      attempts: INITIAL_QUIZ_ATTEMPTS,
      plan: null,
      drives: INITIAL_DRIVES,
    };
  }

  // 1. Profile
  const stuSnap = await getDoc(doc(db, 'students', uid));
  const profile: StudentProfile = stuSnap.exists()
    ? (stuSnap.data() as StudentProfile)
    : {
        ...DEMO_STUDENT_PROFILE,
        id: uid,
        email: fallbackEmail || DEMO_STUDENT_PROFILE.email,
        name: fallbackName || DEMO_STUDENT_PROFILE.name,
        onboardingComplete: false,
      };

  // 2. Plan
  const planSnap = await getDoc(doc(db, 'students', uid, 'meta', 'plan'));
  const plan: PrepDay[] | null = planSnap.exists()
    ? ((planSnap.data().days as PrepDay[]) || null)
    : null;

  // 3. Quiz Attempts
  const attQuery = query(
    collection(db, 'students', uid, 'quizAttempts'),
    orderBy('date', 'asc')
  );
  const attSnap = await getDocs(attQuery);
  const attempts: QuizAttempt[] = attSnap.empty
    ? []
    : attSnap.docs.map((d) => d.data() as QuizAttempt);

  // 4. Shared drives + custom drives + application statuses
  const [sharedDrivesSnap, customDrivesSnap, appsSnap] = await Promise.all([
    getDocs(collection(db, 'placement_drives')),
    getDocs(collection(db, 'students', uid, 'customDrives')),
    getDocs(collection(db, 'students', uid, 'applications')),
  ]);

  const statusMap = new Map<string, DriveStatus>();
  appsSnap.forEach((d) => {
    const st = d.data().status as DriveStatus | undefined;
    if (st) statusMap.set(d.id, st);
  });

  const sharedDrives: PlacementDrive[] = sharedDrivesSnap.empty
    ? INITIAL_DRIVES
    : sharedDrivesSnap.docs.map((d) => ({
        ...(d.data() as PlacementDrive),
        id: d.id,
      }));

  const customDrives: PlacementDrive[] = customDrivesSnap.docs.map((d) => ({
    ...(d.data() as PlacementDrive),
    id: d.id,
  }));

  const drives = [...customDrives, ...sharedDrives].map((drv) => ({
    ...drv,
    status: statusMap.get(drv.id) || drv.status,
  }));

  return { profile, attempts, plan, drives };
}

export async function loadCohortStudents(): Promise<CohortStudent[]> {
  if (!db) return [];
  const snap = await getDocs(collection(db, 'students'));
  return snap.docs.map((d) => {
    const data = d.data() as StudentProfile & {
      readinessSummary?: {
        overall?: number;
        coding?: number;
        aptitude?: number;
        communication?: number;
        resume?: number;
        projectEvidence?: number;
        missingSkills?: string[];
      };
      applicationsCount?: number;
    };
    const r = data.readinessSummary || {};
    return {
      id: d.id,
      name: data.name || 'Student',
      branch: data.branch || 'CSE',
      year: data.year || '4th Year',
      cgpa: data.cgpa || 0,
      targetRole: data.targetRole || 'Software Engineer (SDE)',
      readiness: r.overall ?? 0,
      coding: r.coding ?? 0,
      aptitude: r.aptitude ?? 0,
      communication: r.communication ?? 0,
      resume: r.resume ?? 0,
      projectEvidence: r.projectEvidence ?? 0,
      missingSkills: r.missingSkills ?? [],
      applicationsCount: data.applicationsCount ?? 0,
    };
  });
}
