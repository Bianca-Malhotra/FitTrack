
import { useCallback, useEffect, useState } from "react";
import {
  createMeal,
  getMeals,
  getNutritionSummary,
  type Meal as ApiMeal,
  type NutritionSummary,
} from "../services/api";

const mealSuggestions = [
  {
    title: "Paneer Bhurji + Roti",
    description:
      "A simple high-protein Indian meal that works well for lunch or dinner.",
    calories: 430,
    protein: 25,
    icon: "🥘",
  },
  {
    title: "Moong Dal Chilla",
    description:
      "Affordable, filling, and an easy way to increase protein without overcomplicating meals.",
    calories: 320,
    protein: 18,
    icon: "🥞",
  },
  {
    title: "Rajma + Rice + Salad",
    description:
      "A familiar comfort meal with fibre, carbohydrates, and plant-based protein.",
    calories: 480,
    protein: 19,
    icon: "🍛",
  },
];

type MealType = ApiMeal["mealType"];

const mealTypeOptions: { label: string; value: MealType }[] = [
  { label: "Breakfast", value: "BREAKFAST" },
  { label: "Lunch", value: "LUNCH" },
  { label: "Snack", value: "SNACK" },
  { label: "Dinner", value: "DINNER" },
];

function getLocalDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatMealDate(date: string): string {
  if (date === getLocalDateString()) return "Today";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function mealIcon(type: MealType): string {
  switch (type) {
    case "BREAKFAST":
      return "☀️";
    case "LUNCH":
      return "🥗";
    case "SNACK":
      return "🍎";
    case "DINNER":
      return "🌙";
  }
}

function formatMealType(type: MealType): string {
  return type.charAt(0) + type.slice(1).toLowerCase();
}

const emptySummary: NutritionSummary = {
  totalCalories: 0,
  totalProtein: 0,
  totalCarbs: 0,
  totalFat: 0,
  totalFiber: 0,
};

export default function Nutrition() {
  const [meals, setMeals] = useState<ApiMeal[]>([]);
  const [summary, setSummary] = useState<NutritionSummary>(emptySummary);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showAddMeal, setShowAddMeal] = useState(false);

  const [mealName, setMealName] = useState("");
  const [mealType, setMealType] = useState<MealType>("LUNCH");
  const [mealCalories, setMealCalories] = useState("");
  const [mealProtein, setMealProtein] = useState("");
  const [mealCarbs, setMealCarbs] = useState("");
  const [mealFat, setMealFat] = useState("");
  const [mealFiber, setMealFiber] = useState("");

  const today = getLocalDateString();

  const todaysMeals = meals
    .filter((meal) => meal.mealDate === today)
    .sort((a, b) => b.id - a.id);

  const loadNutrition = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [mealData, summaryData] = await Promise.all([
        getMeals(),
        getNutritionSummary(),
      ]);

      setMeals(mealData);
      setSummary(summaryData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load nutrition data. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
  let cancelled = false;

  const loadInitialNutrition = async () => {
    try {
      const [mealData, summaryData] = await Promise.all([
        getMeals(),
        getNutritionSummary(),
      ]);

      if (!cancelled) {
        setMeals(mealData);
        setSummary(summaryData);
        setError("");
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load nutrition data. Please try again.",
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  void loadInitialNutrition();

  return () => {
    cancelled = true;
  };
}, []);

  const calorieTarget = 2000;
  const proteinTarget = 100;

  const calorieProgress = Math.min(
    100,
    Math.round((summary.totalCalories / calorieTarget) * 100),
  );

  const proteinProgress = Math.min(
    100,
    Math.round((summary.totalProtein / proteinTarget) * 100),
  );

  const resetForm = () => {
    setMealName("");
    setMealType("LUNCH");
    setMealCalories("");
    setMealProtein("");
    setMealCarbs("");
    setMealFat("");
    setMealFiber("");
  };

  const handleAddMeal = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");

    if (!mealName.trim()) {
      setError("Please enter what you ate.");
      return;
    }

    const numbers = [
      mealCalories,
      mealProtein,
      mealCarbs,
      mealFat,
      mealFiber,
    ];

    if (numbers.some((value) => value.trim() === "")) {
      setError("Please fill in all nutrition values. Use 0 if unknown.");
      return;
    }

    const values = numbers.map(Number);

    if (
      values.some((value) => !Number.isFinite(value) || value < 0)
    ) {
      setError("Nutrition values must be valid non-negative numbers.");
      return;
    }

    setSaving(true);

    try {
      await createMeal({
        mealName: mealName.trim(),
        mealType,
        calories: values[0],
        protein: values[1],
        carbs: values[2],
        fat: values[3],
        fiber: values[4],
        mealDate: getLocalDateString(),
      });

      resetForm();
      setShowAddMeal(false);
      await loadNutrition();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save this meal. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-5 sm:p-8 lg:p-10 max-w-7xl mx-auto">
      <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
        <div>
          <p className="ft-label">Fuel your progress</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mt-2">
            Nutrition
          </h2>
          <p className="ft-subtle mt-3 max-w-2xl leading-7">
            Food doesn't need to be perfect. Build meals that fit your
            routine, your budget, and your actual life.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setShowAddMeal(true);
          }}
          className="self-start lg:self-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-400 text-slate-950 font-semibold hover:bg-cyan-300 transition shadow-lg shadow-cyan-400/10"
        >
          <span className="text-lg">+</span>
          Log Meal
        </button>
      </section>

      {error && (
        <div
          role="alert"
          className="mt-6 p-4 rounded-xl border border-red-400/30 bg-red-400/10 text-sm text-red-600 dark:text-red-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <span>{error}</span>
          {!loading && (
            <button
              type="button"
              onClick={() => void loadNutrition()}
              className="font-semibold underline underline-offset-4 self-start"
            >
              Retry loading
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div
          className="ft-card mt-8 p-10 text-center"
          role="status"
          aria-live="polite"
        >
          <div className="text-2xl mb-3">🥗</div>
          <p className="font-semibold">Loading your nutrition...</p>
          <p className="ft-subtle text-sm mt-2">
            Fetching your saved meals and daily summary.
          </p>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-8">
            <div className="ft-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="ft-label">Today's calories</p>
                  <div className="flex items-end gap-2 mt-2">
                    <span className="text-3xl font-bold">
                      {summary.totalCalories.toLocaleString()}
                    </span>
                    <span className="text-sm ft-subtle mb-1">
                      / {calorieTarget.toLocaleString()} kcal
                    </span>
                  </div>
                </div>
                <div className="w-11 h-11 rounded-xl bg-cyan-400/10 text-cyan-400 flex items-center justify-center">
                  ◉
                </div>
              </div>

              <div className="mt-6">
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                    style={{ width: `${calorieProgress}%` }}
                  />
                </div>
                <p className="text-xs ft-subtle mt-2">
                  {Math.max(0, calorieTarget - summary.totalCalories)} kcal
                  remaining
                </p>
              </div>
            </div>

            <div className="ft-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="ft-label">Protein</p>
                  <div className="flex items-end gap-2 mt-2">
                    <span className="text-3xl font-bold">
                      {summary.totalProtein}g
                    </span>
                    <span className="text-sm ft-subtle mb-1">
                      / {proteinTarget}g
                    </span>
                  </div>
                </div>
                <div className="w-11 h-11 rounded-xl bg-emerald-400/10 text-emerald-400 flex items-center justify-center">
                  P
                </div>
              </div>

              <div className="mt-6">
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                    style={{ width: `${proteinProgress}%` }}
                  />
                </div>
                <p className="text-xs ft-subtle mt-2">
                  {Math.max(0, proteinTarget - summary.totalProtein)}g more
                  to reach today's target
                </p>
              </div>
            </div>

            <div className="ft-card p-6">
              <p className="ft-label">Nutrition balance</p>
              <h3 className="text-lg font-bold mt-1">
                A good start today
              </h3>

              <div className="grid grid-cols-3 gap-3 mt-6">
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900">
                  <p className="text-xs ft-subtle">Carbs</p>
                  <p className="font-bold mt-1">{summary.totalCarbs}g</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900">
                  <p className="text-xs ft-subtle">Protein</p>
                  <p className="font-bold mt-1">{summary.totalProtein}g</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900">
                  <p className="text-xs ft-subtle">Fat</p>
                  <p className="font-bold mt-1">{summary.totalFat}g</p>
                </div>
              </div>

              <p className="text-xs ft-subtle mt-4">
                Fibre today: {summary.totalFiber}g
              </p>
            </div>
          </section>

          <section className="mt-8">
            <div className="ft-card p-6 sm:p-7 bg-gradient-to-br from-cyan-400/5 to-emerald-400/5">
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                <div className="w-14 h-14 shrink-0 rounded-2xl bg-cyan-400/10 flex items-center justify-center text-2xl">
                  🥗
                </div>
                <div className="flex-1">
                  <p className="ft-label">FitTrack philosophy</p>
                  <h3 className="text-xl font-bold mt-1">
                    Aim for better, not perfect.
                  </h3>
                  <p className="text-sm ft-subtle leading-6 mt-2 max-w-3xl">
                    Think of your overall routine as roughly 80% nourishing
                    choices and 20% flexibility. You don't need to remove
                    every food you enjoy to make progress.
                  </p>
                </div>
                <div className="shrink-0 px-5 py-4 rounded-2xl bg-white/60 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800">
                  <p className="text-2xl font-bold">
                    80<span className="text-cyan-400">%</span>
                  </p>
                  <p className="text-xs ft-subtle mt-1">
                    consistency over restriction
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-10">
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <p className="ft-label">Today's food</p>
                <h3 className="text-xl font-bold mt-1">
                  Meals & nutrition
                </h3>
              </div>
              <span className="text-sm ft-subtle">
                {todaysMeals.length} meals logged
              </span>
            </div>

            {todaysMeals.length === 0 ? (
              <div className="ft-card p-8 sm:p-10 text-center">
                <div className="text-3xl mb-3">🍽️</div>
                <h4 className="font-bold">Your day starts here</h4>
                <p className="text-sm ft-subtle mt-2 max-w-md mx-auto">
                  No meals logged for today yet. Add your first meal to
                  start tracking your nutrition.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddMeal(true)}
                  className="mt-5 px-5 py-3 rounded-xl bg-cyan-400 text-slate-950 font-semibold hover:bg-cyan-300 transition"
                >
                  + Log your first meal
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {todaysMeals.map((meal) => (
                  <div key={meal.id} className="ft-card p-5">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-5">
                      <div className="w-12 h-12 shrink-0 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-xl">
                        {mealIcon(meal.mealType)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold">{meal.mealName}</h4>
                          <span className="px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-900 text-[10px] font-semibold ft-subtle">
                            {formatMealType(meal.mealType)}
                          </span>
                        </div>
                        <p className="text-xs ft-subtle mt-1">
                          {formatMealDate(meal.mealDate)}
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-5 lg:gap-8">
                        <div>
                          <p className="text-[10px] ft-subtle uppercase tracking-wide">
                            Calories
                          </p>
                          <p className="font-semibold mt-1">
                            {meal.calories}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] ft-subtle uppercase tracking-wide">
                            Protein
                          </p>
                          <p className="font-semibold mt-1">
                            {meal.protein}g
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] ft-subtle uppercase tracking-wide">
                            Carbs
                          </p>
                          <p className="font-semibold mt-1">
                            {meal.carbs}g
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="mt-10">
            <div className="mb-5">
              <p className="ft-label">Simple ideas</p>
              <h3 className="text-xl font-bold mt-1">
                What could you eat next?
              </h3>
              <p className="text-sm ft-subtle mt-2">
                Familiar food. Realistic portions. No complicated diet plan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {mealSuggestions.map((suggestion) => (
                <div key={suggestion.title} className="ft-card p-5">
                  <div className="flex items-start justify-between">
                    <div className="w-11 h-11 rounded-xl bg-cyan-400/10 flex items-center justify-center text-xl">
                      {suggestion.icon}
                    </div>
                    <span className="text-xs ft-subtle">
                      ~{suggestion.calories} kcal
                    </span>
                  </div>
                  <h4 className="font-bold mt-5">{suggestion.title}</h4>
                  <p className="text-sm ft-subtle leading-6 mt-2">
                    {suggestion.description}
                  </p>
                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-xs ft-subtle">Protein</span>
                    <span className="text-sm font-semibold">
                      {suggestion.protein}g
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <div className="ft-card p-6 sm:p-7">
              <div className="flex gap-5">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-amber-400/10 text-amber-400 flex items-center justify-center text-xl">
                  💡
                </div>
                <div>
                  <p className="font-bold">One easy improvement</p>
                  <p className="text-sm ft-subtle leading-6 mt-2">
                    Instead of changing your entire diet, try adding one
                    protein-rich food to your next meal — paneer, dal, curd,
                    eggs, soy, or another option that works for you.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {showAddMeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close meal form"
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm cursor-default"
            onClick={() => {
              if (!saving) setShowAddMeal(false);
            }}
          />

          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto ft-card p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="ft-label">Meal tracking</p>
                <h3 className="text-2xl font-bold mt-1">Log a meal</h3>
                <p className="text-sm ft-subtle mt-2">
                  Logging for {formatMealDate(getLocalDateString())}. Use 0
                  for any nutrition value you don't know.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setShowAddMeal(false)}
                className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-900 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 transition disabled:opacity-50"
                aria-label="Close meal form"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddMeal} className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="meal-name"
                  className="block text-sm font-medium mb-2"
                >
                  What did you eat?
                </label>
                <input
                  id="meal-name"
                  type="text"
                  required
                  maxLength={150}
                  value={mealName}
                  onChange={(event) => setMealName(event.target.value)}
                  placeholder="e.g. Paneer bhurji + 2 roti"
                  className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-cyan-400/50 transition"
                />
              </div>

              <div>
                <label
                  htmlFor="meal-type"
                  className="block text-sm font-medium mb-2"
                >
                  Meal type
                </label>
                <select
                  id="meal-type"
                  value={mealType}
                  onChange={(event) =>
                    setMealType(event.target.value as MealType)
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-cyan-400/50 transition"
                >
                  {mealTypeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="meal-calories"
                    className="block text-sm font-medium mb-2"
                  >
                    Calories (kcal)
                  </label>
                  <input
                    id="meal-calories"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={mealCalories}
                    onChange={(event) => setMealCalories(event.target.value)}
                    placeholder="500"
                    className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-cyan-400/50 transition"
                  />
                </div>

                <div>
                  <label
                    htmlFor="meal-protein"
                    className="block text-sm font-medium mb-2"
                  >
                    Protein (g)
                  </label>
                  <input
                    id="meal-protein"
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={mealProtein}
                    onChange={(event) => setMealProtein(event.target.value)}
                    placeholder="20"
                    className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-cyan-400/50 transition"
                  />
                </div>

                <div>
                  <label
                    htmlFor="meal-carbs"
                    className="block text-sm font-medium mb-2"
                  >
                    Carbs (g)
                  </label>
                  <input
                    id="meal-carbs"
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={mealCarbs}
                    onChange={(event) => setMealCarbs(event.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-cyan-400/50 transition"
                  />
                </div>

                <div>
                  <label
                    htmlFor="meal-fat"
                    className="block text-sm font-medium mb-2"
                  >
                    Fat (g)
                  </label>
                  <input
                    id="meal-fat"
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={mealFat}
                    onChange={(event) => setMealFat(event.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-cyan-400/50 transition"
                  />
                </div>

                <div className="col-span-2">
                  <label
                    htmlFor="meal-fiber"
                    className="block text-sm font-medium mb-2"
                  >
                    Fibre (g)
                  </label>
                  <input
                    id="meal-fiber"
                    type="number"
                    min="0"
                    step="0.1"
                    required
                    value={mealFiber}
                    onChange={(event) => setMealFiber(event.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-cyan-400/50 transition"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowAddMeal(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-800 font-semibold hover:bg-slate-100 dark:hover:bg-slate-900 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-cyan-400 text-slate-950 font-semibold hover:bg-cyan-300 transition disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Log Meal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}