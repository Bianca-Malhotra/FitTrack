
import type { DailyMetric } from '../types/dailyMetric'
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
} from '../types/auth'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

const ACCESS_TOKEN_KEY = 'fittrack_token'
const REFRESH_TOKEN_KEY = 'fittrack_refresh_token'

interface RefreshResponse {
  token?: string | null
  refreshToken?: string | null
  message?: string
}

let refreshPromise: Promise<string | null> | null = null

function clearSession(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

async function readResponseBody(
  response: Response,
): Promise<unknown> {
  return response.json().catch(() => null)
}

function getErrorMessage(
  data: unknown,
  status: number,
): string {
  if (
    data !== null &&
    typeof data === 'object' &&
    'message' in data &&
    typeof data.message === 'string' &&
    data.message.trim()
  ) {
    return data.message
  }

  return `Request failed (${status})`
}

async function performTokenRefresh(): Promise<string | null> {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)

  if (!refreshToken) {
    clearSession()
    return null
  }

  try {
    // Do not use apiRequest here: refreshing must not recursively
    // trigger another refresh attempt.
    const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    })

    const data = (await readResponseBody(response)) as
      | RefreshResponse
      | null

    if (!response.ok || !data?.token) {
      // A rejected refresh token means the user must log in again.
      clearSession()
      return null
    }

    localStorage.setItem(ACCESS_TOKEN_KEY, data.token)

    // Keep the existing refresh token if the server doesn't rotate it.
    if (data.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken)
    }

    return data.token
  } catch {
    // Keep credentials on network errors; the server may simply
    // be temporarily unavailable.
    throw new Error(
      'Unable to renew your session. Check your connection and try again.',
    )
  }
}

function getRefreshedToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = performTokenRefresh().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

function buildHeaders(
  options: RequestInit,
  token: string | null,
): Headers {
  const headers = new Headers(options.headers)

  if (!headers.has('Content-Type') && options.body != null) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  } else {
    headers.delete('Authorization')
  }

  return headers
}

async function sendRequest(
  endpoint: string,
  options: RequestInit,
  token: string | null,
): Promise<Response> {
  return fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: buildHeaders(options, token),
  })
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const isAuthEndpoint = endpoint.startsWith('/api/auth/')

  const currentToken = localStorage.getItem(ACCESS_TOKEN_KEY)

  let response = await sendRequest(
    endpoint,
    options,
    currentToken,
  )

  // Do not refresh login, registration, or refresh requests.
  if (response.status === 401 && !isAuthEndpoint) {
    const newToken = await getRefreshedToken()

    if (!newToken) {
      throw new Error('Your session has expired. Please log in again.')
    }

    // Retry the original request only once.
    response = await sendRequest(endpoint, options, newToken)

    if (response.status === 401) {
      clearSession()
      throw new Error('Your session has expired. Please log in again.')
    }
  }

  const data = await readResponseBody(response)

  if (!response.ok) {
    throw new Error(getErrorMessage(data, response.status))
  }

  return data as T
}

export function registerUser(
  data: RegisterRequest,
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function loginUser(
  data: LoginRequest,
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function getDailyMetrics(): Promise<DailyMetric[]> {
  return apiRequest<DailyMetric[]>('/api/daily-metrics')
}

export interface Meal {
  id: number
  mealName: string
  mealType: 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK'
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
  mealDate: string
}

export interface NutritionSummary {
  totalCalories: number
  totalProtein: number
  totalCarbs: number
  totalFat: number
  totalFiber: number
}

export interface CreateMealRequest {
  mealName: string
  mealType: Meal['mealType']
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
  mealDate: string
}

export function getMeals(): Promise<Meal[]> {
  return apiRequest<Meal[]>('/api/meals')
}

export function createMeal(
  meal: CreateMealRequest,
): Promise<Meal> {
  return apiRequest<Meal>('/api/meals', {
    method: 'POST',
    body: JSON.stringify(meal),
  })
}

export function getNutritionSummary(): Promise<NutritionSummary> {
  return apiRequest<NutritionSummary>('/api/nutrition/summary')
}

export interface AICoachResponse {
  response: string
  focusArea?: string | null
  action?: string | null
  encouragement?: string | null
}

export function askAICoach(message: string): Promise<AICoachResponse> {
  return apiRequest<AICoachResponse>('/api/ai/coach', {
    method: 'POST',
    body: JSON.stringify({ message }),
  })
}
