import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { useLogMood } from '../hooks/useQueries';

const MOODS = [
  { score: 1, emoji: '😫', key: 'mood.terrible', color: '#EF4444' },
  { score: 2, emoji: '😕', key: 'mood.bad', color: '#F97316' },
  { score: 3, emoji: '😐', key: 'mood.okay', color: '#EAB308' },
  { score: 4, emoji: '😊', key: 'mood.good', color: '#22C55E' },
  { score: 5, emoji: '🤩', key: 'mood.amazing', color: '#6366F1' },
];

export function MoodScreen() {
  const { t } = useTranslation();
  const logMood = useLogMood();

  const [score, setScore] = useState(0);
  const [energy, setEnergy] = useState(3);
  const [stress, setStress] = useState(3);
  const [note, setNote] = useState('');

  const selectedMood = MOODS.find((m) => m.score === score);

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
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <Text style={styles.title}>{t('mood.title')}</Text>
      <Text style={styles.subtitle}>
        {new Date().toLocaleDateString('fr-CA', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        })}
      </Text>

      {/* Mood selector card */}
      <View style={styles.card}>
        <View style={styles.moodRow}>
          {MOODS.map((mood) => (
            <TouchableOpacity
              key={mood.score}
              style={[
                styles.moodButton,
                score === mood.score && {
                  backgroundColor: mood.color + '15',
                  borderColor: mood.color,
                  borderWidth: 2,
                },
              ]}
              onPress={() => setScore(mood.score)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.moodEmoji,
                  score === mood.score && { fontSize: 40 },
                ]}
              >
                {mood.emoji}
              </Text>
              <Text
                style={[
                  styles.moodLabel,
                  score === mood.score && {
                    color: mood.color,
                    fontWeight: '700',
                  },
                ]}
              >
                {t(mood.key)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Energy card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardIcon}>⚡</Text>
          <Text style={styles.cardTitle}>{t('mood.energy')}</Text>
        </View>
        <View style={styles.sliderRow}>
          {[1, 2, 3, 4, 5].map((val) => (
            <TouchableOpacity
              key={val}
              style={[
                styles.sliderDot,
                energy >= val && styles.sliderDotEnergy,
              ]}
              onPress={() => setEnergy(val)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.sliderText,
                  energy >= val && styles.sliderTextActive,
                ]}
              >
                {val}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Stress card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardIcon}>🧠</Text>
          <Text style={styles.cardTitle}>{t('mood.stress')}</Text>
        </View>
        <View style={styles.sliderRow}>
          {[1, 2, 3, 4, 5].map((val) => (
            <TouchableOpacity
              key={val}
              style={[
                styles.sliderDot,
                stress >= val && styles.sliderDotStress,
              ]}
              onPress={() => setStress(val)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.sliderText,
                  stress >= val && styles.sliderTextActive,
                ]}
              >
                {val}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Note */}
      <View style={styles.card}>
        <TextInput
          style={styles.noteInput}
          value={note}
          onChangeText={setNote}
          placeholder={t('mood.note')}
          placeholderTextColor="#9CA3AF"
          multiline
        />
      </View>

      {/* Submit */}
      <TouchableOpacity
        onPress={handleSubmit}
        disabled={score === 0 || logMood.isPending}
        activeOpacity={0.8}
        style={{ marginBottom: 40 }}
      >
        <LinearGradient
          colors={
            score > 0
              ? [selectedMood?.color || '#6366F1', '#818CF8']
              : ['#D1D5DB', '#D1D5DB']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.submitButton}
        >
          <Text style={styles.submitText}>{t('common.save')}</Text>
        </LinearGradient>
      </TouchableOpacity>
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
    marginBottom: 24,
    textTransform: 'capitalize',
  },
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardIcon: { fontSize: 20, marginRight: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodButton: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 16,
    flex: 1,
    marginHorizontal: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodEmoji: { fontSize: 32 },
  moodLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '500',
  },
  sliderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  sliderDot: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderDotEnergy: { backgroundColor: '#6366F1' },
  sliderDotStress: { backgroundColor: '#EF4444' },
  sliderText: { fontSize: 16, fontWeight: '700', color: '#9CA3AF' },
  sliderTextActive: { color: '#FFF' },
  noteInput: {
    fontSize: 15,
    color: '#1F2937',
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  submitText: { fontSize: 17, fontWeight: '800', color: '#FFF', letterSpacing: 0.3 },
});
