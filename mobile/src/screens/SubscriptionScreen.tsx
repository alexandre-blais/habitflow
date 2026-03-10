import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';

const PLANS = [
  {
    key: 'free',
    price: '0',
    features: ['3 habits', 'Basic reminders', 'Streak tracking'],
    gradient: ['#6B7280', '#9CA3AF'] as [string, string],
    icon: '🆓',
  },
  {
    key: 'pro',
    price: '4.99',
    features: ['Unlimited habits', 'AI smart nudges', 'Analytics dashboard', 'Apple Health sync'],
    gradient: ['#6366F1', '#818CF8'] as [string, string],
    icon: '⚡',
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
    gradient: ['#F59E0B', '#FBBF24'] as [string, string],
    icon: '👑',
  },
];

export function SubscriptionScreen() {
  const { t } = useTranslation();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <Text style={styles.title}>{t('common.upgrade')}</Text>
      <Text style={styles.subtitle}>
        Débloque le plein potentiel de tes habitudes
      </Text>

      {PLANS.map((plan) => (
        <View
          key={plan.key}
          style={[
            styles.planCard,
            plan.popular && styles.planCardPopular,
          ]}
        >
          {plan.popular && (
            <LinearGradient
              colors={plan.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.badge}
            >
              <Text style={styles.badgeText}>Populaire</Text>
            </LinearGradient>
          )}

          <View style={styles.planHeader}>
            <View style={styles.planNameRow}>
              <Text style={styles.planIcon}>{plan.icon}</Text>
              <Text style={[styles.planName, { color: plan.gradient[0] }]}>
                {t(`subscription.${plan.key}`)}
              </Text>
            </View>
            <Text style={styles.planPrice}>
              {plan.price === '0' ? (
                <Text style={styles.planFree}>{t('subscription.free')}</Text>
              ) : (
                <>
                  <Text style={styles.planDollar}>$</Text>
                  {plan.price}
                  <Text style={styles.planPeriod}>/mo</Text>
                </>
              )}
            </Text>
          </View>

          <View style={styles.featureList}>
            {plan.features.map((feature, i) => (
              <View key={i} style={styles.featureRow}>
                <Text style={[styles.featureCheck, { color: plan.gradient[0] }]}>✓</Text>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity activeOpacity={0.8} style={{ borderRadius: 14, overflow: 'hidden' }}>
            <LinearGradient
              colors={plan.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.planButton}
            >
              <Text style={styles.planButtonText}>
                {plan.key === 'free' ? t('subscription.current') : t('subscription.subscribe')}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ))}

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
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 28,
    lineHeight: 22,
  },

  // Plan Card
  planCard: {
    backgroundColor: '#FFF',
    borderRadius: 22,
    padding: 22,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    shadowColor: '#6366F1',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  planCardPopular: {
    borderColor: '#6366F1',
    borderWidth: 2,
    shadowOpacity: 0.12,
  },
  badge: {
    position: 'absolute',
    top: -13,
    right: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeText: { color: '#FFF', fontSize: 12, fontWeight: '800' },

  // Plan header
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  planNameRow: { flexDirection: 'row', alignItems: 'center' },
  planIcon: { fontSize: 24, marginRight: 8 },
  planName: { fontSize: 22, fontWeight: '800' },
  planPrice: { fontSize: 24, fontWeight: '800', color: '#1F2937' },
  planFree: { fontSize: 18, fontWeight: '700', color: '#6B7280' },
  planDollar: { fontSize: 16, fontWeight: '600' },
  planPeriod: { fontSize: 14, fontWeight: '500', color: '#6B7280' },

  // Features
  featureList: { marginBottom: 18 },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureCheck: { fontSize: 15, fontWeight: '800', marginRight: 10 },
  featureText: { fontSize: 14, color: '#374151', fontWeight: '500' },

  // Button
  planButton: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  planButtonText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
});
