import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { habitsApi, moodApi } from '../services/api';
import type { CreateHabitRequest, CompleteHabitRequest, LogMoodRequest } from '../types';

// ── Query Keys Factory ──

export const queryKeys = {
  habits: {
    all: ['habits'] as const,
    list: () => [...queryKeys.habits.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.habits.all, 'detail', id] as const,
  },
  completions: {
    all: ['completions'] as const,
    byDate: (date: string) => [...queryKeys.completions.all, date] as const,
    range: (start: string, end: string) =>
      [...queryKeys.completions.all, 'range', start, end] as const,
  },
  mood: {
    all: ['mood'] as const,
    history: (start: string, end: string) =>
      [...queryKeys.mood.all, 'history', start, end] as const,
  },
};

// ── Habit Queries ──

export function useHabits() {
  return useQuery({
    queryKey: queryKeys.habits.list(),
    queryFn: habitsApi.list,
    staleTime: 5 * 60 * 1000,
  });
}

export function useHabit(habitId: string) {
  return useQuery({
    queryKey: queryKeys.habits.detail(habitId),
    queryFn: () => habitsApi.get(habitId),
    enabled: !!habitId,
  });
}

export function useCompletions(date: string) {
  return useQuery({
    queryKey: queryKeys.completions.byDate(date),
    queryFn: () => habitsApi.getCompletions(date),
    staleTime: 60 * 1000,
  });
}

// ── Habit Mutations ──

export function useCreateHabit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateHabitRequest) => habitsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.all });
    },
  });
}

export function useCompleteHabit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ habitId, data }: { habitId: string; data: CompleteHabitRequest }) =>
      habitsApi.complete(habitId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.completions.all });
    },
  });
}

export function useDeleteHabit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (habitId: string) => habitsApi.delete(habitId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.all });
    },
  });
}

// ── Mood Mutations ──

export function useLogMood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: LogMoodRequest) => moodApi.log(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mood.all });
    },
  });
}

export function useMoodHistory(startDate: string, endDate: string) {
  return useQuery({
    queryKey: queryKeys.mood.history(startDate, endDate),
    queryFn: () => moodApi.history(startDate, endDate),
    enabled: !!startDate && !!endDate,
  });
}
