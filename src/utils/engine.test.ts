import { describe, expect, it } from 'vitest';
import { DEMO_STUDENT_PROFILE } from '../data/seedData';
import type { QuizAttempt, StudentProfile } from '../types';
import {
  computeReadiness,
  extractSkillsFromResume,
  generate30DayPlan,
} from './engine';

describe('resume skill extraction', () => {
  it('detects skills, links, metrics, and word count', () => {
    const result = extractSkillsFromResume(
      'Built a React TypeScript app using SQL and Node.js. 40% faster at 120 users. github.com/example'
    );

    expect(result.detectedSkills).toEqual(
      expect.arrayContaining(['React', 'TypeScript', 'SQL', 'Node.js'])
    );
    expect(result.hasLinks).toBe(true);
    expect(result.hasMetrics).toBe(true);
    expect(result.wordCount).toBeGreaterThan(10);
  });

  it('handles empty resume text safely', () => {
    expect(extractSkillsFromResume('')).toEqual({
      detectedSkills: [],
      hasLinks: false,
      hasMetrics: false,
      wordCount: 0,
    });
  });
});

describe('readiness engine', () => {
  it('clamps computed pillar scores to 0-100', () => {
    const profile: StudentProfile = {
      ...DEMO_STUDENT_PROFILE,
      communicationSelfRating: 5,
      cgpa: 10,
      skills: [
        'Data Structures & Algorithms',
        'SQL',
        'DBMS',
        'Operating Systems',
        'Git & GitHub',
      ],
    };

    const result = computeReadiness(profile, []);
    for (const score of [
      result.overall,
      result.coding,
      result.aptitude,
      result.communication,
      result.resume,
      result.projectEvidence,
    ]) {
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it('improves readiness from a strong quiz attempt', () => {
    const attempt: QuizAttempt = {
      id: 'test',
      date: '2026-12-08',
      track: 'Coding & DSA',
      score: 8,
      total: 8,
      percentage: 100,
      timeSpentSec: 300,
      topicBreakdown: {},
    };

    expect(computeReadiness(DEMO_STUDENT_PROFILE, [attempt]).coding).toBeGreaterThan(
      computeReadiness(DEMO_STUDENT_PROFILE, []).coding
    );
  });
});

describe('30-day plan generator', () => {
  it('creates exactly 30 valid days with unique task ids', () => {
    const readiness = computeReadiness(DEMO_STUDENT_PROFILE, []);
    const plan = generate30DayPlan(DEMO_STUDENT_PROFILE, readiness);

    expect(plan).toHaveLength(30);
    expect(plan.map((day) => day.day)).toEqual(
      Array.from({ length: 30 }, (_, index) => index + 1)
    );

    const ids = plan.flatMap((day) => day.tasks.map((task) => task.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
