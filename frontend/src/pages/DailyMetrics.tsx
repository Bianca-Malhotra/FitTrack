import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../services/api";

interface DailyMetric {
  id: number;
  date: string;
  steps: number | null;
  caloriesConsumed: number | null;
  caloriesBurned: number | null;
  waterLiters: number | null;
  sleepHours: number | null;
  workoutCompleted: boolean | null;
  mood: string | null;
  energyLevel: number | null;
}

const getToday = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(
    2,
    "0",
  );
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function DailyMetrics() {
  const queryClient = useQueryClient();
  const [metric, setMetric] =
    useState<DailyMetric | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [steps, setSteps] = useState("");
  const [caloriesConsumed, setCaloriesConsumed] =
    useState("");
  const [caloriesBurned, setCaloriesBurned] =
    useState("");
  const [waterLiters, setWaterLiters] = useState("");
  const [sleepHours, setSleepHours] = useState("");
  const [workoutCompleted, setWorkoutCompleted] =
    useState(false);
  const [mood, setMood] = useState("");
  const [energyLevel, setEnergyLevel] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const today = getToday();

  /*
   * LOAD TODAY'S METRIC
   */

  useEffect(() => {
    const loadTodayMetric = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest<DailyMetric[]>("/api/daily-metrics");

        const todayMetric = data.find(
          (item: DailyMetric) =>
            item.date?.substring(0, 10) === today,
        );

        if (todayMetric) {
          setMetric(todayMetric);

          setSteps(
            todayMetric.steps?.toString() || "",
          );

          setCaloriesConsumed(
            todayMetric.caloriesConsumed?.toString() ||
              "",
          );

          setCaloriesBurned(
            todayMetric.caloriesBurned?.toString() ||
              "",
          );

          setWaterLiters(
            todayMetric.waterLiters?.toString() || "",
          );

          setSleepHours(
            todayMetric.sleepHours?.toString() || "",
          );

          setWorkoutCompleted(
            todayMetric.workoutCompleted ?? false,
          );

          setMood(todayMetric.mood || "");

          setEnergyLevel(
            todayMetric.energyLevel?.toString() || "",
          );
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load today's activity.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadTodayMetric();
  }, [today]);

  /*
   * SAVE TODAY'S METRIC
   */

  const handleSubmit = async (
    event: SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        date: today,

        steps: steps
          ? Number(steps)
          : null,

        caloriesConsumed: caloriesConsumed
          ? Number(caloriesConsumed)
          : null,

        caloriesBurned: caloriesBurned
          ? Number(caloriesBurned)
          : null,

        waterLiters: waterLiters
          ? Number(waterLiters)
          : null,

        sleepHours: sleepHours
          ? Number(sleepHours)
          : null,

        workoutCompleted,

        mood: mood || null,

        energyLevel: energyLevel
          ? Number(energyLevel)
          : null,
      };

      const data = await apiRequest<DailyMetric>("/api/daily-metrics", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setMetric(data);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["dailyMetrics"] }),
        queryClient.invalidateQueries({ queryKey: ["goalProgress"] }),
      ]);

      setMessage(
        "Today's activity has been saved successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save today's activity.",
      );
    } finally {
      setSaving(false);
    }
  };

  /*
   * LOADING
   */

  if (loading) {
    return (
      <div className="ft-page min-h-full">
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />

            <p className="mt-4 text-sm ft-subtle">
              Loading today's activity...
            </p>
          </div>
        </div>

        <style>{styles}</style>
      </div>
    );
  }

  /*
   * PAGE
   */

  return (
    <div className="ft-page min-h-full">
      <div className="px-5 sm:px-8 lg:px-10 py-7 max-w-5xl mx-auto">

        {/* PAGE HEADER */}

        <div className="mb-7">
          <p className="ft-label">
            DAILY TRACKING
          </p>

          <h1 className="text-3xl font-bold tracking-tight mt-2">
            Log your day
          </h1>

          <p className="mt-2 text-sm ft-subtle max-w-2xl">
            Keep your progress simple. Log what you
            actually did today so FitTrack can understand
            your routine.
          </p>

          <p className="mt-3 text-xs font-medium ft-subtle">
            {today}
          </p>
        </div>

        {/* STATUS */}

        {message && (
          <div className="mb-6 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-medium text-emerald-400">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm font-medium text-red-400">
            {error}
          </div>
        )}

        {/* FORM */}

        <form onSubmit={handleSubmit}>
          <div className="ft-card p-6 sm:p-8">

            {/* MOVEMENT */}

            <section className="mb-8">
              <p className="ft-label">
                Movement
              </p>

              <h2 className="text-xl font-bold mt-1">
                Activity & exercise
              </h2>

              <p className="mt-1 text-sm ft-subtle">
                Track your movement and workout for today.
              </p>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">

                <div>
                  <label className="form-label">
                    Steps
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={steps}
                    onChange={(event) =>
                      setSteps(event.target.value)
                    }
                    placeholder="e.g. 8000"
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Calories Burned
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={caloriesBurned}
                    onChange={(event) =>
                      setCaloriesBurned(
                        event.target.value,
                      )
                    }
                    placeholder="e.g. 450"
                    className="form-input"
                  />
                </div>

              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-[var(--ft-border)] bg-slate-500/5 px-4 py-4">

                <div>
                  <p className="text-sm font-semibold">
                    Workout completed
                  </p>

                  <p className="mt-1 text-xs ft-subtle">
                    Did you complete your planned workout
                    today?
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setWorkoutCompleted(
                      (previous) => !previous,
                    )
                  }
                  className={`relative h-7 w-12 rounded-full transition ${
                    workoutCompleted
                      ? "bg-emerald-500"
                      : "bg-slate-400/40"
                  }`}
                  aria-label="Toggle workout completed"
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${
                      workoutCompleted
                        ? "left-6"
                        : "left-1"
                    }`}
                  />
                </button>

              </div>
            </section>

            {/* NUTRITION */}

            <section className="mb-8 border-t border-[var(--ft-border)] pt-8">
              <p className="ft-label">
                Nutrition
              </p>

              <h2 className="text-xl font-bold mt-1">
                Fuel your body
              </h2>

              <p className="mt-1 text-sm ft-subtle">
                Keep an eye on your daily energy intake.
              </p>

              <div className="mt-5">
                <label className="form-label">
                  Calories Consumed
                </label>

                <input
                  type="number"
                  min="0"
                  value={caloriesConsumed}
                  onChange={(event) =>
                    setCaloriesConsumed(
                      event.target.value,
                    )
                  }
                  placeholder="e.g. 2000"
                  className="form-input"
                />
              </div>
            </section>

            {/* RECOVERY */}

            <section className="mb-8 border-t border-[var(--ft-border)] pt-8">
              <p className="ft-label">
                Recovery
              </p>

              <h2 className="text-xl font-bold mt-1">
                Rest & hydration
              </h2>

              <p className="mt-1 text-sm ft-subtle">
                Recovery matters just as much as activity.
              </p>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">

                <div>
                  <label className="form-label">
                    Water
                  </label>

                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={waterLiters}
                      onChange={(event) =>
                        setWaterLiters(
                          event.target.value,
                        )
                      }
                      placeholder="e.g. 2.5"
                      className="form-input pr-16"
                    />

                    <span className="input-unit">
                      liters
                    </span>
                  </div>
                </div>

                <div>
                  <label className="form-label">
                    Sleep
                  </label>

                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="24"
                      step="0.5"
                      value={sleepHours}
                      onChange={(event) =>
                        setSleepHours(
                          event.target.value,
                        )
                      }
                      placeholder="e.g. 8"
                      className="form-input pr-12"
                    />

                    <span className="input-unit">
                      hrs
                    </span>
                  </div>
                </div>

              </div>
            </section>

            {/* MOOD */}

            <section className="mb-8 border-t border-[var(--ft-border)] pt-8">
              <p className="ft-label">
                Wellbeing
              </p>

              <h2 className="text-xl font-bold mt-1">
                How are you feeling?
              </h2>

              <p className="mt-1 text-sm ft-subtle">
                This helps FitTrack understand your overall
                wellbeing.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  "Great",
                  "Good",
                  "Okay",
                  "Low",
                ].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setMood(option)}
                    className={`mood-button ${
                      mood === option
                        ? "mood-button-active"
                        : ""
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </section>

            {/* ENERGY */}

            <section className="mb-8 border-t border-[var(--ft-border)] pt-8">
              <div className="flex items-center justify-between">

                <div>
                  <p className="ft-label">
                    Energy
                  </p>

                  <h2 className="text-xl font-bold mt-1">
                    Energy level
                  </h2>

                  <p className="mt-1 text-sm ft-subtle">
                    Rate your energy from 1 to 10.
                  </p>
                </div>

                <span className="text-3xl font-bold text-emerald-400">
                  {energyLevel || "—"}
                </span>

              </div>

              <input
                type="range"
                min="1"
                max="10"
                value={energyLevel || 5}
                onChange={(event) =>
                  setEnergyLevel(event.target.value)
                }
                className="mt-6 w-full accent-emerald-500"
              />

              <div className="mt-2 flex justify-between text-xs ft-subtle">
                <span>Low energy</span>
                <span>High energy</span>
              </div>
            </section>

            {/* SAVE */}

            <div className="border-t border-[var(--ft-border)] pt-6">
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-cyan-400 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : metric
                    ? "Update Today's Activity"
                    : "Save Today's Activity"}
              </button>
            </div>

          </div>
        </form>

        {/* EXISTING RECORD */}

        {metric && (
          <div className="ft-card mt-5 px-5 py-4">
            <p className="text-sm font-medium">
              Today's activity is already being tracked.
            </p>

            <p className="mt-1 text-xs ft-subtle">
              Saving again will update today's existing
              record rather than creating a duplicate.
            </p>
          </div>
        )}

      </div>

      <style>{styles}</style>
    </div>
  );
}

