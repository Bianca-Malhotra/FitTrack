import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import useProfile from "../hooks/useProfile";
import { updateProfile } from "../api/dashboardApi";
import type { Profile as ProfileType } from "../types/dashboard";

type EditableProfile = Omit<ProfileType, "id">;
type NullableNumber = number | null | undefined;

const FITNESS_GOAL_OPTIONS = [
  "Weight Loss",
  "Weight Gain",
  "Maintenance",
] as const;

const FOOD_PREFERENCE_OPTIONS = [
  "Vegetarian",
  "Non-Vegetarian",
  "Eggetarian",
] as const;

const CARD_CLASS =
  "rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-sm transition-colors dark:border-slate-800/90 dark:bg-slate-900/90 sm:p-6";

const INPUT_CLASS =
  "mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-500/20 disabled:cursor-default disabled:border-slate-200/70 disabled:bg-slate-100/70 disabled:text-slate-700 dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-slate-950 dark:focus:ring-cyan-400/20 dark:disabled:border-slate-800 dark:disabled:bg-slate-950/40 dark:disabled:text-slate-300";

const LABEL_CLASS =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400";

function getEmailFromToken(): string | null {
  try {
    const token = localStorage.getItem("fittrack_token");
    if (!token) return null;

    const parts = token.split(".");
    if (parts.length < 2) return null;

    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );
    const payload = JSON.parse(atob(padded)) as { sub?: unknown };

    return typeof payload.sub === "string" && payload.sub.trim()
      ? payload.sub.trim()
      : null;
  } catch {
    return null;
  }
}

function toEditable(profile: ProfileType): EditableProfile {
  return {
    name: profile.name ?? "",
    age: profile.age ?? null,
    height: profile.height ?? null,
    startingWeight: profile.startingWeight ?? null,
    weight: profile.weight ?? null,
    targetWeight: profile.targetWeight ?? null,
    fitnessGoal: profile.fitnessGoal ?? null,
    foodPreference: profile.foodPreference ?? null,
  };
}

function isValidAge(value: NullableNumber): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value >= 13 &&
    value <= 120
  );
}

function isValidHeight(value: NullableNumber): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 100 &&
    value <= 250
  );
}

function isValidWeight(value: NullableNumber): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 20 &&
    value <= 350
  );
}

function formatWeight(value: NullableNumber): string {
  return isValidWeight(value) ? `${value.toFixed(1)} kg` : "Not set";
}

function computeCompletion(profile: EditableProfile): {
  completed: number;
  total: number;
  percentage: number;
} {
  const checks = [
    Boolean(profile.name?.trim()),
    isValidAge(profile.age),
    isValidHeight(profile.height),
    isValidWeight(profile.startingWeight),
    isValidWeight(profile.weight),
    isValidWeight(profile.targetWeight),
    Boolean(profile.fitnessGoal?.trim()),
    Boolean(profile.foodPreference?.trim()),
  ];

  const completed = checks.filter(Boolean).length;
  const total = checks.length;

  return {
    completed,
    total,
    percentage: Math.round((completed / total) * 100),
  };
}

