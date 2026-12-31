import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useAnimatedPresence } from '../hooks/useAnimatedPresence';
import { submitContactMessage } from '../services/portfolioBackend';
import { composeHireBriefMessage } from '../utils/livingOfficeLogic';
import { ALLOWED_CONTACT_TOPICS, type ContactTopic } from '../utils/officeLogic';
import { soundEngine } from '../utils/soundEngine';

interface HireWizardModalProps {
  open: boolean;
  onClose: () => void;
}

const TOPIC_META: Record<ContactTopic, { icon: string; desc: string }> = {
  'UI/UX Design': {
    icon: 'lucide:palette',
    desc: 'Design systems, mobile apps, landing pages & Figma prototypes',
  },
  '3D Art & Blender': {
    icon: 'lucide:box',
    desc: 'Stylized rooms, props, lighting rigs & optimized WebGL GLBs',
  },
  'Game Development': {
    icon: 'lucide:gamepad-2',
    desc: 'Android/Unity HUDs, menus, mini-games & tactile game feel',
  },
  'Web & Interactive': {
    icon: 'lucide:code-xml',
    desc: 'React, TypeScript, Three.js showcases & interactive experiences',
  },
};

const TIMELINES = ['1–2 weeks', '2–4 weeks', '1–2 months', 'Flexible / Ongoing'];
const BUDGETS = ['Portfolio Collab', 'Small Sprint', 'Full Project', 'Open to Discuss'];
const GOALS = [
  'Mobile-first feel',
  'Custom 3D / lighting',
  'Playful micro-interactions',
  'Fast load speed',
  'Figma handoff',
  'Launch-ready build',
];

