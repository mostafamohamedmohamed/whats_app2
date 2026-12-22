import { AppSettings, CallLog, ChatMessage, ChatThread, Contact, StatusUpdate, UserProfile } from '../types/whatsapp';

export const ASSET_IMAGES = {
  user: '/src/assets/images/avatar_user_1797948941168.jpg',
  maya: '/src/assets/images/avatar_maya_1797948941905.jpg',
  david: '/src/assets/images/avatar_david_1797948940950.jpg',
  elena: '/src/assets/images/avatar_elena_1797948942704.jpg',
  kenji: '/src/assets/images/avatar_kenji_1797948941529.jpg',
  statusMountain: '/src/assets/images/status_mountain_1797948941453.jpg',
};

export const COUNTRIES = [
  { name: 'United States', code: '+1', iso: 'US' },
  { name: 'United Kingdom', code: '+44', iso: 'GB' },
  { name: 'Germany', code: '+49', iso: 'DE' },
  { name: 'France', code: '+33', iso: 'FR' },
  { name: 'India', code: '+91', iso: 'IN' },
  { name: 'Japan', code: '+81', iso: 'JP' },
  { name: 'Canada', code: '+1', iso: 'CA' },
  { name: 'Australia', code: '+61', iso: 'AU' },
  { name: 'Brazil', code: '+55', iso: 'BR' },
  { name: 'Spain', code: '+34', iso: 'ES' },
];

export const ABOUT_PRESETS = [
  'Available',
  'Busy',
  'At work',
  'In a meeting',
  'Battery about to die',
  'Can\'t talk, WhatsApp only',
  'At the gym',
  'Sleeping',
];

export const INITIAL_USER_PROFILE: UserProfile = {
  name: 'Hannah Brooks',
  phone: '+1 415 890 4421',
  about: 'Available · Designing calmly in San Francisco',
  avatarUrl: ASSET_IMAGES.user,
  avatarColor: '#008069',
};

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'maya',
    firstName: 'Maya',
    lastName: 'Patel',
    phone: '+1 415 555 0142',
    about: 'Product designer · Coffee & typography',
    avatarUrl: ASSET_IMAGES.maya,
    avatarColor: '#0F766E',
    isOnline: true,
    lastSeen: 'online',
    label: 'Work',
    disappearingMessages: 'Off',
    customTone: 'Default (Signal)',
  },
  {
    id: 'david',
    firstName: 'David',
    lastName: 'Okafor',
    phone: '+1 646 555 0198',
    about: 'Architect · Always sketching floor plans',
    avatarUrl: ASSET_IMAGES.david,
    avatarColor: '#1D4ED8',
    isOnline: false,
    lastSeen: 'today at 09:42',
    label: 'Friends',
    disappearingMessages: 'Off',
    customTone: 'Default (Signal)',
  },
  {
    id: 'elena',
    firstName: 'Elena',
    lastName: 'Richter',
    phone: '+49 30 5550 1823',
    about: 'Traveling light · Berlin ↔ Lisbon',
    avatarUrl: ASSET_IMAGES.elena,
    avatarColor: '#B45309',
    isOnline: true,
    lastSeen: 'online',
    label: 'Family',
    disappearingMessages: '7 days',
    customTone: 'Chime',
  },
  {
    id: 'kenji',
    firstName: 'Kenji',
    lastName: 'Takahashi',
    phone: '+81 3 5550 7741',
    about: 'Pour-over enthusiast & mobile engineer',
    avatarUrl: ASSET_IMAGES.kenji,
    avatarColor: '#4338CA',
    isOnline: false,
    lastSeen: 'yesterday at 22:15',
    label: 'Work',
    disappearingMessages: 'Off',
    customTone: 'Default (Signal)',
  },
  {
    id: 'sofia',
    firstName: 'Sofia',
    lastName: 'Mendes',
    phone: '+351 21 555 0114',
    about: 'At the studio until 6pm',
    avatarColor: '#BE185D',
    isOnline: false,
    lastSeen: 'today at 08:11',
    label: 'Friends',
    disappearingMessages: 'Off',
    customTone: 'Default (Signal)',
  },
  {
    id: 'omar',
    firstName: 'Omar',
    lastName: 'Haddad',
    phone: '+44 20 7946 0521',
    about: 'Available',
    avatarColor: '#0369A1',
    isOnline: false,
    lastSeen: 'yesterday at 18:30',
    label: 'Work',
    disappearingMessages: 'Off',
    customTone: 'Default (Signal)',
  },
];

const minsAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600000).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'chat-maya',
    contactId: 'maya',
    pinned: true,
    unreadCount: 2,
    storageMB: 142.8,
    lastMessageTime: minsAgo(4),
  },
  {
    id: 'chat-design-group',
    contactId: 'maya',
    isGroup: true,
    groupName: 'Studio Design Sync',
    groupMembers: ['maya', 'kenji', 'david'],
    groupAvatarColor: '#008069',
    pinned: false,
    unreadCount: 4,
    storageMB: 318.4,
    lastMessageTime: minsAgo(26),
  },
  {
    id: 'chat-elena',
    contactId: 'elena',
    unreadCount: 0,
    storageMB: 96.2,
    lastMessageTime: hoursAgo(2),
  },
  {
    id: 'chat-david',
    contactId: 'david',
    unreadCount: 0,
    storageMB: 64.5,
    lastMessageTime: hoursAgo(5),
  },
  {
    id: 'chat-kenji',
    contactId: 'kenji',
    muted: true,
    unreadCount: 0,
    storageMB: 214.0,
    lastMessageTime: daysAgo(1),
  },
  {
    id: 'chat-sofia',
    contactId: 'sofia',
    unreadCount: 0,
    storageMB: 28.4,
    lastMessageTime: daysAgo(2),
  },
  {
    id: 'chat-omar',
    contactId: 'omar',
    archived: true,
    unreadCount: 0,
    storageMB: 15.6,
    lastMessageTime: daysAgo(5),
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  // Maya
  {
    id: 'm-1',
    chatId: 'chat-maya',
    senderId: 'maya',
    text: 'Hey Hannah! Did you get a chance to review the Android navigation spacing?',
    type: 'text',
    timestamp: minsAgo(38),
    status: 'read',
  },
  {
    id: 'm-2',
    chatId: 'chat-maya',
    senderId: 'me',
    text: 'Yes! I tightened the bottom bar height and bumped the tap targets to 48dp so one-handed use feels effortless.',
    type: 'text',
    timestamp: minsAgo(31),
    status: 'read',
    starred: true,
  },
  {
    id: 'm-3',
    chatId: 'chat-maya',
    senderId: 'maya',
    text: 'That looks super clean. Sending over the updated spec PDF too.',
    type: 'document',
    timestamp: minsAgo(19),
    status: 'read',
    attachment: {
      title: 'Android_Nav_Specs_Q4.pdf',
      subtitle: 'PDF Document',
      size: '2.4 MB',
    },
  },
  {
    id: 'm-4',
    chatId: 'chat-maya',
    senderId: 'maya',
    text: 'Also, are we still meeting at Sightglass at 11?',
    type: 'text',
    timestamp: minsAgo(6),
    status: 'delivered',
  },
  {
    id: 'm-5',
    chatId: 'chat-maya',
    senderId: 'maya',
    text: 'I can grab the corner table near the window.',
    type: 'text',
    timestamp: minsAgo(4),
    status: 'delivered',
  },

  // Studio Design Sync Group
  {
    id: 'g-1',
    chatId: 'chat-design-group',
    senderId: 'kenji',
    senderName: 'Kenji Takahashi',
    text: 'Uploaded the dark theme contrast check—all bubble tokens pass 4.5:1 now.',
    type: 'text',
    timestamp: hoursAgo(3),
    status: 'read',
    starred: true,
    reactions: ['👍', '🎉'],
  },
  {
    id: 'g-2',
    chatId: 'chat-design-group',
    senderId: 'david',
    senderName: 'David Okafor',
    text: 'Which day works best for the sprint walkthrough?',
    type: 'poll',
    timestamp: minsAgo(42),
    status: 'read',
    attachment: {
      title: 'Sprint walkthrough slot',
      pollOptions: [
        { id: 'po1', text: 'Thursday · 10:00 AM', votes: 3, votedByMe: true },
        { id: 'po2', text: 'Thursday · 3:00 PM', votes: 1 },
        { id: 'po3', text: 'Friday · 11:00 AM', votes: 2 },
      ],
    },
  },
  {
    id: 'g-3',
    chatId: 'chat-design-group',
    senderId: 'maya',
    senderName: 'Maya Patel',
    text: 'Thursday morning works great for me. Bringing the prototype builds on device.',
    type: 'text',
    timestamp: minsAgo(26),
    status: 'delivered',
  },

  // Elena
  {
    id: 'e-1',
    chatId: 'chat-elena',
    senderId: 'elena',
    text: 'Caught the most unreal sunrise above the bay this morning.',
    type: 'image',
    timestamp: hoursAgo(4),
    status: 'read',
    starred: true,
    attachment: {
      title: 'Coastal ridge sunrise',
      imageUrl: ASSET_IMAGES.statusMountain,
    },
  },
  {
    id: 'e-2',
    chatId: 'chat-elena',
    senderId: 'me',
    text: 'Whoa, that light is incredible! Save a copy for the trip album.',
    type: 'text',
    timestamp: hoursAgo(3),
    status: 'read',
  },
  {
    id: 'e-3',
    chatId: 'chat-elena',
    senderId: 'elena',
    text: 'Will do! Calling you once I land back in Berlin tomorrow.',
    type: 'text',
    timestamp: hoursAgo(2),
    status: 'read',
  },

  // David
  {
    id: 'd-1',
    chatId: 'chat-david',
    senderId: 'david',
    text: 'Here is the pin for the courtyard entrance.',
    type: 'location',
    timestamp: hoursAgo(6),
    status: 'read',
    attachment: {
      title: 'Mission District Studio',
      subtitle: '742 Valencia St, San Francisco',
      coordinates: '37.7611° N, 122.4216° W',
    },
  },
  {
    id: 'd-2',
    chatId: 'chat-david',
    senderId: 'me',
    text: 'Got it, see you around 2pm!',
    type: 'text',
    timestamp: hoursAgo(5),
    status: 'read',
  },

  // Kenji
  {
    id: 'k-1',
    chatId: 'chat-kenji',
    senderId: 'kenji',
    text: 'Voice message',
    type: 'audio',
    timestamp: daysAgo(1),
    status: 'read',
    attachment: {
      duration: '0:42',
    },
  },

  // Sofia
  {
    id: 's-1',
    chatId: 'chat-sofia',
    senderId: 'sofia',
    text: 'Let me know when you want to trade playlists for the weekend drive!',
    type: 'text',
    timestamp: daysAgo(2),
    status: 'read',
    starred: true,
  },

  // Omar (archived)
  {
    id: 'o-1',
    chatId: 'chat-omar',
    senderId: 'omar',
    text: 'Thanks for sending the invoice confirmation—all settled on our end.',
    type: 'text',
    timestamp: daysAgo(5),
    status: 'read',
  },
];