function computeWeightProgress(profile: EditableProfile): {
  percentage: number | null;
  reached: boolean;
  changeLabel: string;
  remainingLabel: string;
  directionLabel: string;
} {
  const start = profile.startingWeight;
  const current = profile.weight;
  const target = profile.targetWeight;

  const hasStartAndCurrent = isValidWeight(start) && isValidWeight(current);
  const hasCurrentAndTarget = isValidWeight(current) && isValidWeight(target);
  const hasAll = hasStartAndCurrent && isValidWeight(target);

  let changeLabel = "Add starting and current weight to track change.";
  if (hasStartAndCurrent) {
    const diff = current - start;
    if (Math.abs(diff) < 0.05) {
      changeLabel = "No change from starting weight yet.";
    } else if (diff > 0) {
      changeLabel = `+${diff.toFixed(1)} kg gained since start`;
    } else {
      changeLabel = `${Math.abs(diff).toFixed(1)} kg lost since start`;
    }
  }

  let remainingLabel = "Add current and target weight to see distance.";
  if (hasCurrentAndTarget) {
    const diff = current - target;
    if (Math.abs(diff) < 0.05) {
      remainingLabel = "Target weight reached";
    } else if (diff > 0) {
      remainingLabel = `${diff.toFixed(1)} kg above target`;
    } else {
      remainingLabel = `${Math.abs(diff).toFixed(1)} kg below target`;
    }
  }

  if (!hasAll) {
    return {
      percentage: null,
      reached: false,
      changeLabel,
      remainingLabel,
      directionLabel: "Set starting, current, and target weights",
    };
  }

  const totalDelta = target - start;
  let percentage: number;
  let reached: boolean;
  let directionLabel: string;

  if (Math.abs(totalDelta) < 0.05) {
    reached = Math.abs(current - target) < 0.05;
    percentage = reached ? 100 : 0;
    directionLabel = "Weight maintenance";
  } else if (totalDelta < 0) {
    directionLabel = "Weight loss journey";
    reached = current <= target;
    const raw = ((start - current) / (start - target)) * 100;
    percentage = Math.round(Math.max(0, Math.min(100, raw)) * 10) / 10;
  } else {
    directionLabel = "Weight gain journey";
    reached = current >= target;
    const raw = ((current - start) / (target - start)) * 100;
    percentage = Math.round(Math.max(0, Math.min(100, raw)) * 10) / 10;
  }

  return {
    percentage,
    reached,
    changeLabel,
    remainingLabel,
    directionLabel,
  };
}