const styles = `
  :root {
    --ft-bg: #f8fafc;
    --ft-card: #ffffff;
    --ft-border: rgba(15, 23, 42, 0.08);
    --ft-text: #0f172a;
    --ft-muted: #64748b;
  }

  .dark {
    --ft-bg: #020617;
    --ft-card: #0b1220;
    --ft-border: rgba(148, 163, 184, 0.12);
    --ft-text: #f8fafc;
    --ft-muted: #94a3b8;
  }

  .ft-page {
    background: var(--ft-bg);
    color: var(--ft-text);
  }

  .ft-card {
    background: var(--ft-card);
    border: 1px solid var(--ft-border);
    border-radius: 20px;
    box-shadow: 0 10px 35px rgba(15, 23, 42, 0.04);
  }

  .dark .ft-card {
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
  }

  .ft-label {
    font-size: 0.68rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--ft-muted);
  }

  .ft-subtle {
    color: var(--ft-muted);
  }

  .form-label {
    margin-bottom: 8px;
    display: block;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--ft-text);
  }

  .form-input {
    width: 100%;
    border-radius: 12px;
    border: 1px solid var(--ft-border);
    background: rgba(148, 163, 184, 0.05);
    color: var(--ft-text);
    padding: 12px 16px;
    font-size: 0.875rem;
    outline: none;
    transition: all 0.2s ease;
  }

  .form-input::placeholder {
    color: var(--ft-muted);
  }

  .form-input:focus {
    border-color: rgba(34, 211, 238, 0.5);
    box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.08);
  }

  .input-unit {
    position: absolute;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--ft-muted);
  }

  .mood-button {
    border-radius: 12px;
    border: 1px solid var(--ft-border);
    background: rgba(148, 163, 184, 0.04);
    color: var(--ft-muted);
    padding: 12px 16px;
    font-size: 0.875rem;
    font-weight: 600;
    transition: all 0.2s ease;
  }

  .mood-button:hover {
    background: rgba(34, 211, 238, 0.06);
    color: var(--ft-text);
  }

  .mood-button-active {
    border-color: rgba(52, 211, 153, 0.5);
    background: rgba(52, 211, 153, 0.1);
    color: #34d399;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
    }
  }
`;

export default DailyMetrics;