export function HireWizardModal({ open, onClose }: HireWizardModalProps) {
  const presence = useAnimatedPresence(open, 210);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [topic, setTopic] = useState<ContactTopic>('UI/UX Design');
  const [projectType, setProjectType] = useState('Interactive Web / Mobile UI');
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [budgetRange, setBudgetRange] = useState(BUDGETS[3]);
  const [goals, setGoals] = useState<string[]>(['Mobile-first feel']);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setError(null);
      setSubmitted(false);
      setStep(1);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  if (!presence.shouldRender) return null;

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and email address.');
      return;
    }
    setSubmitting(true);
    try {
      const composedMessage = composeHireBriefMessage({
        topic,
        projectType,
        timeline,
        budgetRange,
        goals,
        notes,
      });
      await submitContactMessage({
        name,
        email,
        topic,
        message: composedMessage,
      });
      soundEngine.playSfx('unlock');
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send your project brief right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[72] bg-black/75 flex items-center justify-center p-4 sm:p-6 ${
        presence.isExiting ? 'animate-backdrop-out' : 'animate-backdrop-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="hire-wizard-title"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#1C1917]/15 shadow-2xl ${
          presence.isExiting ? 'animate-modal-out' : 'animate-modal-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-orange-gradient-warm" />

        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-orange-600">
                Guided Project Brief · Step {submitted ? 3 : step} of 3
              </div>
              <h2
                id="hire-wizard-title"
                className="font-display mt-1 text-2xl font-bold text-[#1C1917]"
              >
                {submitted ? 'Brief sent to Hritik!' : 'Plan your build together.'}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close project brief wizard"
              className="w-9 h-9 rounded-full bg-[#FAF8F4] border border-[#1C1917]/12 text-[#1C1917] hover:bg-orange-50 hover:text-orange-600 inline-flex items-center justify-center p-0 shrink-0 cursor-pointer"
            >
              <iconify-icon icon="lucide:x" width="16" height="16" />
            </button>
          </div>

          {/* Stepper Bar */}
          {!submitted && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className={`h-1.5 rounded-full transition-colors ${
                    n <= step ? 'bg-orange-gradient' : 'bg-[#E7E2D9]'
                  }`}
                />
              ))}
            </div>
          )}

          {submitted ? (
            <div className="mt-6 text-center py-6 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-gradient text-white inline-flex items-center justify-center shadow-lg">
                <iconify-icon icon="lucide:check-circle-2" width="28" height="28" />
              </div>
              <p className="text-sm text-[#57534E] max-w-sm mx-auto leading-relaxed">
                Your structured <strong>{topic}</strong> brief is saved directly
                in Hritik&apos;s inbox. Expect a reply at{' '}
                <strong className="text-[#1C1917]">{email}</strong>.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-xs font-bold text-white cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
                >
                  {error}
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4 animate-slide-swap">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ALLOWED_CONTACT_TOPICS.map((item) => {
                      const active = topic === item;
                      const meta = TOPIC_META[item];
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTopic(item)}
                          aria-pressed={active}
                          className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                            active
                              ? 'bg-orange-gradient-soft border-orange-500 ring-2 ring-orange-500/20'
                              : 'bg-[#FAF8F4] border-[#1C1917]/10 hover:border-orange-300'
                          }`}
                        >
                          <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1C1917]">
                            <iconify-icon
                              icon={meta.icon}
                              width="16"
                              height="16"
                              className="text-orange-600"
                            />
                            <span>{item}</span>
                          </div>
                          <p className="mt-1.5 text-xs text-[#57534E] leading-relaxed">
                            {meta.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <label
                      htmlFor="wizard-type"
                      className="block text-xs font-bold text-[#57534E] mb-1"
                    >
                      What are we building?
                    </label>
                    <input
                      id="wizard-type"
                      type="text"
                      maxLength={80}
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      placeholder="e.g. Portfolio site, 3D room, Android game HUD"
                      className="w-full rounded-xl bg-[#FAF8F4] border border-[#1C1917]/12 px-3.5 py-2.5 text-sm text-[#1C1917] focus:outline-2 focus:outline-orange-500"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4 animate-slide-swap">
                  <div>
                    <div className="text-xs font-bold text-[#57534E] mb-2">
                      Target Timeline
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {TIMELINES.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTimeline(t)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                            timeline === t
                              ? 'bg-orange-gradient text-white border-orange-700'
                              : 'bg-[#FAF8F4] text-[#57534E] border-[#1C1917]/12'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-[#57534E] mb-2">
                      Collaboration Scope
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {BUDGETS.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBudgetRange(b)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                            budgetRange === b
                              ? 'bg-[#1C1917] text-white border-[#1C1917]'
                              : 'bg-[#FAF8F4] text-[#57534E] border-[#1C1917]/12'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-[#57534E] mb-2">
                      Key Priorities
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {GOALS.map((g) => {
                        const active = goals.includes(g);
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() => toggleGoal(g)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                              active
                                ? 'bg-orange-50 text-orange-700 border-orange-400'
                                : 'bg-white text-[#57534E] border-[#1C1917]/12'
                            }`}
                          >
                            {g}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4 animate-slide-swap">
                  <div className="rounded-2xl bg-[#FAF8F4] border border-[#1C1917]/10 p-3.5 text-xs text-[#57534E] flex flex-wrap items-center gap-2">
                    <span className="font-bold text-orange-600">{topic}</span>
                    <span>·</span>
                    <span>{timeline}</span>
                    <span>·</span>
                    <span>{budgetRange}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="wizard-name"
                        className="block text-xs font-bold text-[#57534E] mb-1"
                      >
                        Your Name
                      </label>
                      <input
                        id="wizard-name"
                        type="text"
                        required
                        maxLength={80}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Verma"
                        className="w-full rounded-xl bg-[#FAF8F4] border border-[#1C1917]/12 px-3 py-2.5 text-sm text-[#1C1917] focus:outline-2 focus:outline-orange-500"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="wizard-email"
                        className="block text-xs font-bold text-[#57534E] mb-1"
                      >
                        Email Address
                      </label>
                      <input
                        id="wizard-email"
                        type="email"
                        required
                        maxLength={120}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@studio.com"
                        className="w-full rounded-xl bg-[#FAF8F4] border border-[#1C1917]/12 px-3 py-2.5 text-sm text-[#1C1917] focus:outline-2 focus:outline-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="wizard-notes"
                      className="block text-xs font-bold text-[#57534E] mb-1"
                    >
                      Extra Notes or Links (optional)
                    </label>
                    <textarea
                      id="wizard-notes"
                      rows={3}
                      maxLength={900}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share inspiration, Figma links, or product details..."
                      className="w-full rounded-xl bg-[#FAF8F4] border border-[#1C1917]/12 px-3 py-2.5 text-sm text-[#1C1917] focus:outline-2 focus:outline-orange-500"
                    />
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-[#1C1917]/10 flex items-center justify-between gap-3">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-[#FAF8F4] border border-[#1C1917]/12 text-[#1C1917] cursor-pointer"
                  >
                    Back
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-[#78716C]">
                    Saves straight to Hritik&apos;s inbox
                  </span>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSfx('soft');
                      setStep((s) => (s === 1 ? 2 : 3));
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 cursor-pointer"
                  >
                    <span>Next Step</span>
                    <iconify-icon icon="lucide:arrow-right" width="14" height="14" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-xl bg-orange-gradient border-b-4 border-orange-900 text-white hover:brightness-110 cursor-pointer disabled:opacity-60"
                  >
                    <iconify-icon icon="lucide:send" width="14" height="14" />
                    <span>{submitting ? 'Sending...' : 'Send Guided Brief'}</span>
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
