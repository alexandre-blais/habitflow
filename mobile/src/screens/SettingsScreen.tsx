import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

export function SettingsScreen() {
  const { t } = useTranslation();
  const [winterMode, setWinterMode] = React.useState(false);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{t('settings.title')}</Text>

      <View style={styles.section}>
        <SettingsRow label={t('settings.profile')} value="Alexandre" />
        <SettingsRow label={t('settings.language')} value="Français (QC)" />
        <SettingsRow label={t('settings.notifications')} value="On" />
        <SettingsRow
          label={t('settings.subscription')}
          value={t('subscription.free')}
          accent
        />
      </View>

      <View style={styles.section}>
        <View style={styles.row}>
          <View>
            <Text style={styles.rowLabel}>{t('settings.winterMode')}</Text>
            <Text style={styles.rowDesc}>{t('settings.winterModeDesc')}</Text>
          </View>
          <Switch
            value={winterMode}
            onValueChange={setWinterMode}
            trackColor={{ true: '#6366F1' }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.row}>
          <Text style={styles.rowLabel}>{t('settings.about')}</Text>
          <Text style={styles.rowValue}>v1.0.0</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.row}>
          <Text style={[styles.rowLabel, { color: '#EF4444' }]}>
            {t('settings.logout')}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function SettingsRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, accent && { color: '#6366F1', fontWeight: '600' }]}>
        {value}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB', padding: 16, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: '700', color: '#1F2937', marginBottom: 20 },
  section: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  rowLabel: { fontSize: 16, color: '#1F2937' },
  rowValue: { fontSize: 16, color: '#6B7280' },
  rowDesc: { fontSize: 13, color: '#9CA3AF', marginTop: 2 },
});
