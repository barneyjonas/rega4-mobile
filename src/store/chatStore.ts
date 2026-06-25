import { create } from 'zustand';
import type { Conversation, Message } from '../types';

const MY_ID = 'me';
const HOLD_MS = 30_000; // 30-second hold before delivery

const seed = (status: Message['status'] = 'sent'): Omit<Message, 'id' | 'text' | 'senderId' | 'timestamp'> => ({
  read: true,
  status,
});

const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    name: 'אמא',
    avatarInitials: 'אמ',
    lastMessage: 'תאכל משהו בבקשה 🙏',
    lastTimestamp: Date.now() - 1000 * 60 * 5,
    unreadCount: 2,
    isOnline: true,
    messages: [
      { id: 'm1', text: 'שלום אמא', senderId: MY_ID, timestamp: Date.now() - 1000 * 60 * 10, read: true, status: 'sent' },
      { id: 'm2', text: 'תאכל משהו בבקשה 🙏', senderId: '1', timestamp: Date.now() - 1000 * 60 * 5, read: false, status: 'read' },
    ],
  },
  {
    id: '2',
    name: 'יובל',
    avatarInitials: 'יו',
    lastMessage: 'מתי אתה מגיע?',
    lastTimestamp: Date.now() - 1000 * 60 * 30,
    unreadCount: 0,
    isOnline: false,
    messages: [
      { id: 'm3', text: 'היי!', senderId: '2', timestamp: Date.now() - 1000 * 60 * 45, read: true, status: 'sent' },
      { id: 'm4', text: 'מתי אתה מגיע?', senderId: '2', timestamp: Date.now() - 1000 * 60 * 30, read: true, status: 'sent' },
    ],
  },
  {
    id: '3',
    name: 'קבוצת עבודה',
    avatarInitials: 'עב',
    lastMessage: 'הפגישה נדחית לשלישי',
    lastTimestamp: Date.now() - 1000 * 60 * 60 * 2,
    unreadCount: 5,
    isOnline: false,
    messages: [
      { id: 'm5', text: 'הפגישה נדחית לשלישי', senderId: '3', timestamp: Date.now() - 1000 * 60 * 60 * 2, read: false, status: 'sent' },
    ],
  },
  {
    id: '4',
    name: 'שיר',
    avatarInitials: 'שי',
    lastMessage: 'תראה את הסרטון הזה 😂',
    lastTimestamp: Date.now() - 1000 * 60 * 60 * 5,
    unreadCount: 1,
    isOnline: true,
    messages: [
      { id: 'm6', text: 'תראה את הסרטון הזה 😂', senderId: '4', timestamp: Date.now() - 1000 * 60 * 60 * 5, read: false, status: 'sent' },
    ],
  },
];

type ChatState = {
  myId: string;
  conversations: Conversation[];
  sendMessage: (conversationId: string, text: string) => void;
  deliverMessage: (conversationId: string, messageId: string) => void;
  cancelMessage: (conversationId: string, messageId: string) => void;
  markRead: (conversationId: string) => void;
  receiveIncoming: (conversationId: string) => void;
};

// Timers stored outside Zustand to avoid serialization issues
const pendingTimers: Record<string, ReturnType<typeof setTimeout>> = {};

export const useChatStore = create<ChatState>((set, get) => ({
  myId: MY_ID,
  conversations: SEED_CONVERSATIONS,

  sendMessage: (conversationId, text) => {
    const id = `msg-${Date.now()}`;
    const now = Date.now();
    const newMsg: Message = {
      id,
      text,
      senderId: MY_ID,
      timestamp: now,
      read: true,
      status: 'pending',
      pendingUntil: now + HOLD_MS,
    };

    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, newMsg] }
          : c
      ),
    }));

    // Auto-deliver after 30s
    pendingTimers[id] = setTimeout(() => {
      get().deliverMessage(conversationId, id);
    }, HOLD_MS);
  },

  deliverMessage: (conversationId, messageId) => {
    clearTimeout(pendingTimers[messageId]);
    delete pendingTimers[messageId];
    set((state) => ({
      conversations: state.conversations.map((c) => {
        if (c.id !== conversationId) return c;
        const messages = c.messages.map((m) =>
          m.id === messageId ? { ...m, status: 'sent' as const, pendingUntil: undefined } : m
        );
        const lastSent = [...messages].reverse().find((m) => m.status === 'sent' || m.status === 'read');
        return {
          ...c,
          messages,
          lastMessage: lastSent?.text ?? c.lastMessage,
          lastTimestamp: lastSent?.timestamp ?? c.lastTimestamp,
        };
      }),
    }));
  },

  cancelMessage: (conversationId, messageId) => {
    clearTimeout(pendingTimers[messageId]);
    delete pendingTimers[messageId];
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id !== conversationId
          ? c
          : { ...c, messages: c.messages.filter((m) => m.id !== messageId) }
      ),
    }));
  },

  // When the other person replies, immediately deliver all our pending messages
  receiveIncoming: (conversationId) => {
    const state = get();
    const conv = state.conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    conv.messages
      .filter((m) => m.senderId === MY_ID && m.status === 'pending')
      .forEach((m) => state.deliverMessage(conversationId, m.id));
  },

  markRead: (conversationId) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, unreadCount: 0, messages: c.messages.map((m) => ({ ...m, read: true })) }
          : c
      ),
    }));
  },
}));