export const INITIAL_STATUS_UPDATES: StatusUpdate[] = [
  {
    id: 'st-elena-1',
    contactId: 'elena',
    type: 'image',
    imageUrl: ASSET_IMAGES.statusMountain,
    caption: 'Early hike above the coastal mist 🌅',
    timestamp: minsAgo(48),
    viewed: false,
  },
  {
    id: 'st-maya-1',
    contactId: 'maya',
    type: 'text',
    text: 'Fresh sketches, warm matcha, zero meetings until noon.',
    bgColor: '#005C4B',
    timestamp: hoursAgo(2),
    viewed: false,
  },
  {
    id: 'st-david-1',
    contactId: 'david',
    type: 'text',
    text: 'Model review wrapped early—headed out for a run!',
    bgColor: '#1E3A5F',
    timestamp: hoursAgo(6),
    viewed: true,
  },
  {
    id: 'st-kenji-1',
    contactId: 'kenji',
    type: 'text',
    text: 'Testing a new washed Ethiopian roast today.',
    bgColor: '#4A2C2A',
    timestamp: hoursAgo(9),
    viewed: true,
  },
];

export const INITIAL_CALL_LOGS: CallLog[] = [
  {
    id: 'c-1',
    contactId: 'maya',
    type: 'video',
    direction: 'incoming',
    timestamp: minsAgo(52),
    duration: '12:18',
  },
  {
    id: 'c-2',
    contactId: 'elena',
    type: 'voice',
    direction: 'missed',
    timestamp: hoursAgo(3),
  },
  {
    id: 'c-3',
    contactId: 'david',
    type: 'voice',
    direction: 'outgoing',
    timestamp: daysAgo(1),
    duration: '4:05',
  },
  {
    id: 'c-4',
    contactId: 'kenji',
    type: 'video',
    direction: 'missed',
    timestamp: daysAgo(2),
  },
  {
    id: 'c-5',
    contactId: 'sofia',
    type: 'voice',
    direction: 'outgoing',
    timestamp: daysAgo(4),
    duration: '18:32',
  },
];

