import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

const PLANS = [
  {
    key: 'free',
    price: '0',
    features: ['3 habits', 'Basic reminders', 'Streak tracking'],
    color: '#6B7280',
  },
  {
    key: 'pro',
    price: '4.99',
    features: ['Unlimited habits', 'AI smart nudges', 'Analytics dashboard', 'Apple Health sync'],
    color: '#6366F1',
    popular: true,
  },
  {
    key: 'premium',
    price: '7.99',
    features: [
      'Everything in Pro',
      'Mood insights',
      'AI coaching messages',
      'Habit correlations',
      'Priority support',
    ],
    color: '#F59E0B',
  },
];

export function SubscriptionScreen() {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('common.upgrade')}</Text>
      <Text style={styles.subtitle}>
        Débloque le plein potentiel de tes habitudes
      </Text>

      {PLANS.map((plan) => (
        <TouchableOpacity
          key={plan.key}
          style={[
            styles.planCard,
            plan.popular && { borderColor: plan.color, borderWidth: 2 },
          ]}
        >
          {plan.popular && (
            <View style={[styles.badge, { backgroundColor: plan.color }]}>
              <Text style={styles.badgeText}>Populaire</Text>
            </View>
          )}

          <View style={styles.planHeader}>
            <Text style={[styles.planName, { color: plan.color }]}>
              {t(`subscription.${plan.key}`)}
            </Text>
            <Text style={styles.planPrice}>
              {plan.price === '0' ? t('subscription.free') : `$${plan.price}/mo`}
            </Text>
          </View>

          {plan.features.map((feature, i) => (
            <Text key={i} style={styles.feature}>
              ✓ {feature}
            </Text>
          ))}

          <TouchableOpacity
            style={[styles.planButton, { backgroundColor: plan.color }]}
          >
            <Text style={styles.planButtonText}>
              {plan.key === 'free' ? t('subscription.current') : t('subscription.subscribe')}
            </Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: '800', color: '#1F2937', textAlign: 'center' },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  planCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  badge: {
    position: 'absolute',
    top: -12,
    right: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  planName: { fontSize: 22, fontWeight: '800' },
  planPrice: { fontSize: 20, fontWeight: '700', color: '#1F2937' },
  feature: { fontSize: 14, color: '#374151', marginBottom: 6, paddingLeft: 4 },
  planButton: {
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  planButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
