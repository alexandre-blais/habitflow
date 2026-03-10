import axios from 'axios';
import type {
  ApiResponse,
  Habit,
  HabitCompletion,
  MoodEntry,
  CreateHabitRequest,
  CompleteHabitRequest,
  LogMoodRequest,
} from '../types';

const API_BASE_URL = __DEV__
  ? 'http://localhost:8080/api'
  : 'https://api.habitflow.app/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Auth interceptor — attach JWT from Cognito
client.interceptors.request.use(async (config) => {
  // TODO: Get token from Cognito/SecureStore
  // const token = await getAuthToken();
  // config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Habits ──

export const habitsApi = {
  list: () =>
    client.get<ApiResponse<Habit[]>>('/habits').then((r) => r.data.data),

  get: (habitId: string) =>
    client.get<ApiResponse<Habit>>(`/habits/${habitId}`).then((r) => r.data.data),

  create: (data: CreateHabitRequest) =>
    client.post<ApiResponse<Habit>>('/habits', data).then((r) => r.data.data),

  complete: (habitId: string, data: CompleteHabitRequest) =>
    client
      .post<ApiResponse<HabitCompletion>>(`/habits/${habitId}/complete`, data)
      .then((r) => r.data.data),

  delete: (habitId: string) =>
    client.delete<ApiResponse<void>>(`/habits/${habitId}`).then((r) => r.data),

  getCompletions: (date: string) =>
    client
      .get<ApiResponse<HabitCompletion[]>>('/habits/completions', { params: { date } })
      .then((r) => r.data.data),

  getCompletionsRange: (startDate: string, endDate: string) =>
    client
      .get<ApiResponse<HabitCompletion[]>>('/habits/completions/range', {
        params: { startDate, endDate },
      })
      .then((r) => r.data.data),
};

// ── Mood ──

export const moodApi = {
  log: (data: LogMoodRequest) =>
    client.post<ApiResponse<MoodEntry>>('/mood', data).then((r) => r.data.data),

  history: (startDate: string, endDate: string) =>
    client
      .get<ApiResponse<MoodEntry[]>>('/mood/history', {
        params: { startDate, endDate },
      })
      .then((r) => r.data.data),
};

// ── Health ──

export const healthApi = {
  check: () =>
    client.get<ApiResponse<{ status: string }>>('/health').then((r) => r.data.data),
};
