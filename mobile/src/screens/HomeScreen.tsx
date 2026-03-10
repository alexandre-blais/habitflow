import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useHabits, useCompletions, useCompleteHabit } from '../hooks/useQueries';
import type { Habit } from '../types';

const today = new Date().toISOString().split('T')[0];

export function HomeScreen() {
  const { t } = useTranslation();
  const { data: habits, isLoading } = useHabits();
  const { data: completions } = useCompletions(today);
  const completeHabit = useCompleteHabit();

  const completedIds = new Set(completions?.map((c) => c.habitId) ?? []);
  const completedCount = completedIds.size;
  const totalCount = habits?.length ?? 0;

  const handleComplete = (habitId: string) => {
    completeHabit.mutate({
      habitId,
      data: { triggerType: 'MANUAL' },
    });
  };

  const renderHabit = ({ item }: { item: Habit }) => {
    const isCompleted = completedIds.has(item.habitId);

    return (
      <TouchableOpacity
        style={[styles.habitCard, isCompleted && styles.habitCompleted]}
        onPress={() => !isCompleted && handleComplete(item.habitId)}
        disabled={isCompleted}
      >
        <Text style={styles.habitIcon}>{item.icon || '✅'}</Text>
        <View style={styles.habitInfo}>
          <Text style={[styles.habitName, isCompleted && styles.habitNameDone]}>
            {item.name}
          </Text>
          <Text style={styles.habitStreak}>
            🔥 {t('habits.streakDays', { count: item.currentStreak })}
          </Text>
        </View>
        {isCompleted ? (
          <Text style={styles.checkmark}>✓</Text>
        ) : (
          <Text style={styles.tapHint}>{t('habits.complete')}</Text>
        )}
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text>{t('common.loading')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Progress header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>{t('common.today')}</Text>
        <Text style={styles.progress}>
          {t('dashboard.completedOf', {
            completed: completedCount,
            total: totalCount,
          })}
        </Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: totalCount > 0 ? `${(completedCount / totalCount) * 100}%` : '0%' },
            ]}
          />
        </View>
      </View>

      {/* Habits list */}
      <FlatList
        data={habits}
        keyExtractor={(item) => item.habitId}
        renderItem={renderHabit}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>{t('habits.empty')}</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 24, paddingTop: 60, backgroundColor: '#6366F1' },
  greeting: { fontSize: 16, color: '#C7D2FE', marginBottom: 4 },
  progress: { fontSize: 28, fontWeight: '700', color: '#FFF', marginBottom: 12 },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
  },
  progressFill: {
    height: 8,
    backgroundColor: '#FFF',
    borderRadius: 4,
  },
  list: { padding: 16, gap: 12 },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  habitCompleted: { opacity: 0.6, backgroundColor: '#F0FDF4' },
  habitIcon: { fontSize: 32, marginRight: 12 },
  habitInfo: { flex: 1 },
  habitName: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
  habitNameDone: { textDecorationLine: 'line-through', color: '#9CA3AF' },
  habitStreak: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  checkmark: { fontSize: 24, color: '#22C55E', fontWeight: '700' },
  tapHint: { fontSize: 13, color: '#6366F1', fontWeight: '600' },
  emptyText: { textAlign: 'center', color: '#9CA3AF', marginTop: 40, fontSize: 16 },
});
