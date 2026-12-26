
import { useState } from "react";
import type { FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "../services/api";
import { getGoals } from "../api/dashboardApi";
import type { Goal } from "../types/dashboard";

interface GoalProgress {
  current: number | null;
  target: number | null;
  progress: number;
  completed: boolean;
}

interface GoalProgressResponse {
  steps?: GoalProgress;
  water?: GoalProgress;
  sleep?: GoalProgress;
  workout?: GoalProgress;
}

interface SaveGoalRequest {
  dailyStepGoal: number | null;
  dailyWaterGoal: number | null;
  dailySleepGoal: number | null;
  dailyWorkoutGoal: boolean;
}

const saveGoals = (goal: SaveGoalRequest): Promise<Goal> => {
  return apiRequest<Goal>("/api/goals", {
    method: "POST",
    body: JSON.stringify(goal),
  });
};

const getGoalProgress = (): Promise<GoalProgressResponse> => {
  return apiRequest<GoalProgressResponse>("/api/goal-progress");
};

const formatValue = (
  value: number | null | undefined,
  unit: string,
) => {
  if (value === null || value === undefined) {
    return "—";
  }

  return `${Number.isInteger(value) ? value : value.toFixed(1)} ${unit}`;
};

export default function Goals() {
  const queryClient = useQueryClient();

  const goalsQuery = useQuery({
    queryKey: ["goals"],
    queryFn: getGoals,
  });

  const progressQuery = useQuery({
    queryKey: ["goalProgress"],
    queryFn: getGoalProgress,
  });

  const goal: Goal | null = goalsQuery.data?.[0] ?? null;

  const [stepGoal, setStepGoal] = useState("");
  const [waterGoal, setWaterGoal] = useState("");
  const [sleepGoal, setSleepGoal] = useState("");
  const [workoutGoal, setWorkoutGoal] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const progress = progressQuery.data;

  const openEditGoals = (currentGoal: Goal | null) => {
    if (!currentGoal) return;

    setStepGoal(
      currentGoal.dailyStepGoal !== null
        ? String(currentGoal.dailyStepGoal)
        : "",
    );

    setWaterGoal(
      currentGoal.dailyWaterGoal !== null
        ? String(currentGoal.dailyWaterGoal)
        : "",
    );

    setSleepGoal(
      currentGoal.dailySleepGoal !== null
        ? String(currentGoal.dailySleepGoal)
        : "",
    );

    setWorkoutGoal(Boolean(currentGoal.dailyWorkoutGoal));
    setSaveError("");
    setIsEditing(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaveError("");
    setIsSaving(true);

    try {
      await saveGoals({
        dailyStepGoal: stepGoal ? Number(stepGoal) : null,
        dailyWaterGoal: waterGoal ? Number(waterGoal) : null,
        dailySleepGoal: sleepGoal ? Number(sleepGoal) : null,
        dailyWorkoutGoal: workoutGoal,
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["goals"] }),
        queryClient.invalidateQueries({ queryKey: ["goalProgress"] }),
      ]);

      setIsEditing(false);
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Failed to save goals",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (goalsQuery.isLoading || progressQuery.isLoading) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-slate-50 px-6 py-10 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (goalsQuery.isError || progressQuery.isError) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-slate-50 px-6 py-10 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300">
            Unable to load your goals right now.
            <button
              type="button"
              onClick={() => {
                void goalsQuery.refetch();
                void progressQuery.refetch();
              }}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const goalCards = [
    {
      key: "steps",
      title: "Daily Steps",
      icon: "🚶",
      current: progress?.steps?.current ?? null,
      target: progress?.steps?.target ?? goal?.dailyStepGoal ?? null,
      progress: progress?.steps?.progress ?? 0,
      completed: progress?.steps?.completed ?? false,
      unit: "steps",
    },
    {
      key: "water",
      title: "Daily Water",
      icon: "💧",
      current: progress?.water?.current ?? null,
      target: progress?.water?.target ?? goal?.dailyWaterGoal ?? null,
      progress: progress?.water?.progress ?? 0,
      completed: progress?.water?.completed ?? false,
      unit: "L",
    },
    {
      key: "sleep",
      title: "Daily Sleep",
      icon: "🌙",
      current: progress?.sleep?.current ?? null,
      target: progress?.sleep?.target ?? goal?.dailySleepGoal ?? null,
      progress: progress?.sleep?.progress ?? 0,
      completed: progress?.sleep?.completed ?? false,
      unit: "hrs",
    },
    {
      key: "workout",
      title: "Daily Workout",
      icon: "🏃",
      current: progress?.workout?.current ?? null,
      target: progress?.workout?.target ?? 1,
      progress: progress?.workout?.progress ?? 0,
      completed: progress?.workout?.completed ?? false,
      unit: "",
    },
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 px-4 py-6 sm:px-6 lg:px-8 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400">
              Goals
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              What are you working toward?
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              Set realistic daily targets and use today's progress to stay
              consistent.
            </p>
          </div>

          {goal && !isEditing && (
            <button
              type="button"
              onClick={() => openEditGoals(goal)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Edit Goals
            </button>
          )}
        </div>

        {!goal || isEditing ? (
          <form
            onSubmit={handleSave}
            className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {goal ? "Update your daily goals" : "Set your daily goals"}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Keep these achievable. You can change them whenever your
                routine changes.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Daily steps
                </span>
                <input
                  type="number"
                  min="1"
                  value={stepGoal}
                  onChange={(event) => setStepGoal(event.target.value)}
                  placeholder="8000"
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Daily water
                </span>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={waterGoal}
                  onChange={(event) => setWaterGoal(event.target.value)}
                  placeholder="3"
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Daily sleep
                </span>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={sleepGoal}
                  onChange={(event) => setSleepGoal(event.target.value)}
                  placeholder="8"
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </label>

              <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
                <input
                  type="checkbox"
                  checked={workoutGoal}
                  onChange={(event) => setWorkoutGoal(event.target.checked)}
                  className="h-4 w-4 accent-cyan-500"
                />
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Workout today
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Include workout completion in your daily goals.
                  </p>
                </div>
              </label>
            </div>

            {saveError && (
              <p className="mt-4 text-sm text-red-600 dark:text-red-400">
                {saveError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              {goal && (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              >
                {isSaving ? "Saving..." : "Save Goals"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <section className="mt-8">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Today's progress
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  See how today's activity compares with your targets.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {goalCards.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg dark:bg-slate-800">
                          {item.icon}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900 dark:text-white">
                            {item.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {item.completed ? "Goal completed" : "Today's progress"}
                          </p>
                        </div>
                      </div>

                      {item.completed && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                          Done
                        </span>
                      )}
                    </div>

                    <div className="mt-6 flex items-end justify-between">
                      <div>
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">
                          {item.key === "workout"
                            ? item.completed
                              ? "Completed"
                              : "Not done"
                            : formatValue(item.current, item.unit)}
                        </p>
                        {item.key !== "workout" && item.target !== null && (
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Target: {formatValue(item.target, item.unit)}
                          </p>
                        )}
                      </div>
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {Math.round(item.progress)}%
                      </span>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          item.completed ? "bg-emerald-500" : "bg-cyan-500"
                        }`}
                        style={{
                          width: `${Math.min(Math.max(item.progress, 0), 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Your daily targets
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    These are the goals you're currently working toward.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openEditGoals(goal)}
                  className="self-start rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Adjust
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Steps</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {formatValue(goal.dailyStepGoal, "steps")}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Water</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {formatValue(goal.dailyWaterGoal, "L")}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Sleep</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {formatValue(goal.dailySleepGoal, "hrs")}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Workout</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {goal.dailyWorkoutGoal ? "Yes" : "No"}
                  </p>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
