export type TargetRole =
  | 'Software Engineer (SDE)'
  | 'Full-Stack Developer'
  | 'Data Analyst'
  | 'ML / AI Engineer'
  | 'Product Analyst';

export type SkillCategory = 'Coding' | 'Core CS' | 'Web & Cloud' | 'Data & AI' | 'Soft Skills';

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  hasLiveLink: boolean;
  hasMetrics: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  branch: string;
  year: string;
  cgpa: number;
  targetRole: TargetRole;
  targetCompanies: string[];
  skills: string[];
  projects: ProjectItem[];
  resumeText: string;
  resumeFileName?: string;
  communicationSelfRating: number; // 1 to 5
  onboardingComplete: boolean;
}

export interface SkillGapItem {
  skill: string;
  status: 'matched' | 'missing';
  importance: 'Critical' | 'Recommended';
}

export interface ReadinessBreakdown {
  overall: number;
  coding: number;
  aptitude: number;
  communication: number;
  resume: number;
  projectEvidence: number;
  tier: 'Placement Ready' | 'On Track' | 'Needs Focus' | 'Critical Gap';
  skillGaps: SkillGapItem[];
  matchedCount: number;
  requiredCount: number;
  topAction: string;
}

export type PrepCategory = 'coding' | 'aptitude' | 'communication' | 'resume' | 'project';

export interface PrepTask {
  id: string;
  category: PrepCategory;
  title: string;
  durationMin: number;
  completed: boolean;
  resourceHint: string;
}

export interface PrepDay {
  day: number;
  week: number;
  theme: string;
  tasks: PrepTask[];
}

export type QuizTrack = 'Mixed Diagnostic' | 'Coding & DSA' | 'Aptitude & Logic';

export interface QuizQuestion {
  id: string;
  track: 'Coding & DSA' | 'Aptitude & Logic';
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  date: string;
  track: QuizTrack;
  score: number;
  total: number;
  percentage: number;
  timeSpentSec: number;
  topicBreakdown: Record<string, { correct: number; total: number }>;
}

export type DriveStatus = 'Upcoming' | 'Applied' | 'Shortlisted' | 'Interviewing' | 'Rejected';

export interface PlacementDrive {
  id: string;
  company: string;
  role: TargetRole | string;
  packageLpa: string;
  deadline: string; // YYYY-MM-DD
  driveDate: string; // YYYY-MM-DD
  minCgpa: number;
  requiredSkills: string[];
  location: string;
  status: DriveStatus;
  notes?: string;
}

export interface CohortStudent {
  id: string;
  name: string;
  branch: string;
  year: string;
  cgpa: number;
  targetRole: TargetRole;
  readiness: number;
  coding: number;
  aptitude: number;
  communication: number;
  resume: number;
  projectEvidence: number;
  missingSkills: string[];
  applicationsCount: number;
}
