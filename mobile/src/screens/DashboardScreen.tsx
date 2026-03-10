import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { useHabits } from '../hooks/useQueries';

export function DashboardScreen() {
  const { t } = useTranslation();
  const { data: habits } = useHabits();

  const totalCompletions = habits?.reduce((sum, h) => sum + h.totalCompletions, 0) ?? 0;
  const bestStreak = habits?.reduce((max, h) => Math.max(max, h.longestStreak), 0) ?? 0;
  const totalHabits = habits?.length ?? 0;
  const topHabit = habits?.sort((a, b) => b.currentStreak - a.currentStreak)[0];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>{t('dashboard.title')}</Text>
      <Text style={styles.subtitle}>
        {t('dashboard.todayProgress')}
      </Text>

      {/* Stats cards row */}
      <View style={styles.statsRow}>
        <LinearGradient
          colors={['#6366F1', '#818CF8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statCard}
        >
          <Text style={styles.statEmoji}>✅</Text>
          <Text style={styles.statNumberLight}>{totalCompletions}</Text>
          <Text style={styles.statLabelLight}>Total</Text>
        </LinearGradient>

        <LinearGradient
          colors={['#F59E0B', '#FBBF24']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statCard}
        >
          <Text style={styles.statEmoji}>🔥</Text>
          <Text style={styles.statNumberLight}>{bestStreak}</Text>
          <Text style={styles.statLabelLight}>{t('common.streak')}</Text>
        </LinearGradient>

        <LinearGradient
          colors={['#22C55E', '#4ADE80']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statCard}
        >
          <Text style={styles.statEmoji}>📋</Text>
          <Text style={styles.statNumberLight}>{totalHabits}</Text>
          <Text style={styles.statLabelLight}>{t('habits.title')}</Text>
        </LinearGradient>
      </View>

      {/* Top habit */}
      {topHabit && (
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardIcon}>🏆</Text>
            <Text style={styles.cardTitle}>{t('dashboard.topHabit')}</Text>
          </View>
          <View style={styles.topHabitRow}>
            <Text style={styles.topHabitIcon}>{topHabit.icon || '⭐'}</Text>
            <View style={styles.topHabitInfo}>
              <Text style={styles.topHabitName}>{topHabit.name}</Text>
              <Text style={styles.topHabitStreak}>
                🔥 {t('habits.streakDays', { count: topHabit.currentStreak })}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Weekly overview */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardIcon}>📊</Text>
          <Text style={styles.cardTitle}>{t('dashboard.weeklyOverview')}</Text>
        </View>
        <View style={styles.weekRow}>
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
            <View key={i} style={styles.weekDay}>
              <View
                style={[
                  styles.weekDot,
                  i < new Date().getDay() && styles.weekDotActive,
                  i === (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1) && styles.weekDotToday,
                ]}
              >
                {i < new Date().getDay() && (
                  <Text style={styles.weekCheck}>✓</Text>
                )}
              </View>
              <Text style={[
                styles.weekLabel,
                i === (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1) && styles.weekLabelToday,
              ]}>
                {day}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* AI Insights */}
      <View style={[styles.card, styles.insightCard]}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardIcon}>🧠</Text>
          <Text style={styles.cardTitle}>{t('dashboard.insights')}</Text>
          <View style={styles.aiBadge}>
            <Text style={styles.aiBadgeText}>IA</Text>
          </View>
        </View>
        <Text style={styles.insightText}>
          {t('dashboard.correlation', {
            habit1: '🧘 Méditation',
            habit2: '😴 sommeil',
          })}
        </Text>
        <View style={styles.insightDivider} />
        <Text style={styles.insightHint}>
          {t('dashboard.insightsHint')}
        </Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
    padding: 20,
    paddingTop: 64,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F2937',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 20,
  },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  statEmoji: { fontSize: 22, marginBottom: 6 },
  statNumberLight: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFF',
  },
  statLabelLight: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
    fontWeight: '600',
  },

  // Cards
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 14,
    shadowColor: '#6366F1',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardIcon: { fontSize: 20, marginRight: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937', flex: 1 },

  // Top habit
  topHabitRow: { flexDirection: 'row', alignItems: 'center' },
  topHabitIcon: { fontSize: 40, marginRight: 14 },
  topHabitInfo: { flex: 1 },
  topHabitName: { fontSize: 18, fontWeight: '700', color: '#6366F1' },
  topHabitStreak: { fontSize: 14, color: '#6B7280', marginTop: 4 },

  // Weekly
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  weekDay: { alignItems: 'center', gap: 8 },
  weekDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekDotActive: { backgroundColor: '#6366F1' },
  weekDotToday: {
    backgroundColor: '#6366F1',
    borderWidth: 3,
    borderColor: '#C7D2FE',
  },
  weekCheck: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  weekLabel: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  weekLabelToday: { color: '#6366F1', fontWeight: '700' },

  // Insights
  insightCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#6366F1',
  },
  aiBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  aiBadgeText: { fontSize: 10, fontWeight: '800', color: '#6366F1' },
  insightText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
  },
  insightDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 12,
  },
  insightHint: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
});
