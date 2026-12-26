
import { useMemo } from "react";
import useDailyMetrics from "../hooks/useDailyMetrics";
import useGoals from "../hooks/useGoals";

interface Metric {
  date: string;
  steps?: number | null;
  sleepHours?: number | null;
  waterLiters?: number | null;
  workoutCompleted?: boolean | null;
  mood?: string | null;
}

const getLocalDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getWeekDates = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const monday = new Date(today);
  const day = monday.getDay();
  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
};

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-IN").format(value);

const average = (values: number[]) => {
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
};

const validNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

export default function Progress() {
  const {
    dailyMetrics,
    isLoading: metricsLoading,
    isError: metricsError,
    error: metricsErrorDetails,
    refetchDailyMetrics,
  } = useDailyMetrics();

  const {
    goals,
    isLoading: goalsLoading,
    isError: goalsError,
    error: goalsErrorDetails,
  } = useGoals();

  const weekDates = useMemo(() => getWeekDates(), []);

  const todayKey = getLocalDateKey(new Date());

  const targets = useMemo(() => ({
    steps: goals[0]?.dailyStepGoal ?? 10000,
    water: goals[0]?.dailyWaterGoal ?? 3,
    sleep: goals[0]?.dailySleepGoal ?? 8,
  }), [goals]);

  const weeklyData = useMemo(() => {
    const metrics = dailyMetrics as Metric[];

    return weekDates.map((date) => {
      const dateKey = getLocalDateKey(date);

      const metric = metrics.find(
        (item) => item.date?.substring(0, 10) === dateKey
      );

      return {
        date,
        dateKey,
        day: date.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        metric,
        isFuture: dateKey > todayKey,
        steps: validNumber(metric?.steps) ? metric.steps : null,
        sleep: validNumber(metric?.sleepHours) ? metric.sleepHours : null,
        water: validNumber(metric?.waterLiters) ? metric.waterLiters : null,
        workout: metric?.workoutCompleted === true,
        mood: metric?.mood ?? null,
      };
    });
  }, [dailyMetrics, weekDates, todayKey]);

  const recordedDays = weeklyData.filter((day) => day.metric);

  const elapsedDays = weeklyData.filter(
    (day) => !day.isFuture
  ).length;

  const averageSteps = average(
    recordedDays
      .map((day) => day.steps)
      .filter(validNumber)
  );

  const averageSleep = average(
    recordedDays
      .map((day) => day.sleep)
      .filter(validNumber)
  );

  const averageWater = average(
    recordedDays
      .map((day) => day.water)
      .filter(validNumber)
  );

  const workoutDays = recordedDays.filter(
    (day) => day.workout
  ).length;

  const consistencyScore =
    elapsedDays > 0
      ? Math.round((recordedDays.length / elapsedDays) * 100)
      : 0;

  const maxSteps = Math.max(
    1,
    ...weeklyData.map((day) => day.steps ?? 0)
  );

  const wins = useMemo(() => {
    const result: {
      title: string;
      description: string;
      icon: string;
    }[] = [];

    if (recordedDays.length === 0) return result;

    if (workoutDays > 0) {
      result.push({
        title: `You completed ${workoutDays} workout ${workoutDays === 1 ? "day" : "days"}`,
        description: "Every workout you complete is another step toward building a sustainable routine.",
        icon: "🏃",
      });
    }

    const waterGoalDays = recordedDays.filter(
      (day) => day.water !== null && day.water >= targets.water
    ).length;

    if (waterGoalDays > 0) {
      result.push({
        title: `You reached your water goal ${waterGoalDays} ${waterGoalDays === 1 ? "time" : "times"}`,
        description: "Your hydration efforts are adding up. Keep building on them.",
        icon: "💧",
      });
    }

    const sleepGoalDays = recordedDays.filter(
      (day) => day.sleep !== null && day.sleep >= targets.sleep
    ).length;

    if (sleepGoalDays > 0) {
      result.push({
        title: `You met your sleep goal ${sleepGoalDays} ${sleepGoalDays === 1 ? "night" : "nights"}`,
        description: "Consistent recovery is an important part of your progress.",
        icon: "🌙",
      });
    }

    if (recordedDays.length >= 3) {
      result.push({
        title: `${recordedDays.length} days of activity recorded`,
        description: "You're creating a useful record of your habits and progress.",
        icon: "📈",
      });
    }

    return result;
  }, [recordedDays, workoutDays, targets.water, targets.sleep]);

  const insights = useMemo(() => {
    const result: {
      title: string;
      description: string;
      icon: string;
      color: string;
    }[] = [];

    if (averageSteps !== null) {
      result.push({
        title: "Movement",
        description:
          averageSteps >= targets.steps
            ? "Your average daily steps are meeting your movement target. Keep it sustainable."
            : `Your average is ${formatNumber(Math.round(averageSteps))} steps. Gradually work toward your ${formatNumber(targets.steps)}-step target.`,
        icon: "👣",
        color: "cyan",
      });
    }

    if (averageSleep !== null) {
      result.push({
        title: "Recovery",
        description:
          averageSleep >= targets.sleep
            ? "Your recorded average sleep is meeting your target. Keep protecting your recovery time."
            : "Your recorded sleep is below your target. A consistent sleep schedule may help.",
        icon: "🌙",
        color: "emerald",
      });
    }

    if (averageWater !== null) {
      result.push({
        title: "Hydration",
        description:
          averageWater >= targets.water
            ? "Your average water intake is meeting your saved target."
            : "There is room to improve your hydration gradually throughout the day.",
        icon: "💧",
        color: "amber",
      });
    }

    return result;
  }, [averageSteps, averageSleep, averageWater, targets]);

  if (metricsLoading || goalsLoading) {
    return (
      <div className="max-w-7xl mx-auto p-6 sm:p-8">
        <div className="animate-pulse space-y-5">
          <div className="h-8 w-64 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-96 max-w-full rounded bg-slate-200 dark:bg-slate-800" />
          <div className="grid gap-5 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-52 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (metricsError || goalsError) {
    const error = metricsError
      ? metricsErrorDetails
      : goalsErrorDetails;

    return (
      <div className="max-w-3xl mx-auto p-8">
        <div className="ft-card p-7">
          <h2 className="text-xl font-bold">
            We couldn't load your progress.
          </h2>
          <p className="ft-subtle mt-2 text-sm">
            {error instanceof Error
              ? error.message
              : "Please check your connection and try again."}
          </p>
          <button
            onClick={() => refetchDailyMetrics()}
            className="mt-5 rounded-xl bg-cyan-500 px-5 py-2.5 font-semibold text-slate-950"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-5 sm:p-8 lg:p-10">
      <section>
        <p className="ft-label">Your journey</p>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-2">
          Progress & Insights
        </h2>
        <p className="ft-subtle mt-3 max-w-2xl leading-7">
          Progress isn't just about a final number. It's about
          the patterns you're building along the way.
        </p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-8">
        <div className="ft-card p-6">
          <p className="ft-label">Consistency</p>
          <h3 className="text-lg font-bold mt-1">Your momentum</h3>

          <div className="flex items-center gap-6 mt-7">
            <div className="relative w-28 h-28 shrink-0">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle
                  cx="60" cy="60" r="48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-200 dark:text-slate-800"
                />
                <circle
                  cx="60" cy="60" r="48"
                  fill="none"
                  stroke="url(#progressGradient)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${consistencyScore * 3.016} 301.6`}
                />
                <defs>
                  <linearGradient id="progressGradient">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold">{consistencyScore}</span>
                <span className="text-[10px] ft-subtle">score</span>
              </div>
            </div>

            <div>
              <p className="font-semibold">
                {recordedDays.length > 0
                  ? "You're building momentum."
                  : "Your journey starts here."}
              </p>
              <p className="text-sm ft-subtle leading-6 mt-2">
                {recordedDays.length} of {elapsedDays} elapsed days logged this week.
                Showing up consistently matters more than perfection.
              </p>
            </div>
          </div>
        </div>

        <div className="ft-card p-6">
          <p className="ft-label">Movement</p>
          <h3 className="text-lg font-bold mt-1">Average daily steps</h3>
          <div className="flex items-end gap-2 mt-7">
            <span className="text-4xl font-bold">
              {averageSteps !== null
                ? formatNumber(Math.round(averageSteps))
                : "—"}
            </span>
            <span className="text-sm ft-subtle mb-1">steps</span>
          </div>
          <p className="text-sm ft-subtle mt-3">
            Daily target: {formatNumber(targets.steps)} steps
          </p>

          <div className="mt-6 flex items-end gap-2 h-20">
            {weeklyData.map((day) => (
              <div key={day.dateKey} className="flex-1 h-full flex flex-col justify-end gap-2">
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-cyan-400/40 to-cyan-400"
                  style={{
                    height: `${((day.steps ?? 0) / maxSteps) * 100}%`,
                    minHeight: day.steps !== null ? "3px" : "0",
                  }}
                  title={
                    day.steps !== null
                      ? `${formatNumber(day.steps)} steps`
                      : "Not logged"
                  }
                />
                <span className="text-[10px] ft-subtle text-center">{day.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="ft-card p-6">
          <p className="ft-label">Recovery</p>
          <h3 className="text-lg font-bold mt-1">Your recovery picture</h3>
          <div className="grid grid-cols-2 gap-4 mt-7">
            <div>
              <p className="text-xs ft-subtle">Average sleep</p>
              <p className="text-2xl font-bold mt-1">
                {averageSleep !== null ? averageSleep.toFixed(1) : "—"}
                <span className="text-xs ft-subtle ml-1">hrs</span>
              </p>
            </div>
            <div>
              <p className="text-xs ft-subtle">Average water</p>
              <p className="text-2xl font-bold mt-1">
                {averageWater !== null ? averageWater.toFixed(1) : "—"}
                <span className="text-xs ft-subtle ml-1">L</span>
              </p>
            </div>
          </div>
          <div className="mt-6 p-3 rounded-xl bg-emerald-400/5 border border-emerald-400/10">
            <p className="text-xs leading-5">
              {averageSleep === null && averageWater === null
                ? "Log your sleep and water intake to understand your recovery patterns."
                : "Your recovery summary is calculated from your recorded data."}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5">
          <p className="ft-label">This week</p>
          <h3 className="text-xl font-bold mt-1">Your daily rhythm</h3>
          <p className="text-sm ft-subtle mt-2">
            Look for patterns, not perfection.
          </p>
        </div>

        <div className="ft-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  {["Day", "Steps", "Sleep", "Water", "Workout", "Mood"].map((heading) => (
                    <th key={heading} className="text-left px-6 py-4 text-xs ft-subtle font-semibold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeklyData.map((day) => (
                  <tr key={day.dateKey} className="border-b border-slate-200/60 dark:border-slate-800/60 last:border-0">
                    <td className="px-6 py-4 text-sm font-semibold">
                      {day.day}
                      {day.dateKey === todayKey ? " · Today" : ""}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {day.steps !== null ? formatNumber(day.steps) : "Not logged"}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {day.sleep !== null ? `${day.sleep}h` : "—"}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {day.water !== null ? `${day.water}L` : "—"}
                    </td>
                    <td className="px-6 py-4">
                      {day.metric ? (
                        <span className={`text-xs font-semibold ${day.workout ? "text-emerald-400" : "ft-subtle"}`}>
                          {day.workout ? "✓ Done" : "Rest"}
                        </span>
                      ) : (
                        <span className="text-xs ft-subtle">
                          {day.isFuture ? "Upcoming" : "Not logged"}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {day.mood ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5">
          <p className="ft-label">Pattern recognition</p>
          <h3 className="text-xl font-bold mt-1">What seems to be working</h3>
        </div>

        {insights.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {insights.map((insight) => (
              <div key={insight.title} className="ft-card p-5">
                <div className="w-10 h-10 rounded-xl bg-cyan-400/10 flex items-center justify-center">
                  {insight.icon}
                </div>
                <h4 className="font-bold mt-5">{insight.title}</h4>
                <p className="text-sm ft-subtle leading-6 mt-2">
                  {insight.description}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="ft-card p-6">
            <p className="font-semibold">Your insights will appear here.</p>
            <p className="text-sm ft-subtle mt-2">
              Record your daily activity to discover patterns in your movement and recovery.
            </p>
          </div>
        )}
      </section>

      <section className="mt-10">
        <div className="mb-5">
          <p className="ft-label">Keep this going</p>
          <h3 className="text-xl font-bold mt-1">Recent wins</h3>
        </div>

        {wins.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {wins.map((win) => (
              <div key={win.title} className="ft-card p-5 flex gap-4">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-lg">
                  {win.icon}
                </div>
                <div>
                  <h4 className="font-semibold">{win.title}</h4>
                  <p className="text-sm ft-subtle leading-6 mt-1">
                    {win.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="ft-card p-6">
            <p className="font-semibold">Your first win is waiting.</p>
            <p className="text-sm ft-subtle mt-2">
              Start with one small check-in. Every recorded effort helps build your progress history.
            </p>
          </div>
        )}
      </section>

      <section className="mt-10 mb-4">
        <div className="ft-card p-7 sm:p-8 text-center bg-gradient-to-br from-cyan-400/5 to-emerald-400/5">
          <div className="w-12 h-12 rounded-2xl bg-cyan-400/10 text-cyan-400 flex items-center justify-center mx-auto text-xl">
            ✦
          </div>
          <h3 className="text-xl sm:text-2xl font-bold mt-5">
            You're not starting over.
          </h3>
          <p className="text-sm ft-subtle leading-7 max-w-xl mx-auto mt-3">
            Every day you show up becomes part of your progress.
            The goal isn't perfection — it's making the next good
            choice a little easier.
          </p>
        </div>
      </section>
    </div>
  );
}
