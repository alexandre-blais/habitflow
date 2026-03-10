import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useLogMood } from '../hooks/useQueries';

const MOODS = [
  { score: 1, emoji: '😫', key: 'mood.terrible' },
  { score: 2, emoji: '😕', key: 'mood.bad' },
  { score: 3, emoji: '😐', key: 'mood.okay' },
  { score: 4, emoji: '😊', key: 'mood.good' },
  { score: 5, emoji: '🤩', key: 'mood.amazing' },
];

export function MoodScreen() {
  const { t } = useTranslation();
  const logMood = useLogMood();

  const [score, setScore] = useState(0);
  const [energy, setEnergy] = useState(3);
  const [stress, setStress] = useState(3);
  const [note, setNote] = useState('');

  const handleSubmit = () => {
    if (score === 0) return;

    logMood.mutate(
      {
        score,
        energyLevel: energy,
        stressLevel: stress,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          Alert.alert('', t('mood.logged'));
          setScore(0);
          setNote('');
        },
      }
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('mood.title')}</Text>

      {/* Mood selector */}
      <View style={styles.moodRow}>
        {MOODS.map((mood) => (
          <TouchableOpacity
            key={mood.score}
            style={[styles.moodButton, score === mood.score && styles.moodSelected]}
            onPress={() => setScore(mood.score)}
          >
            <Text style={styles.moodEmoji}>{mood.emoji}</Text>
            <Text style={[styles.moodLabel, score === mood.score && styles.moodLabelSelected]}>
              {t(mood.key)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Energy slider */}
      <View style={styles.sliderSection}>
        <Text style={styles.sliderLabel}>{t('mood.energy')}</Text>
        <View style={styles.sliderRow}>
          {[1, 2, 3, 4, 5].map((val) => (
            <TouchableOpacity
              key={val}
              style={[styles.sliderDot, energy >= val && styles.sliderDotActive]}
              onPress={() => setEnergy(val)}
            >
              <Text style={styles.sliderText}>{val}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Stress slider */}
      <View style={styles.sliderSection}>
        <Text style={styles.sliderLabel}>{t('mood.stress')}</Text>
        <View style={styles.sliderRow}>
          {[1, 2, 3, 4, 5].map((val) => (
            <TouchableOpacity
              key={val}
              style={[styles.sliderDot, stress >= val && styles.sliderDotStress]}
              onPress={() => setStress(val)}
            >
              <Text style={styles.sliderText}>{val}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Note */}
      <TextInput
        style={styles.noteInput}
        value={note}
        onChangeText={setNote}
        placeholder={t('mood.note')}
        placeholderTextColor="#9CA3AF"
        multiline
      />

      {/* Submit */}
      <TouchableOpacity
        style={[styles.submitButton, score === 0 && { opacity: 0.4 }]}
        onPress={handleSubmit}
        disabled={score === 0 || logMood.isPending}
      >
        <Text style={styles.submitText}>{t('common.save')}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: '700', color: '#1F2937', marginBottom: 28 },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  moodButton: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    flex: 1,
    marginHorizontal: 2,
  },
  moodSelected: { backgroundColor: '#EEF2FF' },
  moodEmoji: { fontSize: 36 },
  moodLabel: { fontSize: 11, color: '#6B7280', marginTop: 4, textAlign: 'center' },
  moodLabelSelected: { color: '#6366F1', fontWeight: '700' },
  sliderSection: { marginBottom: 24 },
  sliderLabel: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 12 },
  sliderRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderDot: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderDotActive: { backgroundColor: '#6366F1' },
  sliderDotStress: { backgroundColor: '#EF4444' },
  sliderText: { fontSize: 16, fontWeight: '600', color: '#FFF' },
  noteInput: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    height: 100,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 24,
  },
  submitButton: {
    backgroundColor: '#6366F1',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitText: { fontSize: 18, fontWeight: '700', color: '#FFF' },
});
