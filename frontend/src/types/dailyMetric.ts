export interface DailyMetric {
  id: number
  date: string
  steps: number
  caloriesConsumed: number
  caloriesBurned: number
  waterLiters: number
  sleepHours: number
  workoutCompleted: boolean
  mood: string
  energyLevel: number
}