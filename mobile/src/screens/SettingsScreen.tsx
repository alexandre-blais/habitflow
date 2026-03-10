import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

export function SettingsScreen() {
  const { t } = useTranslation();
  const [winterMode, setWinterMode] = React.useState(false);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>{t('settings.title')}</Text>

      {/* Profile card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>A</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>Alexandre</Text>
          <View style={styles.tierBadge}>
            <Text style={styles.tierBadgeText}>{t('subscription.free')}</Text>
          </View>
        </View>
        <Text style={styles.chevron}>›</Text>
      </View>

      {/* General section */}
      <Text style={styles.sectionLabel}>{t('settings.general')}</Text>
      <View style={styles.section}>
        <SettingsRow icon="🌐" label={t('settings.language')} value="Français (QC)" />
        <SettingsRow icon="🔔" label={t('settings.notifications')} value="On" />
        <SettingsRow
          icon="⭐"
          label={t('settings.subscription')}
          value={t('common.upgrade')}
          accent
        />
      </View>

      {/* Preferences */}
      <Text style={styles.sectionLabel}>{t('settings.preferences')}</Text>
      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={styles.rowIcon}>❄️</Text>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>{t('settings.winterMode')}</Text>
            <Text style={styles.rowDesc}>{t('settings.winterModeDesc')}</Text>
          </View>
          <Switch
            value={winterMode}
            onValueChange={setWinterMode}
            trackColor={{ true: '#6366F1', false: '#E5E7EB' }}
            thumbColor={winterMode ? '#FFF' : '#FFF'}
          />
        </View>
      </View>

      {/* About */}
      <Text style={styles.sectionLabel}>{t('settings.about')}</Text>
      <View style={styles.section}>
        <SettingsRow icon="ℹ️" label="HabitFlow" value="v1.0.0" />
        <TouchableOpacity style={[styles.row, styles.rowLast]}>
          <Text style={styles.rowIcon}>🚪</Text>
          <View style={styles.rowContent}>
            <Text style={[styles.rowLabel, { color: '#EF4444' }]}>
              {t('settings.logout')}
            </Text>
          </View>
          <Text style={[styles.chevron, { color: '#EF4444' }]}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  accent,
}: {
  icon: string;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.row} activeOpacity={0.6}>
      <Text style={styles.rowIcon}>{icon}</Text>
      <View style={styles.rowContent}>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Text style={[styles.rowValue, accent && styles.rowValueAccent]}>
        {value}
      </Text>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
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
    marginBottom: 20,
  },

  // Profile
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
    shadowColor: '#6366F1',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#FFF' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: '700', color: '#1F2937' },
  tierBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  tierBadgeText: { fontSize: 12, fontWeight: '700', color: '#6366F1' },

  // Section
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 4,
  },
  section: {
    backgroundColor: '#FFF',
    borderRadius: 18,
    marginBottom: 24,
    overflow: 'hidden',
    shadowColor: '#6366F1',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },

  // Row
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F3F4F6',
  },
  rowLast: { borderBottomWidth: 0 },
  rowIcon: { fontSize: 20, marginRight: 12 },
  rowContent: { flex: 1 },
  rowLabel: { fontSize: 15, fontWeight: '500', color: '#1F2937' },
  rowDesc: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  rowValue: { fontSize: 14, color: '#6B7280', marginRight: 8 },
  rowValueAccent: { color: '#6366F1', fontWeight: '700' },
  chevron: { fontSize: 22, color: '#D1D5DB', fontWeight: '300' },
});
