import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  I18nManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useChatStore } from '../store/chatStore';
import { Avatar } from '../components/Avatar';
import { colors, spacing, fontSize, radius } from '../theme';
import type { Conversation, RootStackParamList } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

function formatTime(ts: number): string {
  const now = Date.now();
  const diff = now - ts;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes} דק'`;
  const hours = Math.floor(diff / 3600000);
  if (hours < 24) return `${hours} שע'`;
  return `${Math.floor(diff / 86400000)} ימים`;
}

function ConversationRow({ item }: { item: Conversation }) {
  const navigation = useNavigation<Nav>();
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => navigation.navigate('Chat', { conversationId: item.id, name: item.name })}
      activeOpacity={0.7}
    >
      <Avatar initials={item.avatarInitials} size={52} isOnline={item.isOnline} />
      <View style={styles.rowContent}>
        <View style={styles.rowHeader}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.time}>{formatTime(item.lastTimestamp)}</Text>
        </View>
        <View style={styles.rowFooter}>
          <Text style={styles.preview} numberOfLines={1}>{item.lastMessage}</Text>
          {item.unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function ChatListScreen() {
  const conversations = useChatStore((s) => s.conversations);
  const sorted = [...conversations].sort((a, b) => b.lastTimestamp - a.lastTimestamp);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>רגע</Text>
        <Text style={styles.headerSub}>הודעות</Text>
      </View>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ConversationRow item={item} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
      />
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
  headerSub: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'right',
    marginTop: 2,
  },
  listContent: {
    paddingVertical: spacing.sm,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  rowContent: {
    flex: 1,
  },
  rowHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  time: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  rowFooter: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  preview: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'right',
  },
  badge: {
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    marginRight: spacing.sm,
  },
  badgeText: {
    color: colors.textPrimary,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.lg,
    opacity: 0.4,
  },
});
