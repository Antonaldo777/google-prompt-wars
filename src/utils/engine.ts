import { ROLE_REQUIREMENTS, SKILL_CATALOG } from '../data/seedData';
import type {
  PrepDay,
  PrepTask,
  QuizAttempt,
  ReadinessBreakdown,
  SkillGapItem,
  StudentProfile,
} from '../types';

const SKILL_ALIASES: Record<string, string[]> = {
  'Data Structures & Algorithms': ['dsa', 'data structures', 'algorithms', 'leetcode', 'codeforces'],
  Java: ['java', 'spring', 'springboot'],
  Python: ['python', 'django', 'flask', 'fastapi'],
  'C++': ['c++', 'cpp'],
  JavaScript: ['javascript', 'js', 'es6'],
  TypeScript: ['typescript', 'ts'],
  React: ['react', 'reactjs', 'react.js', 'next.js', 'nextjs'],
  'Node.js': ['node', 'nodejs', 'node.js', 'express'],
  SQL: ['sql', 'mysql', 'postgresql', 'postgres', 'sqlite'],
  DBMS: ['dbms', 'database management', 'normalization', 'acid'],
  'Operating Systems': ['operating system', 'operating systems', 'os', 'multithreading', 'concurrency'],
  'Computer Networks': ['computer networks', 'networking', 'tcp/ip', 'http'],
  'System Design': ['system design', 'lld', 'hld', 'load balancer', 'caching', 'redis'],
  'REST APIs': ['rest', 'restful', 'api', 'graphql'],
  Docker: ['docker', 'container', 'kubernetes'],
  'Git & GitHub': ['git', 'github', 'gitlab'],
  'Machine Learning': ['machine learning', 'ml', 'scikit-learn', 'pytorch', 'tensorflow'],
  'Pandas & NumPy': ['pandas', 'numpy'],
  'Power BI / Tableau': ['power bi', 'powerbi', 'tableau'],
  'Statistics & Probability': ['statistics', 'probability', 'hypothesis testing'],
  'Product Metrics': ['product metrics', 'a/b testing', 'kpi', 'funnel'],
  'Communication & STAR': ['communication', 'star', 'leadership', 'presentation'],
};

export function extractSkillsFromResume(text: string): {
  detectedSkills: string[];
  hasLinks: boolean;
  hasMetrics: boolean;
  wordCount: number;
} {
  const lower = text.toLowerCase();
  const detected = new Set<string>();

  for (const skill of SKILL_CATALOG) {
    if (lower.includes(skill.toLowerCase())) {
      detected.add(skill);
      continue;
    }
    const aliases = SKILL_ALIASES[skill] || [];
    for (const alias of aliases) {
      // Use word boundary-like check for short tokens
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      if (regex.test(lower)) {
        detected.add(skill);
        break;
      }
    }
  }

  const hasLinks =
    /github\.com|linkedin\.com|vercel\.app|netlify\.app|portfolio/i.test(text);
  const hasMetrics = /\d+%|\d+\+|\d+x|\d+\s*(ms|sec|users|req|students)/i.test(text);
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return {
    detectedSkills: Array.from(detected),
    hasLinks,
    hasMetrics,
    wordCount,
  };
}

