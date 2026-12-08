import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  FolderGit2,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  DEMO_STUDENT_PROFILE,
  SKILL_CATALOG,
  TARGET_COMPANIES,
  TARGET_ROLES,
} from '../data/seedData';
import type { ProjectItem, StudentProfile, TargetRole } from '../types';
import { aiExtractSkillsFromResume } from '../services/aiService';
import { extractSkillsFromResume } from '../utils/engine';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility';

interface OnboardingModalProps {
  initialProfile: StudentProfile;
  isFirstRun: boolean;
  onComplete: (profile: StudentProfile) => void;
  onClose?: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  initialProfile,
  isFirstRun,
  onComplete,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<StudentProfile>(initialProfile);
  const [extractMessage, setExtractMessage] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);

  // New project form state
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projLive, setProjLive] = useState(false);
  const [projMetrics, setProjMetrics] = useState(false);
  useDialogAccessibility(dialogRef, true, onClose);

  const handleLoadDemo = () => {
    const demo: StudentProfile = { ...DEMO_STUDENT_PROFILE, onboardingComplete: true };
    onComplete(demo);
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfile((prev) => ({ ...prev, resumeFileName: file.name }));

    if (file.type === 'text/plain' || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = String(ev.target?.result || '');
        const extracted = extractSkillsFromResume(text);
        const mergedSkills = Array.from(
          new Set([...profile.skills, ...extracted.detectedSkills])
        );
        setProfile((prev) => ({
          ...prev,
          resumeText: text,
          resumeFileName: file.name,
          skills: mergedSkills,
        }));
        setExtractMessage(
          `Extracted ${extracted.detectedSkills.length} skills from ${file.name}`
        );
      };
      reader.readAsText(file);
    } else {
      setExtractMessage(
        `Attached "${file.name}". Paste key resume highlights below for instant AI skill extraction.`
      );
    }
  };

  const handleExtractFromText = async () => {
    setExtracting(true);
    try {
      const extracted = await aiExtractSkillsFromResume(profile.resumeText);
      const mergedSkills = Array.from(
        new Set([...profile.skills, ...extracted.detectedSkills])
      );
      setProfile((prev) => ({ ...prev, skills: mergedSkills }));
      setExtractMessage(
        `Detected ${extracted.detectedSkills.length} skills (${extracted.wordCount} words analyzed${
          extracted.usedGemini ? ' via Gemini AI' : ''
        }).`
      );
    } finally {
      setExtracting(false);
    }
  };

  const toggleSkill = (skill: string) => {
    setProfile((prev) => {
      const exists = prev.skills.includes(skill);
      return {
        ...prev,
        skills: exists
          ? prev.skills.filter((s) => s !== skill)
          : [...prev.skills, skill],
      };
    });
  };

  const toggleCompany = (company: string) => {
    setProfile((prev) => {
      const exists = prev.targetCompanies.includes(company);
      return {
        ...prev,
        targetCompanies: exists
          ? prev.targetCompanies.filter((c) => c !== company)
          : [...prev.targetCompanies, company],
      };
    });
  };

  const addProject = () => {
    if (!projTitle.trim()) return;
    const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: projTitle.trim(),
      description: projDesc.trim() || 'Built end-to-end solution with core stack.',
      techStack: profile.skills.slice(0, 3),
      hasLiveLink: projLive,
      hasMetrics: projMetrics,
    };
    setProfile((prev) => ({ ...prev, projects: [...prev.projects, newProj] }));
    setProjTitle('');
    setProjDesc('');
    setProjLive(false);
    setProjMetrics(false);
  };

  const removeProject = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const steps = [
    { num: 1, title: 'Profile', icon: <User className="w-4 h-4" /> },
    { num: 2, title: 'Resume', icon: <FileText className="w-4 h-4" /> },
    { num: 3, title: 'Skills & Projects', icon: <FolderGit2 className="w-4 h-4" /> },
    { num: 4, title: 'Target Role', icon: <Target className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto" role="presentation">
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="onboarding-title" className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-200" />
              <h2 id="onboarding-title" className="text-xl font-bold">
                {isFirstRun ? 'Welcome to CampusEdge' : 'Update Student Profile & Goals'}
              </h2>
            </div>
            <p className="text-sm text-indigo-100 mt-0.5">
              Set up your resume, skills, and target companies to compute your Placement Readiness Score.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isFirstRun && (
              <button
                onClick={handleLoadDemo}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white border border-white/25 transition-colors cursor-pointer"
              >
                Quick Demo (Aarav)
              </button>
            )}
            {!isFirstRun && onClose && (
              <button
                onClick={onClose}
                aria-label="Close profile editor"
                className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Stepper */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          {steps.map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                onClick={() => setStep(s.num)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : done
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-white text-slate-500 border border-slate-200'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : s.icon}
                <span className="hidden sm:inline">{s.title}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-5">
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Aarav Sharma"
                />
              </div>
              <div>
                <label htmlFor="profile-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  College Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="profile-branch" className="block text-xs font-semibold text-slate-700 mb-1">
                  Branch / Department
                </label>
                <select
                  id="profile-branch"
                  value={profile.branch}
                  onChange={(e) => setProfile({ ...profile, branch: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="CSE">CSE (Computer Science)</option>
                  <option value="IT">IT (Information Technology)</option>
                  <option value="ECE">ECE (Electronics)</option>
                  <option value="EEE">EEE (Electrical)</option>
                  <option value="MECH">MECH (Mechanical)</option>
                </select>
              </div>
              <div>
                <label htmlFor="profile-year" className="block text-xs font-semibold text-slate-700 mb-1">
                  Academic Year
                </label>
                <select
                  id="profile-year"
                  value={profile.year}
                  onChange={(e) => setProfile({ ...profile, year: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Final Year (4th Year)">Final Year (4th Year)</option>
                  <option value="Pre-Final Year (3rd Year)">Pre-Final Year (3rd Year)</option>
                  <option value="2nd Year">2nd Year</option>
                </select>
              </div>
              <div>
                <label htmlFor="profile-cgpa" className="block text-xs font-semibold text-slate-700 mb-1">
                  Current CGPA (out of 10)
                </label>
                <input
                  id="profile-cgpa"
                  type="number"
                  step="0.1"
                  min="4"
                  max="10"
                  value={profile.cgpa}
                  onChange={(e) =>
                    setProfile({ ...profile, cgpa: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Communication & Interview Confidence (1–5)
                </label>
                <div className="flex items-center gap-2 pt-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() =>
                        setProfile({ ...profile, communicationSelfRating: rating })
                      }
                      className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                        profile.communicationSelfRating === rating
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-indigo-50/70 border border-indigo-100">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Upload Resume or Paste Text
                  </h3>
                  <p className="text-xs text-slate-600">
                    Our skill-gap engine scans for technical skills, links, and quantified impact metrics.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 cursor-pointer shadow-xs shrink-0">
                  <Upload className="w-4 h-4" />
                  <span>{profile.resumeFileName || 'Upload Resume'}</span>
                  <input
                    type="file"
                    accept=".txt,.md,.pdf,.doc,.docx"
                    onChange={handleResumeUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="resume-content" className="text-xs font-semibold text-slate-700">
                    Resume Summary / Content
                  </label>
                  <button
                    type="button"
                    disabled={extracting}
                    onClick={handleExtractFromText}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-50 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {extracting ? 'Analyzing...' : 'Auto-Extract Skills'}
                  </button>
                </div>
                <textarea
                  id="resume-content"
                  rows={7}
                  value={profile.resumeText}
                  onChange={(e) => setProfile({ ...profile, resumeText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Paste your resume text here..."
                />
              </div>

              {extractMessage && (
                <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                  {extractMessage}
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Your Verified Skills ({profile.skills.length} selected)
                  </h3>
                  <span className="text-xs text-slate-500">
                    Click to toggle skills
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SKILL_CATALOG.map((skill) => {
                    const selected = profile.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                          selected
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        {selected && <span className="mr-1">✓</span>}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">
                  Project Evidence ({profile.projects.length})
                </h3>
                <div className="space-y-2 mb-4">
                  {profile.projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{proj.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{proj.description}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          {proj.hasLiveLink && (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                              Live Demo
                            </span>
                          )}
                          {proj.hasMetrics && (
                            <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[10px] font-semibold">
                              Quantified Impact
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeProject(proj.id)}
                        aria-label={`Remove project ${proj.title}`}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add project quick form */}
                <div className="p-3.5 rounded-xl border border-dashed border-slate-300 bg-white space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      aria-label="Project title"
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      placeholder="Add project title..."
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="text"
                      aria-label="Project impact summary"
                      value={projDesc}
                      onChange={(e) => setProjDesc(e.target.value)}
                      placeholder="Short impact summary..."
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-4 text-xs text-slate-600">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={projLive}
                          onChange={(e) => setProjLive(e.target.checked)}
                          className="rounded text-indigo-600"
                        />
                        Has Live Link / GitHub
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={projMetrics}
                          onChange={(e) => setProjMetrics(e.target.checked)}
                          className="rounded text-indigo-600"
                        />
                        Includes Metrics (latency, users, %)
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={addProject}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Project
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Select Your Primary Target Role
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {TARGET_ROLES.map((role: TargetRole) => {
                    const selected = profile.targetRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setProfile({ ...profile, targetRole: role })}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-indigo-50 border-indigo-600 ring-1 ring-indigo-600'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <p className="text-sm font-semibold text-slate-900">{role}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Skill-gap benchmarked against {role} hiring bar
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Target Companies ({profile.targetCompanies.length} selected)
                </label>
                <div className="flex flex-wrap gap-2">
                  {TARGET_COMPANIES.map((company) => {
                    const selected = profile.targetCompanies.includes(company);
                    return (
                      <button
                        key={company}
                        type="button"
                        onClick={() => toggleCompany(company)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          selected
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {company}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white shadow-xs cursor-pointer"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onComplete({ ...profile, onboardingComplete: true })}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold text-white shadow-xs cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Save & Generate Readiness Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
