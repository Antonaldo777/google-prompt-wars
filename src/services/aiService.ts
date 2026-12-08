import { getGenerativeModel } from 'firebase/ai';
import { ai } from '../lib/firebase';
import type { PrepDay, ReadinessBreakdown, StudentProfile } from '../types';
import { extractSkillsFromResume, generate30DayPlan } from '../utils/engine';

const DEFAULT_MODEL =
  import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash';

export async function aiExtractSkillsFromResume(resumeText: string): Promise<{
  detectedSkills: string[];
  hasLinks: boolean;
  hasMetrics: boolean;
  wordCount: number;
  usedGemini: boolean;
}> {
  const local = extractSkillsFromResume(resumeText);
  if (!ai || !resumeText.trim()) {
    return { ...local, usedGemini: false };
  }

  try {
    const model = getGenerativeModel(ai, {
      model: DEFAULT_MODEL,
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    });

    const prompt = `Extract technical & career skills from this student resume.
Return ONLY valid JSON with shape:
{
  "detectedSkills": string[],
  "hasLinks": boolean,
  "hasMetrics": boolean
}
Resume:
${resumeText.slice(0, 5000)}`;

    const result = await model.generateContent(prompt);
    const raw = result.response.text();
    const parsed = JSON.parse(raw) as {
      detectedSkills?: string[];
      hasLinks?: boolean;
      hasMetrics?: boolean;
    };

    const mergedSkills = Array.from(
      new Set([...local.detectedSkills, ...(parsed.detectedSkills || [])])
    );

    return {
      detectedSkills: mergedSkills,
      hasLinks: Boolean(parsed.hasLinks ?? local.hasLinks),
      hasMetrics: Boolean(parsed.hasMetrics ?? local.hasMetrics),
      wordCount: local.wordCount,
      usedGemini: true,
    };
  } catch {
    return { ...local, usedGemini: false };
  }
}

export async function aiGenerate30DayPlan(
  profile: StudentProfile,
  readiness: ReadinessBreakdown
): Promise<{ days: PrepDay[]; usedGemini: boolean }> {
  const fallback = generate30DayPlan(profile, readiness);
  if (!ai) {
    return { days: fallback, usedGemini: false };
  }

  try {
    const model = getGenerativeModel(ai, {
      model: DEFAULT_MODEL,
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    });

    const missing = readiness.skillGaps
      .filter((g) => g.status === 'missing')
      .map((g) => `${g.skill} (${g.importance})`);

    const prompt = `You are CampusEdge, an AI placement preparation coach.
Generate a 30-day placement prep plan as JSON array of 30 objects.
Student:
- Target Role: ${profile.targetRole}
- Target Companies: ${profile.targetCompanies.join(', ') || 'Top Tech'}
- Current Skills: ${profile.skills.join(', ')}
- Missing Skills: ${missing.join(', ') || 'None'}
- Readiness Breakdown: Overall ${readiness.overall}%, Coding ${readiness.coding}%, Aptitude ${readiness.aptitude}%, Project Evidence ${readiness.projectEvidence}%, Resume ${readiness.resume}%, Communication ${readiness.communication}%

Return ONLY a JSON array of 30 objects with exact schema:
[
  {
    "day": 1,
    "week": 1,
    "theme": "string",
    "tasks": [
      {
        "id": "d1-t1",
        "category": "coding" | "aptitude" | "communication" | "resume" | "project",
        "title": "string",
        "durationMin": 30,
        "completed": false,
        "resourceHint": "string"
      }
    ]
  }
]
Each day must have 3 concise, actionable tasks.`;

    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text()) as PrepDay[];
    if (Array.isArray(parsed) && parsed.length === 30) {
      return { days: parsed, usedGemini: true };
    }
    return { days: fallback, usedGemini: false };
  } catch {
    return { days: fallback, usedGemini: false };
  }
}
