import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ProgressRingProps {
  progress: number; // 0-1
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
}

export function ProgressRing({
  progress,
  size = 80,
  color = '#6366F1',
  label,
}: ProgressRingProps) {
  const percentage = Math.round(progress * 100);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Simple circle progress using border */}
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: '#E5E7EB',
          },
        ]}
      />
      <View style={styles.inner}>
        <Text style={[styles.percentage, { color }]}>{percentage}%</Text>
        {label && <Text style={styles.label}>{label}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center', alignItems: 'center' },
  ring: { position: 'absolute', borderWidth: 6 },
  inner: { alignItems: 'center' },
  percentage: { fontSize: 20, fontWeight: '800' },
  label: { fontSize: 10, color: '#6B7280', marginTop: 2 },
});
