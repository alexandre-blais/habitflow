import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useCreateHabit } from '../hooks/useQueries';
import type { HabitCategory, HabitFrequency } from '../types';

const ICONS = ['💪', '🧘', '📚', '💧', '🏃', '😴', '🎨', '💰', '🥗', '🧠'];
const COLORS = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6', '#14B8A6'];

const CATEGORIES: HabitCategory[] = [
  'HEALTH', 'FITNESS', 'NUTRITION', 'MINDFULNESS',
  'PRODUCTIVITY', 'LEARNING', 'SOCIAL', 'CREATIVITY', 'FINANCE',
];

const FREQUENCIES: HabitFrequency[] = [
  'DAILY', 'WEEKDAYS', 'WEEKENDS', 'TIMES_PER_WEEK',
];

interface CreateHabitProps {
  onCreated: () => void;
  onCancel: () => void;
}

export function CreateHabitScreen({ onCreated, onCancel }: CreateHabitProps) {
  const { t } = useTranslation();
  const createHabit = useCreateHabit();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('💪');
  const [color, setColor] = useState('#6366F1');
  const [category, setCategory] = useState<HabitCategory>('HEALTH');
  const [frequency, setFrequency] = useState<HabitFrequency>('DAILY');
  const [smartNudge, setSmartNudge] = useState(true);

  const handleSubmit = () => {
    if (!name.trim()) {
      Alert.alert('', t('habits.form.name'));
      return;
    }

    createHabit.mutate(
      {
        name: name.trim(),
        description: description.trim() || undefined,
        icon,
        color,
        category,
        frequency,
        smartNudgeEnabled: smartNudge,
      },
      {
        onSuccess: onCreated,
      }
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel}>
          <Text style={styles.cancelText}>{t('common.cancel')}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t('habits.add')}</Text>
        <TouchableOpacity onPress={handleSubmit} disabled={createHabit.isPending}>
          <Text style={[styles.saveText, !name.trim() && { opacity: 0.4 }]}>
            {t('common.save')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Name */}
      <Text style={styles.label}>{t('habits.form.name')}</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder={t('habits.form.namePlaceholder')}
        placeholderTextColor="#9CA3AF"
        autoFocus
      />

      {/* Description */}
      <Text style={styles.label}>{t('habits.form.description')}</Text>
      <TextInput
        style={[styles.input, { height: 80 }]}
        value={description}
        onChangeText={setDescription}
        multiline
        placeholderTextColor="#9CA3AF"
      />

      {/* Icon picker */}
      <Text style={styles.label}>{t('habits.form.icon')}</Text>
      <View style={styles.pickerRow}>
        {ICONS.map((e) => (
          <TouchableOpacity
            key={e}
            style={[styles.iconButton, icon === e && styles.iconSelected]}
            onPress={() => setIcon(e)}
          >
            <Text style={styles.iconText}>{e}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Color picker */}
      <Text style={styles.label}>{t('habits.form.color')}</Text>
      <View style={styles.pickerRow}>
        {COLORS.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorSelected]}
            onPress={() => setColor(c)}
          />
        ))}
      </View>

      {/* Category */}
      <Text style={styles.label}>{t('habits.form.category')}</Text>
      <View style={styles.chipRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, category === cat && styles.chipSelected]}
            onPress={() => setCategory(cat)}
          >
            <Text style={[styles.chipText, category === cat && styles.chipTextSelected]}>
              {t(`habits.categories.${cat}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Frequency */}
      <Text style={styles.label}>{t('habits.form.frequency')}</Text>
      <View style={styles.chipRow}>
        {FREQUENCIES.map((freq) => (
          <TouchableOpacity
            key={freq}
            style={[styles.chip, frequency === freq && styles.chipSelected]}
            onPress={() => setFrequency(freq)}
          >
            <Text style={[styles.chipText, frequency === freq && styles.chipTextSelected]}>
              {t(`habits.frequencies.${freq}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Smart nudge toggle */}
      <View style={styles.toggleRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>{t('habits.form.smartNudge')}</Text>
          <Text style={styles.toggleDesc}>{t('habits.form.smartNudgeDesc')}</Text>
        </View>
        <Switch
          value={smartNudge}
          onValueChange={setSmartNudge}
          trackColor={{ true: '#6366F1' }}
        />
      </View>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', padding: 16, paddingTop: 60 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  cancelText: { fontSize: 16, color: '#6B7280' },
  title: { fontSize: 18, fontWeight: '700', color: '#1F2937' },
  saveText: { fontSize: 16, fontWeight: '700', color: '#6366F1' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 20, marginBottom: 8 },
  input: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconSelected: { borderColor: '#6366F1', backgroundColor: '#EEF2FF' },
  iconText: { fontSize: 24 },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorSelected: { borderColor: '#1F2937' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipSelected: { backgroundColor: '#6366F1', borderColor: '#6366F1' },
  chipText: { fontSize: 13, color: '#6B7280' },
  chipTextSelected: { color: '#FFF', fontWeight: '600' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
  },
  toggleDesc: { fontSize: 13, color: '#9CA3AF', marginTop: 2 },
});
