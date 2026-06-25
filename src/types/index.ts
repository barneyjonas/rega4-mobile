export type MessageStatus = 'pending' | 'sent' | 'read';

export type Message = {
  id: string;
  text: string;
  senderId: string;
  timestamp: number;
  read: boolean;
  status: MessageStatus;
  pendingUntil?: number; // epoch ms — when the 30s hold expires and message is delivered
};

export type Conversation = {
  id: string;
  name: string;
  avatarInitials: string;
  lastMessage: string;
  lastTimestamp: number;
  unreadCount: number;
  isOnline: boolean;
  messages: Message[];
};

export type RootStackParamList = {
  MainTabs: undefined;
  Chat: { conversationId: string; name: string };
};

export type MainTabParamList = {
  ChatList: undefined;
  Settings: undefined;
};
