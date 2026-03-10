import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useHabits } from '../hooks/useQueries';

export function DashboardScreen() {
  const { t } = useTranslation();
  const { data: habits } = useHabits();

  const totalCompletions = habits?.reduce((sum, h) => sum + h.totalCompletions, 0) ?? 0;
  const bestStreak = habits?.reduce((max, h) => Math.max(max, h.longestStreak), 0) ?? 0;
  const topHabit = habits?.sort((a, b) => b.currentStreak - a.currentStreak)[0];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{t('dashboard.title')}</Text>

      {/* Stats cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: '#EEF2FF' }]}>
          <Text style={styles.statNumber}>{totalCompletions}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#FEF3C7' }]}>
          <Text style={styles.statNumber}>🔥 {bestStreak}</Text>
          <Text style={styles.statLabel}>{t('common.streak')}</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#ECFDF5' }]}>
          <Text style={styles.statNumber}>{habits?.length ?? 0}</Text>
          <Text style={styles.statLabel}>{t('habits.title')}</Text>
        </View>
      </View>

      {/* Top habit */}
      {topHabit && (
        <View style={styles.insightCard}>
          <Text style={styles.insightTitle}>{t('dashboard.topHabit')}</Text>
          <Text style={styles.insightValue}>
            {topHabit.icon} {topHabit.name}
          </Text>
          <Text style={styles.insightDetail}>
            {t('habits.streakDays', { count: topHabit.currentStreak })}
          </Text>
        </View>
      )}

      {/* Weekly overview placeholder */}
      <View style={styles.insightCard}>
        <Text style={styles.insightTitle}>{t('dashboard.weeklyOverview')}</Text>
        <View style={styles.weekRow}>
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
            <View key={i} style={styles.weekDay}>
              <View style={[styles.weekDot, i < 3 && styles.weekDotActive]} />
              <Text style={styles.weekLabel}>{day}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Insights placeholder */}
      <View style={styles.insightCard}>
        <Text style={styles.insightTitle}>{t('dashboard.insights')}</Text>
        <Text style={styles.insightDetail}>
          {t('dashboard.correlation', {
            habit1: '🧘 Méditation',
            habit2: '😴 sommeil',
          })}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', padding: 16, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: '700', color: '#1F2937', marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: { fontSize: 24, fontWeight: '700', color: '#1F2937' },
  statLabel: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  insightCard: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  insightTitle: { fontSize: 16, fontWeight: '600', color: '#1F2937', marginBottom: 12 },
  insightValue: { fontSize: 20, fontWeight: '700', color: '#6366F1' },
  insightDetail: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  weekDay: { alignItems: 'center', gap: 6 },
  weekDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
  },
  weekDotActive: { backgroundColor: '#6366F1' },
  weekLabel: { fontSize: 12, color: '#6B7280' },
});
