import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import useProfile from "../hooks/useProfile";
import useGoals from "../hooks/useGoals";
import useDailyMetrics from "../hooks/useDailyMetrics";
import { updateProfile } from "../api/dashboardApi";
import {
  apiRequest,
  getMeals,
  getNutritionSummary,
} from "../services/api";

const DEFAULT_TARGETS = {
  steps: 10000,
  water: 3,
  sleep: 8,
  calories: 2000,
};

function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateKey(dateString: string): string {
  return dateString.substring(0, 10);
}

function clampProgress(value: number): number {
  return Math.min(Math.max(value, 0), 100);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(Math.round(value));
}

function getProgress(value: number, target: number): number {
  if (target <= 0) return 0;
  return clampProgress((value / target) * 100);
}

function getMotivationalMessage(
  goal: string | null | undefined,
  completedGoals: number,
  totalGoals: number,
): string {
  if (totalGoals > 0 && completedGoals === totalGoals) {
    return "You have hit every daily goal today. Keep that steady rhythm going.";
  }
  if (goal === "Weight Loss") {
    return "Small, consistent deficits and daily movement add up faster than perfection.";
  }
  if (goal === "Weight Gain") {
    return "Fuel your body consistently and prioritize recovery to build lasting strength.";
  }
  if (goal === "Maintenance") {
    return "Consistency keeps your energy steady and your habits effortless.";
  }
  return "One small win today builds momentum for tomorrow.";
}

