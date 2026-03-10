import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { useHabits, useCompletions, useCompleteHabit } from '../hooks/useQueries';
import type { Habit } from '../types';

const today = new Date().toISOString().split('T')[0];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bon matin';
  if (hour < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

function formatDate(): string {
  return new Date().toLocaleDateString('fr-CA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function HomeScreen() {
  const { t } = useTranslation();
  const { data: habits, isLoading } = useHabits();
  const { data: completions } = useCompletions(today);
  const completeHabit = useCompleteHabit();

  const completedIds = new Set(completions?.map((c) => c.habitId) ?? []);
  const completedCount = completedIds.size;
  const totalCount = habits?.length ?? 0;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;

  const handleComplete = (habitId: string) => {
    completeHabit.mutate({
      habitId,
      data: { triggerType: 'MANUAL' },
    });
  };

  const renderHabit = ({ item }: { item: Habit }) => {
    const isCompleted = completedIds.has(item.habitId);
    const habitColor = item.color || '#6366F1';

    return (
      <TouchableOpacity
        style={[styles.habitCard, isCompleted && styles.habitCompleted]}
        onPress={() => !isCompleted && handleComplete(item.habitId)}
        disabled={isCompleted}
        activeOpacity={0.7}
      >
        {/* Colored left accent */}
        <View style={[styles.habitAccent, { backgroundColor: habitColor }]} />

        {/* Checkbox */}
        <TouchableOpacity
          style={[
            styles.checkbox,
            isCompleted && { backgroundColor: habitColor, borderColor: habitColor },
          ]}
          onPress={() => !isCompleted && handleComplete(item.habitId)}
          disabled={isCompleted}
        >
          {isCompleted && <Text style={styles.checkIcon}>✓</Text>}
        </TouchableOpacity>

        {/* Info */}
        <View style={styles.habitInfo}>
          <Text style={[styles.habitName, isCompleted && styles.habitNameDone]}>
            {item.icon || '✅'} {item.name}
          </Text>
          <View style={styles.habitMeta}>
            <Text style={styles.habitStreak}>
              🔥 {item.currentStreak} {t('common.days')}
            </Text>
            {item.smartNudgeEnabled && (
              <View style={styles.aiTag}>
                <Text style={styles.aiTagText}>IA</Text>
              </View>
            )}
          </View>
        </View>

        {!isCompleted && (
          <View style={[styles.tapCircle, { borderColor: habitColor }]}>
            <Text style={[styles.tapIcon, { color: habitColor }]}>+</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>{t('common.loading')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Gradient Header */}
      <LinearGradient
        colors={['#6366F1', '#818CF8', '#A78BFA']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        {/* Decorative circles */}
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />

        <Text style={styles.greeting}>{getGreeting()} ✨</Text>
        <Text style={styles.dateText}>{formatDate()}</Text>

        {/* Progress section */}
        <View style={styles.progressSection}>
          <View style={styles.progressRing}>
            <Text style={styles.progressPercent}>
              {Math.round(progress * 100)}%
            </Text>
          </View>
          <View style={styles.progressInfo}>
            <Text style={styles.progressCount}>
              {completedCount}/{totalCount}
            </Text>
            <Text style={styles.progressLabel}>{t('habits.completed')}</Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress * 100}%` },
            ]}
          />
        </View>
      </LinearGradient>

      {/* Habits list */}
      <FlatList
        data={habits}
        keyExtractor={(item) => item.habitId}
        renderItem={renderHabit}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={styles.emptyTitle}>
              {t('habits.empty')}
            </Text>
            <Text style={styles.emptySubtitle}>
              {t('habits.emptySubtitle')}
            </Text>
            <TouchableOpacity style={styles.emptyButton}>
              <LinearGradient
                colors={['#6366F1', '#818CF8']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.emptyButtonGradient}
              >
                <Text style={styles.emptyButtonText}>
                  + {t('habits.add')}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        }
      />

      {/* FAB */}
      {totalCount > 0 && (
        <TouchableOpacity style={styles.fab} activeOpacity={0.8}>
          <LinearGradient
            colors={['#6366F1', '#818CF8']}
            style={styles.fabGradient}
          >
            <Text style={styles.fabIcon}>+</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FF' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FF' },
  loadingText: { fontSize: 16, color: '#6B7280' },

  // Header
  header: {
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  decorCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -60,
    right: -40,
  },
  decorCircle2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: -20,
    left: -30,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: -0.5,
  },
  dateText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
    textTransform: 'capitalize',
  },
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 16,
  },
  progressRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  progressPercent: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFF',
  },
  progressInfo: { marginLeft: 16 },
  progressCount: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: -1,
  },
  progressLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: -2,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
  },
  progressFill: {
    height: 6,
    backgroundColor: '#FFF',
    borderRadius: 3,
  },

  // List
  list: { padding: 16, paddingBottom: 100, gap: 10 },

  // Habit Card
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingVertical: 14,
    paddingRight: 16,
    paddingLeft: 0,
    borderRadius: 16,
    shadowColor: '#6366F1',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    overflow: 'hidden',
  },
  habitCompleted: {
    backgroundColor: '#F0FDF4',
    shadowOpacity: 0.02,
  },
  habitAccent: {
    width: 4,
    height: '100%',
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
    marginRight: 12,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkIcon: { color: '#FFF', fontSize: 14, fontWeight: '800' },
  habitInfo: { flex: 1 },
  habitName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    letterSpacing: -0.2,
  },
  habitNameDone: { textDecorationLine: 'line-through', color: '#9CA3AF' },
  habitMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  habitStreak: { fontSize: 12, color: '#6B7280' },
  aiTag: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  aiTagText: { fontSize: 9, fontWeight: '800', color: '#6366F1' },
  tapCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tapIcon: { fontSize: 18, fontWeight: '700', marginTop: -1 },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  emptyButton: { borderRadius: 14, overflow: 'hidden' },
  emptyButtonGradient: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 14,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    borderRadius: 28,
    shadowColor: '#6366F1',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabIcon: { fontSize: 28, color: '#FFF', fontWeight: '600', marginTop: -2 },
});
