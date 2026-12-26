
import { apiRequest } from "../services/api";
import type { Profile, Goal } from "../types/dashboard";
import type { DailyMetric } from "../types/dailyMetric";

/* ---------------- PROFILE ---------------- */

export const getProfile = (): Promise<Profile> => {
  return apiRequest<Profile>("/api/profile/me");
};

export const updateProfile = (
  profile: Profile,
): Promise<Profile> => {
  return apiRequest<Profile>("/api/profile/me", {
    method: "PUT",
    body: JSON.stringify(profile),
  });
};

/* ---------------- GOALS ---------------- */

export const getGoals = (): Promise<Goal[]> => {
  return apiRequest<Goal[]>("/api/goals");
};

/* ---------------- DAILY METRICS ---------------- */

export const getDailyMetrics = (): Promise<DailyMetric[]> => {
  return apiRequest<DailyMetric[]>("/api/daily-metrics");
};
