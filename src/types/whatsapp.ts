export type TabId = 'chats' | 'status' | 'calls' | 'settings';

export type DetailRoute =
  | { type: 'none' }
  | { type: 'chat'; chatId: string; highlightMessageId?: string }
  | { type: 'contact_info'; contactId: string; chatId?: string }
  | { type: 'edit_contact'; contactId: string }
  | { type: 'edit_profile' }
  | { type: 'starred' }
  | { type: 'account' }
  | { type: 'chats_settings' }
  | { type: 'notifications' }
  | { type: 'storage' };

export type MessageType = 'text' | 'image' | 'document' | 'location' | 'contact' | 'poll' | 'audio';

export type MessageStatus = 'sent' | 'delivered' | 'read';

export interface PollOption {
  id: string;
  text: string;
  votes: number;
  votedByMe?: boolean;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string; // 'me' or contactId
  senderName?: string; // used in groups
  text: string;
  type: MessageType;
  timestamp: string; // ISO string
  status: MessageStatus;
  starred?: boolean;
  replyToId?: string;
  reactions?: string[];
  attachment?: {
    title?: string;
    subtitle?: string;
    size?: string;
    imageUrl?: string;
    duration?: string;
    coordinates?: string;
    pollOptions?: PollOption[];
    contactPhone?: string;
  };
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  about: string;
  avatarUrl?: string;
  avatarColor: string;
  isOnline?: boolean;
  lastSeen: string;
  label?: string;
  isBlocked?: boolean;
  disappearingMessages?: 'Off' | '24 hours' | '7 days' | '90 days';
  customTone?: string;
}

export interface ChatThread {
  id: string;
  contactId: string;
  isGroup?: boolean;
  groupName?: string;
  groupMembers?: string[];
  groupAvatarColor?: string;
  pinned?: boolean;
  muted?: boolean;
  archived?: boolean;
  unreadCount: number;
  storageMB: number;
  lastMessagePreview?: string;
  lastMessageTime: string; // ISO
}

export interface StatusUpdate {
  id: string;
  contactId: string; // 'me' or contactId
  type: 'text' | 'image';
  text?: string;
  bgColor?: string;
  imageUrl?: string;
  caption?: string;
  timestamp: string;
  viewed: boolean;
  muted?: boolean;
}

export interface CallLog {
  id: string;
  contactId: string;
  type: 'voice' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  timestamp: string;
  duration?: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  about: string;
  avatarUrl?: string;
  avatarColor: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type WallpaperId = 'default' | 'sage' | 'slate' | 'warm' | 'solid';
export type FontSizeOption = 'Small' | 'Medium' | 'Large';
export type PrivacyOption = 'Everyone' | 'My contacts' | 'Nobody';
export type MediaQuality = 'Auto (recommended)' | 'Best quality' | 'Data saver';

export interface AutoDownloadRules {
  photos: boolean;
  audio: boolean;
  videos: boolean;
  documents: boolean;
}

export interface AppSettings {
  theme: ThemeMode;
  wallpaper: WallpaperId;
  fontSize: FontSizeOption;
  enterIsSend: boolean;
  mediaVisibility: boolean;
  keepArchived: boolean;
  backupFrequency: 'Never' | 'Only when I tap Back up' | 'Daily' | 'Weekly' | 'Monthly';
  lastBackupTime: string;
  // Account & Privacy
  privacyLastSeen: PrivacyOption;
  privacyProfilePhoto: PrivacyOption;
  privacyAbout: PrivacyOption;
  readReceipts: boolean;
  securityNotifications: boolean;
  twoStepPin: string | null;
  // Notifications
  conversationTones: boolean;
  msgTone: string;
  msgVibrate: string;
  msgLight: string;
  msgHighPriority: boolean;
  msgReactions: boolean;
  grpTone: string;
  grpVibrate: string;
  grpHighPriority: boolean;
  callRingtone: string;
  callVibrate: string;
  // Data & Storage
  useLessDataForCalls: boolean;
  mediaQuality: MediaQuality;
  autoDownloadMobile: AutoDownloadRules;
  autoDownloadWifi: AutoDownloadRules;
  autoDownloadRoaming: AutoDownloadRules;
  networkSentMB: number;
  networkReceivedMB: number;
}

export interface ActiveCallSession {
  contactId: string;
  type: 'voice' | 'video';
  startedAt: number;
  muted: boolean;
  speaker: boolean;
  videoOff: boolean;
}

export interface ToastItem {
  id: string;
  message: string;
}
