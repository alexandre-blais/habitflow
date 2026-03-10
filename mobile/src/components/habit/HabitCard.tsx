import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { Habit } from '../../types';

interface HabitCardProps {
  habit: Habit;
  isCompleted: boolean;
  onComplete: () => void;
  onPress: () => void;
}

export function HabitCard({ habit, isCompleted, onComplete, onPress }: HabitCardProps) {
  const { t } = useTranslation();

  return (
    <TouchableOpacity
      style={[styles.card, isCompleted && styles.cardCompleted]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <TouchableOpacity
        style={[styles.checkbox, isCompleted && { backgroundColor: habit.color || '#6366F1' }]}
        onPress={onComplete}
        disabled={isCompleted}
      >
        {isCompleted && <Text style={styles.check}>✓</Text>}
      </TouchableOpacity>

      <View style={styles.info}>
        <Text style={[styles.name, isCompleted && styles.nameDone]}>
          {habit.icon} {habit.name}
        </Text>
        <Text style={styles.meta}>
          {t(`habits.categories.${habit.category}`)} · 🔥 {habit.currentStreak}{' '}
          {t('common.days')}
        </Text>
      </View>

      {habit.smartNudgeEnabled && <Text style={styles.aiTag}>IA</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  cardCompleted: { backgroundColor: '#F0FDF4' },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  check: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
  nameDone: { textDecorationLine: 'line-through', color: '#9CA3AF' },
  meta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  aiTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6366F1',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
});
