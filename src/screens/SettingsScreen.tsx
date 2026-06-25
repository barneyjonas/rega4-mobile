import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../components/Avatar';
import { colors, spacing, fontSize, radius } from '../theme';

type SettingRow = { label: string; value?: string; onPress?: () => void };

function SettingsRow({ label, value, onPress }: SettingRow) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <Text style={styles.rowLabel}>{label}</Text>
      {value !== undefined && <Text style={styles.rowValue}>{value}</Text>}
    </TouchableOpacity>
  );
}

export function SettingsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>הגדרות</Text>
      </View>

      {/* Profile card */}
      <View style={styles.profileCard}>
        <Avatar initials="יב" size={72} isOnline />
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>יואב ברני</Text>
          <Text style={styles.profilePhone}>+972 50-000-0000</Text>
        </View>
      </View>

      {/* Settings sections */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>חשבון</Text>
        <SettingsRow label="פרטי חשבון" value={'>'} />
        <View style={styles.divider} />
        <SettingsRow label="פרטיות" value={'>'} />
        <View style={styles.divider} />
        <SettingsRow label="אבטחה" value={'>'} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>העדפות</Text>
        <SettingsRow label="שפה" value="עברית" />
        <View style={styles.divider} />
        <SettingsRow label="התראות" value={'>'} />
        <View style={styles.divider} />
        <SettingsRow label="מראה" value="כהה" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>אפליקציה</Text>
        <SettingsRow label="אודות רגע" value={'>'} />
        <View style={styles.divider} />
        <SettingsRow label="גרסה" value="0.1.0" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  profileCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  profileInfo: {
    alignItems: 'flex-end',
  },
  profileName: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  profilePhone: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 4,
  },
  section: {
    marginTop: spacing.xl,
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textAlign: 'right',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  rowLabel: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
    textAlign: 'right',
  },
  rowValue: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
});