export const INITIAL_SETTINGS: AppSettings = {
  theme: 'light',
  wallpaper: 'default',
  fontSize: 'Medium',
  enterIsSend: true,
  mediaVisibility: true,
  keepArchived: true,
  backupFrequency: 'Weekly',
  lastBackupTime: 'Today, 02:14 AM · 842 MB',
  privacyLastSeen: 'My contacts',
  privacyProfilePhoto: 'Everyone',
  privacyAbout: 'My contacts',
  readReceipts: true,
  securityNotifications: true,
  twoStepPin: null,
  conversationTones: true,
  msgTone: 'Default (Signal)',
  msgVibrate: 'Default',
  msgLight: 'White',
  msgHighPriority: true,
  msgReactions: true,
  grpTone: 'Default (Signal)',
  grpVibrate: 'Short',
  grpHighPriority: true,
  callRingtone: 'Default (Horizon)',
  callVibrate: 'Default',
  useLessDataForCalls: false,
  mediaQuality: 'Auto (recommended)',
  autoDownloadMobile: { photos: true, audio: true, videos: false, documents: false },
  autoDownloadWifi: { photos: true, audio: true, videos: true, documents: true },
  autoDownloadRoaming: { photos: false, audio: false, videos: false, documents: false },
  networkSentMB: 342.6,
  networkReceivedMB: 1284.3,
};

export const WALLPAPER_OPTIONS = [
  { id: 'default' as const, label: 'Doodle Classic', className: 'wa-chat-wallpaper-default' },
  { id: 'sage' as const, label: 'Calm Sage', className: 'wa-chat-wallpaper-sage' },
  { id: 'slate' as const, label: 'Cool Slate', className: 'wa-chat-wallpaper-slate' },
  { id: 'warm' as const, label: 'Warm Sand', className: 'wa-chat-wallpaper-warm' },
  { id: 'solid' as const, label: 'Minimal Solid', className: 'wa-chat-wallpaper-solid' },
];

export function formatShortTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays === 0 && date.getDate() === now.getDate()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  if (diffDays <= 1) {
    return 'Yesterday';
  }
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'short' });
  }
  return date.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: '2-digit' });
}

export function formatBubbleTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMins = Math.floor((now.getTime() - date.getTime()) / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24 && date.getDate() === now.getDate()) {
    return `Today, ${formatBubbleTime(iso)}`;
  }
  if (diffHours < 48) {
    return `Yesterday, ${formatBubbleTime(iso)}`;
  }
  return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${formatBubbleTime(iso)}`;
}

export function getContactFullName(contact?: Contact | null): string {
  if (!contact) return 'Unknown';
  return `${contact.firstName} ${contact.lastName}`.trim() || contact.phone;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
