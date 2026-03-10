import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

interface OnboardingProps {
  onComplete: () => void;
}

const STEPS = [
  { key: '1', emoji: '🎯', titleKey: 'onboarding.step1Title', descKey: 'onboarding.step1Desc' },
  { key: '2', emoji: '🧠', titleKey: 'onboarding.step2Title', descKey: 'onboarding.step2Desc' },
  { key: '3', emoji: '📊', titleKey: 'onboarding.step3Title', descKey: 'onboarding.step3Desc' },
];

export function OnboardingScreen({ onComplete }: OnboardingProps) {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);

  const renderStep = ({ item }: { item: (typeof STEPS)[number] }) => (
    <View style={styles.slide}>
      <Text style={styles.emoji}>{item.emoji}</Text>
      <Text style={styles.stepTitle}>{t(item.titleKey)}</Text>
      <Text style={styles.stepDesc}>{t(item.descKey)}</Text>
    </View>
  );

  const isLastStep = currentIndex === STEPS.length - 1;

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>{t('onboarding.welcome')}</Text>
      <Text style={styles.subtitle}>{t('onboarding.subtitle')}</Text>

      <FlatList
        data={STEPS}
        renderItem={renderStep}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        keyExtractor={(item) => item.key}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {STEPS.map((_, i) => (
          <View key={i} style={[styles.dot, i === currentIndex && styles.dotActive]} />
        ))}
      </View>

      {/* Buttons */}
      <View style={styles.buttons}>
        <TouchableOpacity onPress={onComplete}>
          <Text style={styles.skipText}>{t('onboarding.skip')}</Text>
        </TouchableOpacity>

        {isLastStep && (
          <TouchableOpacity style={styles.startButton} onPress={onComplete}>
            <Text style={styles.startButtonText}>{t('onboarding.getStarted')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#6366F1',
    paddingTop: 100,
    alignItems: 'center',
  },
  welcome: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#C7D2FE',
    marginTop: 8,
    marginBottom: 40,
  },
  slide: {
    width,
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emoji: { fontSize: 80, marginBottom: 24 },
  stepTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  stepDesc: {
    fontSize: 16,
    color: '#C7D2FE',
    textAlign: 'center',
    lineHeight: 24,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dotActive: { backgroundColor: '#FFF', width: 24 },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 24,
    paddingBottom: 50,
    marginTop: 40,
  },
  skipText: { fontSize: 16, color: '#C7D2FE' },
  startButton: {
    backgroundColor: '#FFF',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#6366F1',
  },
});
