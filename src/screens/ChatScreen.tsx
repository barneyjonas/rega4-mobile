import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useChatStore } from '../store/chatStore';
import { Avatar } from '../components/Avatar';
import { colors, spacing, fontSize, radius } from '../theme';
import type { Message, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

function formatTimestamp(ts: number): string {
  const d = new Date(ts);
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

function PendingCountdown({ pendingUntil, onDeliver, onCancel }: {
  pendingUntil: number;
  onDeliver: () => void;
  onCancel: () => void;
}) {
  const [secsLeft, setSecsLeft] = useState(() => Math.ceil((pendingUntil - Date.now()) / 1000));

  useEffect(() => {
    const tick = setInterval(() => {
      const s = Math.ceil((pendingUntil - Date.now()) / 1000);
      if (s <= 0) {
        clearInterval(tick);
        setSecsLeft(0);
      } else {
        setSecsLeft(s);
      }
    }, 500);
    return () => clearInterval(tick);
  }, [pendingUntil]);

  return (
    <View style={pendingStyles.row}>
      <TouchableOpacity onPress={onCancel} style={pendingStyles.cancelBtn}>
        <Text style={pendingStyles.cancelText}>ביטול</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onDeliver} style={pendingStyles.deliverBtn}>
        <Text style={pendingStyles.deliverText}>שלח עכשיו</Text>
      </TouchableOpacity>
      <Text style={pendingStyles.timer}>{secsLeft > 0 ? `${secsLeft}ש׳` : '⏳'}</Text>
    </View>
  );
}

const pendingStyles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    paddingRight: 4,
  },
  timer: {
    fontSize: 11,
    color: colors.textSecondary,
    minWidth: 26,
    textAlign: 'right',
  },
  deliverBtn: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: colors.accent,
  },
  deliverText: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  cancelBtn: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: colors.border,
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: 11,
  },
});

function MessageBubble({
  msg, isMine, conversationId,
}: {
  msg: Message;
  isMine: boolean;
  conversationId: string;
}) {
  const deliverMessage = useChatStore((s) => s.deliverMessage);
  const cancelMessage = useChatStore((s) => s.cancelMessage);
  const isPending = msg.status === 'pending';

  return (
    <View style={[styles.bubbleWrap, isMine ? styles.bubbleWrapRight : styles.bubbleWrapLeft]}>
      <View style={[
        styles.bubble,
        isMine ? styles.bubbleMine : styles.bubbleOther,
        isPending && styles.bubblePending,
      ]}>
        <Text style={[styles.bubbleText, !isMine && styles.bubbleTextOther]}>{msg.text}</Text>
        <Text style={[styles.bubbleTime, !isMine && styles.bubbleTimeOther]}>
          {formatTimestamp(msg.timestamp)}
          {isMine && msg.status === 'sent' && '  ✓'}
          {isMine && msg.status === 'read' && '  ✓✓'}
          {isMine && isPending && '  ⏸'}
        </Text>
      </View>
      {isPending && msg.pendingUntil && (
        <PendingCountdown
          pendingUntil={msg.pendingUntil}
          onDeliver={() => deliverMessage(conversationId, msg.id)}
          onCancel={() => cancelMessage(conversationId, msg.id)}
        />
      )}
    </View>
  );
}

export function ChatScreen() {
  const route = useRoute<Props['route']>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { conversationId, name } = route.params;

  const conversations = useChatStore((s) => s.conversations);
  const myId = useChatStore((s) => s.myId);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const markRead = useChatStore((s) => s.markRead);

  const conversation = conversations.find((c) => c.id === conversationId);
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    markRead(conversationId);
  }, [conversationId]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text) return;
    sendMessage(conversationId, text);
    setInput('');
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [input, conversationId, sendMessage]);

  const messages = conversation?.messages ?? [];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>{'→'}</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{name}</Text>
          {conversation?.isOnline && <Text style={styles.headerOnline}>מחובר</Text>}
        </View>
        <Avatar
          initials={conversation?.avatarInitials ?? '?'}
          size={38}
          isOnline={conversation?.isOnline}
        />
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageBubble
              msg={item}
              isMine={item.senderId === myId}
              conversationId={conversationId}
            />
          )}
          contentContainerStyle={styles.messageList}
          onLayout={() => listRef.current?.scrollToEnd({ animated: false })}
        />

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="הקלד הודעה..."
            placeholderTextColor={colors.textSecondary}
            multiline
            textAlign="right"
            returnKeyType="default"
          />
          <TouchableOpacity
            style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!input.trim()}
            activeOpacity={0.7}
          >
            <Text style={styles.sendIcon}>{'←'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  backBtn: { padding: spacing.sm, marginLeft: 'auto' },
  backText: { fontSize: fontSize.xl, color: colors.accent, fontWeight: '700' },
  headerInfo: { flex: 1, alignItems: 'flex-end' },
  headerName: { fontSize: fontSize.lg, fontWeight: '700', color: colors.textPrimary, textAlign: 'right' },
  headerOnline: { fontSize: fontSize.xs, color: colors.onlineGreen, textAlign: 'right', marginTop: 2 },
  messageList: { paddingHorizontal: spacing.md, paddingVertical: spacing.lg, gap: spacing.sm },
  bubbleWrap: { marginBottom: spacing.xs },
  bubbleWrapRight: { alignItems: 'flex-end' },
  bubbleWrapLeft: { alignItems: 'flex-start' },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  bubbleMine: { backgroundColor: colors.bubbleSelf, borderBottomRightRadius: radius.sm },
  bubblePending: { opacity: 0.6 },
  bubbleOther: {
    backgroundColor: colors.bubbleOther,
    borderBottomLeftRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleText: { color: colors.textPrimary, fontSize: fontSize.md, textAlign: 'right', writingDirection: 'rtl' },
  bubbleTextOther: { color: colors.textPrimary },
  bubbleTime: { color: 'rgba(255,255,255,0.5)', fontSize: fontSize.xs, marginTop: 4, textAlign: 'left' },
  bubbleTimeOther: { color: colors.textSecondary },
  inputBar: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    backgroundColor: colors.inputBg,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.textPrimary,
    fontSize: fontSize.md,
    maxHeight: 120,
    textAlign: 'right',
  },
  sendBtn: {
    width: 44, height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendIcon: { color: colors.textPrimary, fontSize: fontSize.lg, fontWeight: '700' },
});