export function computeReadiness(
  profile: StudentProfile,
  quizAttempts: QuizAttempt[]
): ReadinessBreakdown {
  const reqs = ROLE_REQUIREMENTS[profile.targetRole];
  const studentSkillSet = new Set(profile.skills.map((s) => s.toLowerCase()));

  const skillGaps: SkillGapItem[] = [
    ...reqs.critical.map((skill) => ({
      skill,
      status: studentSkillSet.has(skill.toLowerCase()) ? ('matched' as const) : ('missing' as const),
      importance: 'Critical' as const,
    })),
    ...reqs.recommended.map((skill) => ({
      skill,
      status: studentSkillSet.has(skill.toLowerCase()) ? ('matched' as const) : ('missing' as const),
      importance: 'Recommended' as const,
    })),
  ];

  const criticalMatched = skillGaps.filter(
    (g) => g.importance === 'Critical' && g.status === 'matched'
  ).length;
  const criticalTotal = Math.max(1, reqs.critical.length);
  const recMatched = skillGaps.filter(
    (g) => g.importance === 'Recommended' && g.status === 'matched'
  ).length;
  const recTotal = Math.max(1, reqs.recommended.length);

  // Quiz averages by track
  const codingQuizzes = quizAttempts.filter(
    (a) => a.track === 'Coding & DSA' || a.track === 'Mixed Diagnostic'
  );
  const aptQuizzes = quizAttempts.filter(
    (a) => a.track === 'Aptitude & Logic' || a.track === 'Mixed Diagnostic'
  );

  const avgCodingQuiz =
    codingQuizzes.length > 0
      ? codingQuizzes.reduce((acc, q) => acc + q.percentage, 0) / codingQuizzes.length
      : 55;
  const avgAptQuiz =
    aptQuizzes.length > 0
      ? aptQuizzes.reduce((acc, q) => acc + q.percentage, 0) / aptQuizzes.length
      : 52;

  // 1. Coding score (critical/recommended skill match + coding quiz performance)
  const skillMatchScore =
    (criticalMatched / criticalTotal) * 70 + (recMatched / recTotal) * 30;
  const coding = Math.round(Math.min(100, skillMatchScore * 0.55 + avgCodingQuiz * 0.45));

  // 2. Aptitude score
  const aptitude = Math.round(Math.min(100, avgAptQuiz));

  // 3. Communication score
  const hasStarSkill = studentSkillSet.has('communication & star') ? 12 : 0;
  const communication = Math.round(
    Math.min(100, profile.communicationSelfRating * 16 + hasStarSkill + 8)
  );

  // 4. Resume score
  const resumeSignals = extractSkillsFromResume(profile.resumeText);
  let resumeScore = 25;
  if (resumeSignals.wordCount >= 40) resumeScore += 20;
  if (resumeSignals.wordCount >= 90) resumeScore += 10;
  if (resumeSignals.hasLinks) resumeScore += 18;
  if (resumeSignals.hasMetrics) resumeScore += 17;
  if (profile.resumeFileName) resumeScore += 10;
  const resume = Math.round(Math.min(100, resumeScore));

  // 5. Project evidence score
  let projectScore = 20;
  const projCount = profile.projects.length;
  projectScore += Math.min(35, projCount * 18);
  const liveCount = profile.projects.filter((p) => p.hasLiveLink).length;
  const metricCount = profile.projects.filter((p) => p.hasMetrics).length;
  projectScore += Math.min(25, liveCount * 13);
  projectScore += Math.min(20, metricCount * 10);
  const projectEvidence = Math.round(Math.min(100, projectScore));

  // Weighted overall score
  const overall = Math.round(
    coding * 0.3 +
      aptitude * 0.2 +
      communication * 0.15 +
      resume * 0.15 +
      projectEvidence * 0.2
  );

  let tier: ReadinessBreakdown['tier'] = 'Critical Gap';
  if (overall >= 80) tier = 'Placement Ready';
  else if (overall >= 65) tier = 'On Track';
  else if (overall >= 50) tier = 'Needs Focus';

  // Determine top actionable next step
  const missingCritical = skillGaps.find(
    (g) => g.importance === 'Critical' && g.status === 'missing'
  );
  let topAction = 'Take a timed Mixed Diagnostic Quiz to benchmark your readiness.';
  if (missingCritical) {
    topAction = `Close your critical skill gap in ${missingCritical.skill} for ${profile.targetRole}.`;
  } else if (projectEvidence < 70) {
    topAction = 'Add quantified impact metrics and a live demo link to your top project.';
  } else if (aptitude < 70) {
    topAction = 'Complete 2 timed Aptitude & Logic quizzes to push your score above 75%.';
  } else if (resume < 75) {
    topAction = 'Strengthen your resume with GitHub/LinkedIn links and measurable outcomes.';
  }

  return {
    overall,
    coding,
    aptitude,
    communication,
    resume,
    projectEvidence,
    tier,
    skillGaps,
    matchedCount: skillGaps.filter((g) => g.status === 'matched').length,
    requiredCount: skillGaps.length,
    topAction,
  };
}

