import { useState } from "react";
import { askAICoach, type AICoachResponse } from "../../services/api";

interface AICoachDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CoachPromptProps {
  icon: string;
  title: string;
  description: string;
  onSelect: () => void;
  disabled?: boolean;
}

const coachPrompts = [
  {
    icon: "🎯",
    title: "Help me with my goal",
    description: "Break your goal into realistic next steps.",
  },
  {
    icon: "🍽️",
    title: "What should I eat?",
    description: "Get practical meal ideas for your routine.",
  },
  {
    icon: "📊",
    title: "How am I progressing?",
    description: "Understand your recent consistency.",
  },
  {
    icon: "💪",
    title: "I lost my motivation",
    description: "Get a simple push to keep going.",
  },
];

export default function AICoachDrawer({
  isOpen,
  onClose,
}: AICoachDrawerProps) {
  const [input, setInput] = useState("");
  const [lastQuestion, setLastQuestion] = useState("");
  const [reply, setReply] = useState<AICoachResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) {
    return null;
  }

  const sendQuestion = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setLastQuestion(trimmed);
    setLoading(true);
    setError("");

    try {
      const data = await askAICoach(trimmed);
      setReply(data);
      setInput("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach AI Coach right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <>
      <button
        type="button"
        aria-label="Close AI Coach"
        onClick={onClose}
        className="fixed inset-0 z-[999] cursor-default bg-slate-950/40 backdrop-blur-[2px]"
      />

      <aside
        aria-label="FitTrack AI Coach"
        className="fixed right-0 top-0 z-[1000] flex h-screen w-[420px] max-w-[94vw] flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950 max-[500px]:w-full"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-base font-bold text-white">
              ✦
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                AI Coach
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Personalized habit &amp; wellness guidance
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Coach"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-lg text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white"
          >
            ×
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 dark:border-indigo-900/40 dark:bg-indigo-950/30">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
              ✦ Personal guidance
            </p>
            <p className="mt-1.5 text-sm leading-6 text-slate-700 dark:text-slate-300">
              Ask about your goals, meals, sleep, or consistency. Advice is
              tailored to your logged FitTrack data.
            </p>
          </div>

          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Quick Prompts
            </h3>
            <div className="space-y-2">
              {coachPrompts.map((prompt) => (
                <CoachPrompt
                  key={prompt.title}
                  {...prompt}
                  disabled={loading}
                  onSelect={() => void sendQuestion(prompt.title)}
                />
              ))}
            </div>
          </div>

          {loading && (
            <div className="animate-pulse space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              <p>{error}</p>
              {lastQuestion && (
                <button
                  type="button"
                  onClick={() => void sendQuestion(lastQuestion)}
                  className="mt-2 text-xs font-semibold underline"
                >
                  Try again
                </button>
              )}
            </div>
          )}

          {reply && !loading && (
            <div className="space-y-3 rounded-2xl border border-cyan-200/80 bg-cyan-50/50 p-4 dark:border-cyan-900/40 dark:bg-slate-900">
              {lastQuestion && (
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  You: {lastQuestion}
                </p>
              )}
              <p className="whitespace-pre-line text-sm leading-6 text-slate-800 dark:text-slate-200">
                {reply.response}
              </p>

              {(reply.focusArea || reply.action) && (
                <div className="space-y-1.5 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
                  {reply.focusArea && (
                    <p className="text-indigo-600 dark:text-indigo-400">
                      <span className="font-semibold">Focus:</span>{" "}
                      {reply.focusArea}
                    </p>
                  )}
                  {reply.action && (
                    <p className="text-emerald-700 dark:text-emerald-400">
                      <span className="font-semibold">Next Action:</span>{" "}
                      {reply.action}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200 p-4 dark:border-slate-800"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Ask your FitTrack coach..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
            >
              {loading ? "..." : "Ask"}
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-400 dark:text-slate-500">
            General wellness guidance only — not medical advice.
          </p>
        </form>
      </aside>
    </>
  );
}

function CoachPrompt({
  icon,
  title,
  description,
  onSelect,
  disabled,
}: CoachPromptProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition-all hover:border-cyan-200 hover:bg-cyan-50/50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-cyan-900/50 dark:hover:bg-cyan-950/20"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-base dark:bg-slate-800">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </span>
        <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
          {description}
        </span>
      </span>
      <span className="text-sm text-slate-300 dark:text-slate-600">→</span>
    </button>
  );
}