export default function Dashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    profile,
    isLoading: profileLoading,
    isError: profileError,
    refetchProfile,
  } = useProfile();

  const {
    goals,
    isLoading: goalsLoading,
    isError: goalsError,
    refetchGoals,
  } = useGoals();

  const {
    dailyMetrics,
    isLoading: metricsLoading,
    isError: metricsError,
    refetchDailyMetrics,
  } = useDailyMetrics();

  const {
    data: nutritionSummary,
    isLoading: nutritionLoading,
    isError: nutritionError,
    refetch: refetchNutrition,
  } = useQuery({
    queryKey: ["nutritionSummary"],
    queryFn: getNutritionSummary,
  });

  const {
    data: meals = [],
    isLoading: mealsLoading,
    isError: mealsError,
    refetch: refetchMeals,
  } = useQuery({
    queryKey: ["meals"],
    queryFn: getMeals,
  });

  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [quickLogType, setQuickLogType] = useState<
    "steps" | "water" | "calories"
  >("steps");
  const [quickLogValue, setQuickLogValue] = useState("");
  const [savingQuickLog, setSavingQuickLog] = useState(false);
  const [quickLogError, setQuickLogError] = useState("");

  const [weightModalOpen, setWeightModalOpen] = useState(false);
  const [weightInput, setWeightInput] = useState("");
  const [savingWeight, setSavingWeight] = useState(false);
  const [weightError, setWeightError] = useState("");

  const today = useMemo(() => toDateKey(new Date()), []);
  const formattedDate = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    [],
  );

  const todayMetric = useMemo(
    () => dailyMetrics.find((m) => getDateKey(m.date) === today),
    [dailyMetrics, today],
  );

  const targets = useMemo(() => {
    const goal = goals[0];
    return {
      steps: goal?.dailyStepGoal ?? DEFAULT_TARGETS.steps,
      water: goal?.dailyWaterGoal ?? DEFAULT_TARGETS.water,
      sleep: goal?.dailySleepGoal ?? DEFAULT_TARGETS.sleep,
      calories: DEFAULT_TARGETS.calories,
      workout: goal?.dailyWorkoutGoal ?? false,
    };
  }, [goals]);

  const steps = todayMetric?.steps ?? 0;
  const water = todayMetric?.waterLiters ?? 0;
  const sleep = todayMetric?.sleepHours ?? 0;
  const caloriesConsumed =
    todayMetric?.caloriesConsumed ?? nutritionSummary?.totalCalories ?? 0;
  const caloriesBurned = todayMetric?.caloriesBurned ?? 0;
  const workoutCompleted = todayMetric?.workoutCompleted === true;

  const weeklyChartData = useMemo(() => {
    const byDate = new Map(
      dailyMetrics.map((m) => [getDateKey(m.date), m]),
    );
    const days: {
      day: string;
      steps: number;
      burned: number;
      logged: boolean;
    }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = toDateKey(d);
      const metric = byDate.get(key);
      days.push({
        day: d.toLocaleDateString(undefined, { weekday: "short" }),
        steps: metric?.steps ?? 0,
        burned: metric?.caloriesBurned ?? 0,
        logged: Boolean(metric),
      });
    }
    return days;
  }, [dailyMetrics]);

  const momentum = useMemo(() => {
    const loggedDates = new Set(
      dailyMetrics.map((m) => getDateKey(m.date)),
    );

    const last7Logged = weeklyChartData.filter((d) => d.logged).length;
    const consistencyScore = Math.round((last7Logged / 7) * 100);

    let streak = 0;
    const cursor = new Date();
    if (!loggedDates.has(toDateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (loggedDates.has(toDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const dailyChecks = [
      { label: "Steps", done: steps >= targets.steps },
      { label: "Water", done: water >= targets.water },
      { label: "Sleep", done: sleep >= targets.sleep },
      { label: "Workout", done: workoutCompleted },
    ];
    const completedGoals = dailyChecks.filter((c) => c.done).length;

    const milestones: string[] = [];
    if (dailyMetrics.length > 0) milestones.push("First check-in logged");
    if (streak >= 3) milestones.push(`${streak}-day tracking streak`);
    if (completedGoals === dailyChecks.length) {
      milestones.push("All daily goals complete");
    } else if (completedGoals > 0) {
      milestones.push(`${completedGoals} daily goal${completedGoals > 1 ? "s" : ""} hit today`);
    }

    return {
      streak,
      last7Logged,
      consistencyScore,
      dailyChecks,
      completedGoals,
      totalGoals: dailyChecks.length,
      milestones,
    };
  }, [dailyMetrics, weeklyChartData, steps, water, sleep, workoutCompleted, targets]);

  const weightJourney = useMemo(() => {
    if (!profile) return null;
    const start = profile.startingWeight;
    const current = profile.weight;
    const target = profile.targetWeight;

    const valid = (v: number | null | undefined): v is number =>
      typeof v === "number" && Number.isFinite(v) && v >= 20 && v <= 350;

    if (!valid(start) || !valid(current) || !valid(target)) {
      return {
        start,
        current,
        target,
        progress: null as number | null,
        remainingLabel: "Add starting, current, and target weights in Profile.",
      };
    }

    const totalDelta = target - start;
    let progress: number;
    if (Math.abs(totalDelta) < 0.05) {
      progress = Math.abs(current - target) < 0.05 ? 100 : 0;
    } else if (totalDelta < 0) {
      progress = clampProgress(((start - current) / (start - target)) * 100);
    } else {
      progress = clampProgress(((current - start) / (target - start)) * 100);
    }

    const diff = current - target;
    const remainingLabel =
      Math.abs(diff) < 0.05
        ? "Target weight reached"
        : diff > 0
          ? `${diff.toFixed(1)} kg above target`
          : `${Math.abs(diff).toFixed(1)} kg below target`;

    return {
      start,
      current,
      target,
      progress: Math.round(progress * 10) / 10,
      remainingLabel,
    };
  }, [profile]);

  const recentMeals = useMemo(() => {
    return [...meals]
      .sort((a, b) => b.mealDate.localeCompare(a.mealDate) || b.id - a.id)
      .slice(0, 3);
  }, [meals]);

  const openCoach = () => {
    window.dispatchEvent(new CustomEvent("fittrack:open-coach"));
  };

  const openQuickLog = (type: "steps" | "water" | "calories") => {
    setQuickLogType(type);
    setQuickLogValue("");
    setQuickLogError("");
    setQuickLogOpen(true);
  };

  const handleSaveQuickLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(quickLogValue);
    if (!Number.isFinite(numeric) || numeric < 0) {
      setQuickLogError("Please enter a valid non-negative number.");
      return;
    }

    setSavingQuickLog(true);
    setQuickLogError("");

    const payload = {
      date: today,
      steps: quickLogType === "steps" ? Math.round(numeric) : todayMetric?.steps ?? null,
      caloriesConsumed:
        quickLogType === "calories"
          ? Math.round(numeric)
          : todayMetric?.caloriesConsumed ?? null,
      caloriesBurned: todayMetric?.caloriesBurned ?? null,
      waterLiters:
        quickLogType === "water" ? numeric : todayMetric?.waterLiters ?? null,
      sleepHours: todayMetric?.sleepHours ?? null,
      workoutCompleted: todayMetric?.workoutCompleted ?? false,
      mood: todayMetric?.mood ?? null,
      energyLevel: todayMetric?.energyLevel ?? null,
    };

    try {
      await apiRequest("/api/daily-metrics", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await queryClient.invalidateQueries({ queryKey: ["dailyMetrics"] });
      setQuickLogOpen(false);
    } catch (err) {
      setQuickLogError(
        err instanceof Error ? err.message : "Failed to save metric.",
      );
    } finally {
      setSavingQuickLog(false);
    }
  };

  const openWeightModal = () => {
    setWeightInput(profile?.weight != null ? String(profile.weight) : "");
    setWeightError("");
    setWeightModalOpen(true);
  };

  const handleSaveWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const numeric = Number(weightInput);
    if (!Number.isFinite(numeric) || numeric < 20 || numeric > 350) {
      setWeightError("Weight must be between 20 and 350 kg.");
      return;
    }

    setSavingWeight(true);
    setWeightError("");
    try {
      const updated = await updateProfile({
        ...profile,
        weight: numeric,
      });
      queryClient.setQueryData(["profile"], updated);
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      setWeightModalOpen(false);
    } catch (err) {
      setWeightError(
        err instanceof Error ? err.message : "Failed to update weight.",
      );
    } finally {
      setSavingWeight(false);
    }
  };

  const loading =
    profileLoading ||
    goalsLoading ||
    metricsLoading ||
    nutritionLoading ||
    mealsLoading;

  const hasError =
    profileError ||
    goalsError ||
    metricsError ||
    nutritionError ||
    mealsError;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 px-5 py-8 dark:bg-slate-950 sm:px-8">
        <div className="mx-auto max-w-7xl animate-pulse space-y-6">
          <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-900" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-32 rounded-2xl bg-slate-200 dark:bg-slate-900"
              />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-900" />
            <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-900" />
          </div>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="min-h-screen bg-slate-50 px-5 py-10 dark:bg-slate-950 sm:px-8">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-6 dark:border-red-900/50 dark:bg-slate-900">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Unable to load your dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Please check that the FitTrack backend is running and try again.
          </p>
          <button
            type="button"
            onClick={() => {
              void refetchProfile();
              void refetchGoals();
              void refetchDailyMetrics();
              void refetchNutrition();
              void refetchMeals();
            }}
            className="mt-5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const firstName = profile?.name?.trim().split(/\s+/)[0] || "there";
  const motivationalMessage = getMotivationalMessage(
    profile?.fitnessGoal,
    momentum.completedGoals,
    momentum.totalGoals,
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* A. Welcome Section */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white via-indigo-50/40 to-emerald-50/40 p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-indigo-950/35 dark:to-slate-900">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
                  {formattedDate}
                </span>
                {profile?.fitnessGoal && (
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                    Goal: {profile.fitnessGoal}
                  </span>
                )}
              </div>

              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Welcome back,{" "}
                <span className="bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                  {firstName}
                </span>
              </h1>

              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                {motivationalMessage}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => navigate("/metrics")}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Record Metrics
              </button>
              <button
                type="button"
                onClick={openCoach}
                className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:opacity-95"
              >
                ✦ Open AI Coach
              </button>
            </div>
          </div>
        </section>

        {/* B. Daily Activity Cards */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Today&apos;s Activity
            </h2>
            {!todayMetric && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                No daily check-in logged yet today
              </span>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <ActivityCard
              label="Steps Taken"
              value={formatNumber(steps)}
              subtitle={`${formatNumber(targets.steps)} step goal`}
              progress={getProgress(steps, targets.steps)}
              accent="mint"
            />
            <ActivityCard
              label="Water Intake"
              value={`${water.toFixed(1)} L`}
              subtitle={`${targets.water.toFixed(1)} L daily goal`}
              progress={getProgress(water, targets.water)}
              accent="cyan"
            />
            <ActivityCard
              label="Sleep Duration"
              value={`${sleep.toFixed(1)} h`}
              subtitle={`${targets.sleep.toFixed(1)} h recovery goal`}
              progress={getProgress(sleep, targets.sleep)}
              accent="purple"
            />
            <ActivityCard
              label="Calories Consumed"
              value={`${formatNumber(caloriesConsumed)} kcal`}
              subtitle={`${formatNumber(targets.calories)} kcal reference`}
              progress={getProgress(caloriesConsumed, targets.calories)}
              accent="coral"
            />
            <ActivityCard
              label="Calories Burned"
              value={`${formatNumber(caloriesBurned)} kcal`}
              subtitle={todayMetric ? "Logged today" : "Not logged yet"}
              progress={caloriesBurned > 0 ? clampProgress((caloriesBurned / 500) * 100) : 0}
              accent="coral"
            />
            <ActivityCard
              label="Workout Status"
              value={workoutCompleted ? "Completed" : "Not yet"}
              subtitle={
                targets.workout
                  ? "Daily workout goal active"
                  : "Optional daily check-in"
              }
              progress={workoutCompleted ? 100 : 0}
              accent="indigo"
            />
          </div>
        </section>

        {/* C. Weight Progress & F. Momentum and Consistency */}
        <section className="grid gap-6 lg:grid-cols-2">
          {/* C. Weight Progress */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
                  Weight Progress
                </p>
                <h2 className="mt-1 text-xl font-bold">Body Journey</h2>
              </div>
              <button
                type="button"
                onClick={openWeightModal}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Update Weight
              </button>
            </div>

            {weightJourney ? (
              <>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Starting
                    </p>
                    <p className="mt-1 text-lg font-bold">
                      {typeof weightJourney.start === "number"
                        ? `${weightJourney.start.toFixed(1)} kg`
                        : "Not set"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-cyan-200/70 bg-cyan-50/50 p-3.5 dark:border-cyan-500/30 dark:bg-cyan-950/20">
                    <p className="text-xs text-cyan-700 dark:text-cyan-400">
                      Current
                    </p>
                    <p className="mt-1 text-lg font-bold">
                      {typeof weightJourney.current === "number"
                        ? `${weightJourney.current.toFixed(1)} kg`
                        : "Not set"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Target
                    </p>
                    <p className="mt-1 text-lg font-bold">
                      {typeof weightJourney.target === "number"
                        ? `${weightJourney.target.toFixed(1)} kg`
                        : "Not set"}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {weightJourney.remainingLabel}
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {weightJourney.progress === null
                        ? "—"
                        : `${Math.round(weightJourney.progress)}%`}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                      style={{ width: `${weightJourney.progress ?? 0}%` }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                Complete your{" "}
                <Link to="/profile" className="text-cyan-500 underline">
                  profile
                </Link>{" "}
                to track your weight progress.
              </p>
            )}
          </div>

          {/* F. Momentum and Consistency */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-rose-500 dark:text-rose-400">
                  Momentum &amp; Consistency
                </p>
                <h2 className="mt-1 text-xl font-bold">Habit Rhythm</h2>
              </div>
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                {momentum.streak} day streak
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Consistency
                </p>
                <p className="mt-1 text-xl font-bold text-rose-500 dark:text-rose-400">
                  {momentum.consistencyScore}%
                </p>
                <p className="text-[11px] text-slate-400">
                  {momentum.last7Logged}/7 days
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daily Goals
                </p>
                <p className="mt-1 text-xl font-bold text-emerald-500 dark:text-emerald-400">
                  {momentum.completedGoals}/{momentum.totalGoals}
                </p>
                <p className="text-[11px] text-slate-400">Completed</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-950/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Streak
                </p>
                <p className="mt-1 text-xl font-bold text-indigo-500 dark:text-indigo-400">
                  {momentum.streak}d
                </p>
                <p className="text-[11px] text-slate-400">Active days</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {momentum.dailyChecks.map((item) => (
                <span
                  key={item.label}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    item.done
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {item.done ? "✓" : "○"} {item.label}
                </span>
              ))}
            </div>

            {momentum.milestones.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Milestones: {momentum.milestones.join(" · ")}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* D. Weekly Activity (Recharts) */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Weekly Activity
              </p>
              <h2 className="mt-1 text-xl font-bold">
                7-Day Steps &amp; Calories Burned
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Activity consistency: {momentum.last7Logged} of 7 days logged
            </span>
          </div>

          {dailyMetrics.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                No activity data logged yet.
              </p>
              <button
                type="button"
                onClick={() => navigate("/metrics")}
                className="mt-3 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Log your first day
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div className="h-64">
                <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Steps (last 7 days)
                </p>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart data={weeklyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#1e293b",
                        borderRadius: "12px",
                        color: "#f8fafc",
                      }}
                    />
                    <Bar dataKey="steps" fill="#34d399" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="h-64">
                <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Calories Burned Trend (kcal)
                </p>
                <ResponsiveContainer width="100%" height="90%">
                  <AreaChart data={weeklyChartData}>
                    <defs>
                      <linearGradient id="burnGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#fb7185" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#fb7185" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#1e293b",
                        borderRadius: "12px",
                        color: "#f8fafc",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="burned"
                      stroke="#fb7185"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#burnGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>

        {/* E. Nutrition Overview & G. Quick Actions */}
        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* E. Nutrition Overview */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  Nutrition Overview
                </p>
                <h2 className="mt-1 text-xl font-bold">
                  Today&apos;s Intake &amp; Recent Meals
                </h2>
              </div>
              <Link
                to="/nutrition"
                className="text-xs font-semibold text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
              >
                Open Nutrition →
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">Calories</p>
                <p className="mt-1 text-lg font-bold">
                  {formatNumber(nutritionSummary?.totalCalories ?? 0)} kcal
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">Protein</p>
                <p className="mt-1 text-lg font-bold text-emerald-500">
                  {(nutritionSummary?.totalProtein ?? 0).toFixed(1)} g
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">Carbs</p>
                <p className="mt-1 text-lg font-bold text-cyan-500">
                  {(nutritionSummary?.totalCarbs ?? 0).toFixed(1)} g
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60">
                <p className="text-xs text-slate-500 dark:text-slate-400">Fats</p>
                <p className="mt-1 text-lg font-bold text-violet-500">
                  {(nutritionSummary?.totalFat ?? 0).toFixed(1)} g
                </p>
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Recent Meals
              </p>
              {recentMeals.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 px-4 py-5 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  No meals logged yet.{" "}
                  <Link to="/nutrition" className="font-semibold text-cyan-500 underline">
                    Log a meal
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {recentMeals.map((meal) => (
                    <div
                      key={meal.id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 dark:bg-slate-950/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {meal.mealName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {meal.mealType} · {meal.mealDate}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-cyan-600 dark:text-cyan-400">
                        {meal.calories} kcal
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* G. Quick Actions */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Quick Actions
            </p>
            <h2 className="mt-1 text-xl font-bold">Shortcuts</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Jump straight to logging or reviewing your progress.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <QuickActionButton
                label="Log a Meal"
                hint="Nutrition"
                onClick={() => navigate("/nutrition")}
              />
              <QuickActionButton
                label="Record Metrics"
                hint="Full entry"
                onClick={() => navigate("/metrics")}
              />
              <QuickActionButton
                label="Update Weight"
                hint="Quick edit"
                onClick={openWeightModal}
              />
              <QuickActionButton
                label="View Progress"
                hint="Weekly insights"
                onClick={() => navigate("/progress")}
              />
              <QuickActionButton
                label="Quick Log Steps"
                hint="Today"
                onClick={() => openQuickLog("steps")}
              />
              <QuickActionButton
                label="Quick Log Water"
                hint="Today"
                onClick={() => openQuickLog("water")}
              />
            </div>

            <button
              type="button"
              onClick={openCoach}
              className="mt-4 w-full rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:opacity-95"
            >
              ✦ Ask FitTrack AI Coach
            </button>
          </div>
        </section>
      </div>

      {/* Quick Log Modal */}
      {quickLogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveQuickLog}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-lg font-bold">
              Update today&apos;s {quickLogType}
            </h2>
            <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {quickLogType === "steps"
                ? "Steps"
                : quickLogType === "water"
                  ? "Water (liters)"
                  : "Calories consumed (kcal)"}
            </label>
            <input
              type="number"
              min="0"
              step={quickLogType === "water" ? "0.1" : "1"}
              value={quickLogValue}
              onChange={(e) => setQuickLogValue(e.target.value)}
              placeholder={quickLogType === "water" ? "e.g. 2.5" : "e.g. 5000"}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950"
            />
            {quickLogError && (
              <p className="mt-3 text-sm text-red-500">{quickLogError}</p>
            )}
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setQuickLogOpen(false)}
                className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingQuickLog}
                className="flex-1 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-60"
              >
                {savingQuickLog ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Update Weight Modal */}
      {weightModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveWeight}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-lg font-bold">Update Current Weight</h2>
            <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Current Weight (kg)
            </label>
            <input
              type="number"
              min="20"
              max="350"
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="20 – 350 kg"
              className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-400 dark:border-slate-700 dark:bg-slate-950"
            />
            {weightError && (
              <p className="mt-3 text-sm text-red-500">{weightError}</p>
            )}
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setWeightModalOpen(false)}
                className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingWeight}
                className="flex-1 rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-60"
              >
                {savingWeight ? "Saving..." : "Save Weight"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const ACCENT_MAP = {
  mint: "bg-emerald-400",
  cyan: "bg-cyan-400",
  purple: "bg-purple-400",
  coral: "bg-rose-400",
  indigo: "bg-indigo-400",
} as const;

function ActivityCard({
  label,
  value,
  subtitle,
  progress,
  accent,
}: {
  label: string;
  value: string;
  subtitle: string;
  progress: number;
  accent: keyof typeof ACCENT_MAP;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <span className="text-xs font-bold text-slate-400">
          {Math.round(progress)}%
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${ACCENT_MAP[accent]}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        {subtitle}
      </p>
    </div>
  );
}

function QuickActionButton({
  label,
  hint,
  onClick,
}: {
  label: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-950/25"
    >
      <span className="text-sm font-semibold text-slate-900 dark:text-white">
        {label}
      </span>
      <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
        {hint}
      </span>
    </button>
  );
}