function parseNumberInput(raw: string): number | null {
  if (raw.trim() === "") return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

export default function Profile() {
  const queryClient = useQueryClient();
  const {
    profile: savedProfile,
    isLoading,
    isError,
    error,
    refetchProfile,
  } = useProfile();

  const [draft, setDraft] = useState<EditableProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [formError, setFormError] = useState("");

  const userEmail = useMemo(() => getEmailFromToken(), []);

  const displayedProfile = useMemo(() => {
    if (isEditing && draft) return draft;
    return savedProfile ? toEditable(savedProfile) : null;
  }, [isEditing, draft, savedProfile]);

  const updateField = <K extends keyof EditableProfile>(
    field: K,
    value: EditableProfile[K],
  ) => {
    setDraft((prev) => (prev ? { ...prev, [field]: value } : prev));
    setFormError("");
    setSuccessMessage("");
  };

  const handleEditStart = () => {
    if (!savedProfile) return;
    setDraft(toEditable(savedProfile));
    setIsEditing(true);
    setFormError("");
    setSuccessMessage("");
  };

  const handleCancel = () => {
    setDraft(null);
    setIsEditing(false);
    setFormError("");
    setSuccessMessage("");
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft || !savedProfile || isSaving) return;

    setFormError("");
    setSuccessMessage("");

    const trimmedName = draft.name?.trim() ?? "";
    if (!trimmedName) {
      setFormError("Full name is required.");
      return;
    }
    if (trimmedName.length > 100) {
      setFormError("Full name must be 100 characters or fewer.");
      return;
    }
    if (!isValidAge(draft.age)) {
      setFormError("Age must be a whole number between 13 and 120.");
      return;
    }
    if (!isValidHeight(draft.height)) {
      setFormError("Height must be between 100 and 250 cm.");
      return;
    }
    if (!isValidWeight(draft.startingWeight)) {
      setFormError("Starting weight must be between 20 and 350 kg.");
      return;
    }
    if (!isValidWeight(draft.weight)) {
      setFormError("Current weight must be between 20 and 350 kg.");
      return;
    }
    if (!isValidWeight(draft.targetWeight)) {
      setFormError("Target weight must be between 20 and 350 kg.");
      return;
    }
    if (!draft.fitnessGoal?.trim()) {
      setFormError("Please select a fitness goal.");
      return;
    }
    if (!draft.foodPreference?.trim()) {
      setFormError("Please select a food preference.");
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateProfile({
        id: savedProfile.id,
        name: trimmedName,
        age: draft.age,
        height: draft.height,
        startingWeight: draft.startingWeight,
        weight: draft.weight,
        targetWeight: draft.targetWeight,
        fitnessGoal: draft.fitnessGoal,
        foodPreference: draft.foodPreference,
      });

      localStorage.setItem("fittrack_user_name", updated.name || trimmedName);
      queryClient.setQueryData(["profile"], updated);
      await queryClient.invalidateQueries({ queryKey: ["profile"] });

      setDraft(null);
      setIsEditing(false);
      setSuccessMessage("Profile updated and saved.");
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not save profile changes. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl animate-pulse space-y-6">
          <div className="h-10 w-56 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-900" />
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-900" />
            <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-900" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !savedProfile || !displayedProfile) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm dark:border-red-900/50 dark:bg-slate-900">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Unable to load your profile
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {error instanceof Error
              ? error.message
              : "Please check your connection and try again."}
          </p>
          <button
            type="button"
            onClick={() => void refetchProfile()}
            className="mt-5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const profile = displayedProfile;
  const completion = computeCompletion(profile);
  const progress = computeWeightProgress(profile);

  const fitnessGoalChoices: string[] = [...FITNESS_GOAL_OPTIONS];
  if (
    profile.fitnessGoal &&
    !fitnessGoalChoices.includes(profile.fitnessGoal)
  ) {
    fitnessGoalChoices.push(profile.fitnessGoal);
  }

  const foodPreferenceChoices: string[] = [...FOOD_PREFERENCE_OPTIONS];
  if (
    profile.foodPreference &&
    !foodPreferenceChoices.includes(profile.foodPreference)
  ) {
    foodPreferenceChoices.push(profile.foodPreference);
  }

  const initials = (profile.name?.trim().charAt(0) || "F").toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 sm:px-6 sm:py-8 lg:px-8">
      <form onSubmit={handleSave} className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-cyan-400">
              Account &amp; Wellness Identity
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              My Profile
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Manage your personal metrics, preferences, and weight journey.
            </p>
          </div>

          {!isEditing ? (
            <button
              type="button"
              onClick={handleEditStart}
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:opacity-95"
            >
              Edit Profile
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-md shadow-emerald-500/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </header>

        {/* Feedback Banners */}
        {successMessage && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            {successMessage}
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {formError}
          </div>
        )}

        {/* A. Profile Overview */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white via-indigo-50/40 to-cyan-50/40 p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-900">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-2xl font-bold text-white shadow-lg shadow-indigo-500/25 sm:h-20 sm:w-20 sm:text-3xl">
                {initials}
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-2xl font-bold text-slate-900 dark:text-white">
                  {profile.name?.trim() || "FitTrack Member"}
                </h2>
                <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">
                  {userEmail ?? "Authenticated account"}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                    Goal: {profile.fitnessGoal || "Not set"}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300">
                    Diet: {profile.foodPreference || "Not set"}
                  </span>
                </div>
              </div>
            </div>

            {/* Profile Completion */}
            <div className="w-full rounded-xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-950/60 lg:w-72">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Profile Completion
                </span>
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {completion.percentage}%
                </span>
              </div>
              <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${completion.percentage}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {completion.completed} of {completion.total} details completed
              </p>
            </div>
          </div>
        </section>

        {/* B. Personal Information & C. Fitness Preferences */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* B. Personal Information */}
          <section className={`${CARD_CLASS} lg:col-span-2`}>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Your body metrics help personalize targets and insights.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="profile-name" className={LABEL_CLASS}>
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  maxLength={100}
                  disabled={!isEditing}
                  value={profile.name ?? ""}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="Enter your full name"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="profile-age" className={LABEL_CLASS}>
                  Age (years)
                </label>
                <input
                  id="profile-age"
                  type="number"
                  min={13}
                  max={120}
                  step={1}
                  disabled={!isEditing}
                  value={profile.age ?? ""}
                  onChange={(e) =>
                    updateField("age", parseNumberInput(e.target.value))
                  }
                  placeholder="13 – 120"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="profile-height" className={LABEL_CLASS}>
                  Height (cm)
                </label>
                <input
                  id="profile-height"
                  type="number"
                  min={100}
                  max={250}
                  step={0.1}
                  disabled={!isEditing}
                  value={profile.height ?? ""}
                  onChange={(e) =>
                    updateField("height", parseNumberInput(e.target.value))
                  }
                  placeholder="100 – 250 cm"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="profile-starting-weight" className={LABEL_CLASS}>
                  Starting Weight (kg)
                </label>
                <input
                  id="profile-starting-weight"
                  type="number"
                  min={20}
                  max={350}
                  step={0.1}
                  disabled={!isEditing}
                  value={profile.startingWeight ?? ""}
                  onChange={(e) =>
                    updateField(
                      "startingWeight",
                      parseNumberInput(e.target.value),
                    )
                  }
                  placeholder="20 – 350 kg"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="profile-weight" className={LABEL_CLASS}>
                  Current Weight (kg)
                </label>
                <input
                  id="profile-weight"
                  type="number"
                  min={20}
                  max={350}
                  step={0.1}
                  disabled={!isEditing}
                  value={profile.weight ?? ""}
                  onChange={(e) =>
                    updateField("weight", parseNumberInput(e.target.value))
                  }
                  placeholder="20 – 350 kg"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="profile-target-weight" className={LABEL_CLASS}>
                  Target Weight (kg)
                </label>
                <input
                  id="profile-target-weight"
                  type="number"
                  min={20}
                  max={350}
                  step={0.1}
                  disabled={!isEditing}
                  value={profile.targetWeight ?? ""}
                  onChange={(e) =>
                    updateField(
                      "targetWeight",
                      parseNumberInput(e.target.value),
                    )
                  }
                  placeholder="20 – 350 kg"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </section>

          {/* C. Fitness Preferences */}
          <section className={CARD_CLASS}>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Fitness Preferences
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Tailor your training focus and meal recommendations.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="profile-goal" className={LABEL_CLASS}>
                  Fitness Goal
                </label>
                <select
                  id="profile-goal"
                  disabled={!isEditing}
                  value={profile.fitnessGoal ?? ""}
                  onChange={(e) =>
                    updateField(
                      "fitnessGoal",
                      e.target.value || null,
                    )
                  }
                  className={INPUT_CLASS}
                >
                  <option value="">Select fitness goal</option>
                  {fitnessGoalChoices.map((goal) => (
                    <option key={goal} value={goal}>
                      {goal}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="profile-food" className={LABEL_CLASS}>
                  Food Preference
                </label>
                <select
                  id="profile-food"
                  disabled={!isEditing}
                  value={profile.foodPreference ?? ""}
                  onChange={(e) =>
                    updateField(
                      "foodPreference",
                      e.target.value || null,
                    )
                  }
                  className={INPUT_CLASS}
                >
                  <option value="">Select food preference</option>
                  {foodPreferenceChoices.map((pref) => (
                    <option key={pref} value={pref}>
                      {pref}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 dark:border-indigo-900/40 dark:bg-indigo-950/25">
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Steady habits win
                </p>
                <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                  Updating your goal or dietary preference keeps your daily
                  insights aligned with where you are today.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* D. Progress Overview */}
        <section className={CARD_CLASS}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Progress Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {progress.directionLabel}
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              {progress.remainingLabel}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Starting Weight
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {formatWeight(profile.startingWeight)}
              </p>
            </div>

            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-4 dark:border-indigo-500/30 dark:bg-indigo-950/20">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
                Current Weight
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {formatWeight(profile.weight)}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {progress.changeLabel}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Target Weight
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {formatWeight(profile.targetWeight)}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Goal Progress
              </span>
              <span className="font-bold text-cyan-600 dark:text-cyan-400">
                {progress.percentage === null
                  ? "—"
                  : `${Math.round(progress.percentage)}%`}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Weight goal progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={
                progress.percentage === null ? 0 : progress.percentage
              }
              className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-cyan-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${progress.percentage ?? 0}%` }}
              />
            </div>

            <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              {progress.percentage === null
                ? "Enter valid starting, current, and target weights to calculate your progress."
                : progress.reached
                  ? "You have reached your target weight."
                  : `${Math.round(progress.percentage)}% of your planned weight change completed.`}
            </p>
          </div>
        </section>
      </form>
    </div>
  );
}
