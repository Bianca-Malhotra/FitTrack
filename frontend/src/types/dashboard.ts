
export interface Profile {
  id: number;
  name: string;
  age: number | null;
  height: number | null;
  startingWeight: number | null;
  weight: number | null;
  targetWeight: number | null;
  fitnessGoal: string | null;
  foodPreference: string | null;
}

export interface Goal {
  id: number;
  dailyStepGoal: number | null;
  dailyWaterGoal: number | null;
  dailySleepGoal: number | null;
  dailyWorkoutGoal: boolean | null;
}