export function generate30DayPlan(
  profile: StudentProfile,
  readiness: ReadinessBreakdown
): PrepDay[] {
  const missingCritical = readiness.skillGaps
    .filter((g) => g.importance === 'Critical' && g.status === 'missing')
    .map((g) => g.skill);
  const missingRec = readiness.skillGaps
    .filter((g) => g.importance === 'Recommended' && g.status === 'missing')
    .map((g) => g.skill);
  const focusSkills = [...missingCritical, ...missingRec, ...profile.skills];
  const companyTag =
    profile.targetCompanies.length > 0
      ? profile.targetCompanies[0]
      : 'Top Tech';

  const weekThemes = [
    'Week 1: Core Foundations & Critical Skill Gaps',
    'Week 2: Problem Solving, Aptitude Speed & Core CS',
    'Week 3: Company-Specific Patterns & Project Polish',
    'Week 4: Mock Assessments, Behavioral & Final Sprint',
  ];

  const days: PrepDay[] = [];

  for (let day = 1; day <= 30; day++) {
    const week = Math.min(4, Math.ceil(day / 7));
    const skillFocus = focusSkills[(day - 1) % Math.max(1, focusSkills.length)] || 'DSA';
    const targetCompany =
      profile.targetCompanies[(day - 1) % Math.max(1, profile.targetCompanies.length)] ||
      companyTag;

    const tasks: PrepTask[] = [];

    // Task 1: Coding / Role Skill
    if (week === 1) {
      tasks.push({
        id: `d${day}-t1`,
        category: 'coding',
        title: `Master ${skillFocus}: solve 2 foundational problems & review notes`,
        durationMin: 45,
        completed: day <= 2,
        resourceHint: `Focus on ${profile.targetRole} core patterns`,
      });
    } else if (week === 2) {
      tasks.push({
        id: `d${day}-t1`,
        category: 'coding',
        title: `Timed practice: 3 medium problems in ${skillFocus}`,
        durationMin: 60,
        completed: false,
        resourceHint: 'Aim for < 20 min per problem with edge cases',
      });
    } else if (week === 3) {
      tasks.push({
        id: `d${day}-t1`,
        category: 'coding',
        title: `${targetCompany} pattern drill: ${skillFocus} & complexity analysis`,
        durationMin: 55,
        completed: false,
        resourceHint: `Tailored to ${targetCompany} interview style`,
      });
    } else {
      tasks.push({
        id: `d${day}-t1`,
        category: 'coding',
        title: `Full 45-min mock coding round (${targetCompany} difficulty)`,
        durationMin: 45,
        completed: false,
        resourceHint: 'Think aloud and write clean, modular code',
      });
    }

    // Task 2: Aptitude
    const aptTopics = [
      'Percentages & Profit/Loss',
      'Time, Speed & Work',
      'Probability & Permutations',
      'Logical Reasoning & Series',
      'Data Interpretation',
    ];
    const aptTopic = aptTopics[(day - 1) % aptTopics.length];
    tasks.push({
      id: `d${day}-t2`,
      category: 'aptitude',
      title: `15-min speed drill on ${aptTopic} (10 questions)`,
      durationMin: 20,
      completed: day === 1,
      resourceHint:
        readiness.aptitude < 70
          ? 'Priority boost: your aptitude score is below 70%'
          : 'Maintain speed & accuracy above 80%',
    });

    // Task 3: Rotating Communication / Resume / Project Evidence
    if (day % 3 === 1) {
      tasks.push({
        id: `d${day}-t3`,
        category: 'communication',
        title: `Record a 2-min STAR answer for a ${targetCompany} behavioral prompt`,
        durationMin: 20,
        completed: false,
        resourceHint: 'Situation → Task → Action → Quantified Result',
      });
    } else if (day % 3 === 2) {
      tasks.push({
        id: `d${day}-t3`,
        category: 'project',
        title:
          readiness.projectEvidence < 75
            ? 'Add live deployment link & performance metrics to your #1 project'
            : 'Prepare a 3-min architecture deep-dive for your flagship project',
        durationMin: 30,
        completed: false,
        resourceHint: 'Highlight trade-offs, scale, and measurable impact',
      });
    } else {
      tasks.push({
        id: `d${day}-t3`,
        category: 'resume',
        title: `Tailor resume bullet points with action verbs for ${profile.targetRole}`,
        durationMin: 25,
        completed: false,
        resourceHint: 'Keep resume to 1 page with GitHub & LinkedIn links',
      });
    }

    days.push({
      day,
      week,
      theme: weekThemes[week - 1],
      tasks,
    });
  }

  return days;
}
