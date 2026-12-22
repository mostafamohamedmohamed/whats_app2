import { useCallback, useEffect, useState } from 'react';
import {
  ActiveCallSession,
  AppSettings,
  CallLog,
  ChatMessage,
  ChatThread,
  Contact,
  MessageType,
  StatusUpdate,
  ToastItem,
  UserProfile,
} from '../types/whatsapp';
import {
  INITIAL_CALL_LOGS,
  INITIAL_CHATS,
  INITIAL_CONTACTS,
  INITIAL_MESSAGES,
  INITIAL_SETTINGS,
  INITIAL_STATUS_UPDATES,
  INITIAL_USER_PROFILE,
} from '../data/seedData';

const STORAGE_KEY = 'wa_android_app_state_v1';

interface PersistedState {
  isAuthorized: boolean;
  profile: UserProfile;
  contacts: Contact[];
  chats: ChatThread[];
  messages: ChatMessage[];
  statusUpdates: StatusUpdate[];
  callLogs: CallLog[];
  settings: AppSettings;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && Array.isArray(parsed.chats) && Array.isArray(parsed.contacts)) {
        return {
          isAuthorized: Boolean(parsed.isAuthorized),
          profile: { ...INITIAL_USER_PROFILE, ...(parsed.profile || {}) },
          contacts: parsed.contacts,
          chats: parsed.chats,
          messages: Array.isArray(parsed.messages) ? parsed.messages : INITIAL_MESSAGES,
          statusUpdates: Array.isArray(parsed.statusUpdates)
            ? parsed.statusUpdates
            : INITIAL_STATUS_UPDATES,
          callLogs: Array.isArray(parsed.callLogs) ? parsed.callLogs : INITIAL_CALL_LOGS,
          settings: { ...INITIAL_SETTINGS, ...(parsed.settings || {}) },
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  return {
    isAuthorized: false,
    profile: INITIAL_USER_PROFILE,
    contacts: INITIAL_CONTACTS,
    chats: INITIAL_CHATS,
    messages: INITIAL_MESSAGES,
    statusUpdates: INITIAL_STATUS_UPDATES,
    callLogs: INITIAL_CALL_LOGS,
    settings: INITIAL_SETTINGS,
  };
}

export function useWhatsAppStore() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Apply Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldBeDark =
        state.settings.theme === 'dark' ||
        (state.settings.theme === 'system' && prefersDark);
      root.classList.toggle('dark', shouldBeDark);
    };
    apply();
    if (state.settings.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [state.settings.theme]);

  const showToast = useCallback((message: string) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  // Auth
  const completeAuthorization = useCallback(
    (phone: string, name?: string, avatarUrl?: string) => {
      setState((prev) => ({
        ...prev,
        isAuthorized: true,
        profile: {
          ...prev.profile,
          phone: phone.trim() || prev.profile.phone,
          name: name?.trim() || prev.profile.name,
          avatarUrl: avatarUrl ?? prev.profile.avatarUrl,
        },
      }));
      showToast('Signed in successfully');
    },
    [showToast]
  );

  const logOut = useCallback(() => {
    setState((prev) => ({ ...prev, isAuthorized: false }));
    setActiveCall(null);
  }, []);

  const deleteAccountReset = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState({
      isAuthorized: false,
      profile: INITIAL_USER_PROFILE,
      contacts: INITIAL_CONTACTS,
      chats: INITIAL_CHATS,
      messages: INITIAL_MESSAGES,
      statusUpdates: INITIAL_STATUS_UPDATES,
      callLogs: INITIAL_CALL_LOGS,
      settings: INITIAL_SETTINGS,
    });
    setActiveCall(null);
    showToast('Account data cleared');
  }, [showToast]);

  // Messages
  const sendMessage = useCallback(
    (
      chatId: string,
      text: string,
      options?: {
        type?: MessageType;
        replyToId?: string;
        attachment?: ChatMessage['attachment'];
      }
    ) => {
      const now = new Date().toISOString();
      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        chatId,
        senderId: 'me',
        text,
        type: options?.type || 'text',
        timestamp: now,
        status: 'sent',
        replyToId: options?.replyToId,
        attachment: options?.attachment,
      };

      const sentDelta =
        options?.type === 'image' ? 1.4 : options?.type === 'document' ? 2.1 : 0.05;

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, newMsg],
        chats: prev.chats.map((c) =>
          c.id === chatId
            ? {
                ...c,
                lastMessageTime: now,
                unreadCount: 0,
                storageMB: Number((c.storageMB + sentDelta).toFixed(1)),
              }
            : c
        ),
        settings: {
          ...prev.settings,
          networkSentMB: Number((prev.settings.networkSentMB + sentDelta).toFixed(1)),
        },
      }));

      // Transition message status smoothly to delivered -> read
      window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === newMsg.id ? { ...m, status: 'delivered' } : m
          ),
        }));
      }, 550);

      window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === newMsg.id ? { ...m, status: 'read' } : m
          ),
        }));
      }, 1400);
    },
    []
  );

  const toggleStarMessage = useCallback(
    (messageId: string) => {
      setState((prev) => {
        const target = prev.messages.find((m) => m.id === messageId);
        const nextVal = !target?.starred;
        showToast(nextVal ? 'Message starred' : 'Message unstarred');
        return {
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === messageId ? { ...m, starred: nextVal } : m
          ),
        };
      });
    },
    [showToast]
  );

  const unstarAllMessages = useCallback(() => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.starred ? { ...m, starred: false } : m)),
    }));
    showToast('All starred messages removed');
  }, [showToast]);

  const deleteMessage = useCallback(
    (messageId: string) => {
      setState((prev) => ({
        ...prev,
        messages: prev.messages.filter((m) => m.id !== messageId),
      }));
      showToast('Message deleted');
    },
    [showToast]
  );

  const toggleReaction = useCallback((messageId: string, emoji: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => {
        if (m.id !== messageId) return m;
        const current = m.reactions || [];
        const has = current.includes(emoji);
        return {
          ...m,
          reactions: has ? current.filter((e) => e !== emoji) : [...current, emoji],
        };
      }),
    }));
  }, []);

  const votePollOption = useCallback((messageId: string, optionId: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => {
        if (m.id !== messageId || !m.attachment?.pollOptions) return m;
        return {
          ...m,
          attachment: {
            ...m.attachment,
            pollOptions: m.attachment.pollOptions.map((opt) => {
              if (opt.id !== optionId) return opt;
              const nextVoted = !opt.votedByMe;
              return {
                ...opt,
                votedByMe: nextVoted,
                votes: Math.max(0, opt.votes + (nextVoted ? 1 : -1)),
              };
            }),
          },
        };
      }),
    }));
  }, []);

  // Chat operations
  const markChatRead = useCallback((chatId: string) => {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c)),
    }));
  }, []);

  const bulkUpdateChats = useCallback(
    (
      chatIds: string[],
      action: 'pin' | 'mute' | 'archive' | 'unarchive' | 'read' | 'unread' | 'delete'
    ) => {
      if (chatIds.length === 0) return;
      setState((prev) => {
        if (action === 'delete') {
          return {
            ...prev,
            chats: prev.chats.filter((c) => !chatIds.includes(c.id)),
            messages: prev.messages.filter((m) => !chatIds.includes(m.chatId)),
          };
        }
        return {
          ...prev,
          chats: prev.chats.map((c) => {
            if (!chatIds.includes(c.id)) return c;
            switch (action) {
              case 'pin':
                return { ...c, pinned: !c.pinned };
              case 'mute':
                return { ...c, muted: !c.muted };
              case 'archive':
                return { ...c, archived: true };
              case 'unarchive':
                return { ...c, archived: false };
              case 'read':
                return { ...c, unreadCount: 0 };
              case 'unread':
                return { ...c, unreadCount: c.unreadCount > 0 ? 0 : 1 };
              default:
                return c;
            }
          }),
        };
      });

      const labels: Record<typeof action, string> = {
        pin: `Updated pin for ${chatIds.length} chat${chatIds.length > 1 ? 's' : ''}`,
        mute: `Updated mute for ${chatIds.length} chat${chatIds.length > 1 ? 's' : ''}`,
        archive: `Archived ${chatIds.length} chat${chatIds.length > 1 ? 's' : ''}`,
        unarchive: `Unarchived ${chatIds.length} chat${chatIds.length > 1 ? 's' : ''}`,
        read: `Marked ${chatIds.length} chat${chatIds.length > 1 ? 's' : ''} as read`,
        unread: `Updated read status for ${chatIds.length} chat${chatIds.length > 1 ? 's' : ''}`,
        delete: `Deleted ${chatIds.length} chat${chatIds.length > 1 ? 's' : ''}`,
      };
      showToast(labels[action]);
    },
    [showToast]
  );

  const archiveAllChats = useCallback(() => {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) => ({ ...c, archived: true })),
    }));
    showToast('All chats archived');
  }, [showToast]);

  const clearAllMessages = useCallback(() => {
    setState((prev) => ({
      ...prev,
      messages: [],
      chats: prev.chats.map((c) => ({ ...c, unreadCount: 0, storageMB: 0 })),
    }));
    showToast('All chat messages cleared');
  }, [showToast]);

  const deleteAllChats = useCallback(() => {
    setState((prev) => ({
      ...prev,
      chats: [],
      messages: [],
    }));
    showToast('All chats deleted');
  }, [showToast]);

  const clearChatStorage = useCallback(
    (chatId: string) => {
      setState((prev) => ({
        ...prev,
        chats: prev.chats.map((c) => (c.id === chatId ? { ...c, storageMB: 0.4 } : c)),
      }));
      showToast('Media cache cleared for chat');
    },
    [showToast]
  );

  const startOrOpenChatWithContact = useCallback(
    (contactId: string): string => {
      const existing = state.chats.find((c) => !c.isGroup && c.contactId === contactId);
      if (existing) {
        if (existing.archived) {
          setState((prev) => ({
            ...prev,
            chats: prev.chats.map((c) =>
              c.id === existing.id ? { ...c, archived: false } : c
            ),
          }));
        }
        return existing.id;
      }
      const newChatId = `chat-${contactId}-${Date.now()}`;
      const newChat: ChatThread = {
        id: newChatId,
        contactId,
        unreadCount: 0,
        storageMB: 0.2,
        lastMessageTime: new Date().toISOString(),
      };
      setState((prev) => {
        if (prev.chats.some((c) => c.id === newChatId)) return prev;
        return {
          ...prev,
          chats: [newChat, ...prev.chats],
        };
      });
      return newChatId;
    },
    [state.chats]
  );

  // Contacts
  const createContact = useCallback(
    (data: Omit<Contact, 'id' | 'lastSeen' | 'avatarColor'>): string => {
      const colors = ['#0F766E', '#1D4ED8', '#B45309', '#4338CA', '#BE185D', '#0369A1'];
      const id = `contact-${Date.now()}`;
      const newContact: Contact = {
        ...data,
        id,
        lastSeen: 'last seen recently',
        avatarColor: colors[Math.floor(Math.random() * colors.length)],
        disappearingMessages: 'Off',
        customTone: 'Default (Signal)',
      };
      const newChat: ChatThread = {
        id: `chat-${id}`,
        contactId: id,
        unreadCount: 0,
        storageMB: 0.1,
        lastMessageTime: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        contacts: [newContact, ...prev.contacts],
        chats: [newChat, ...prev.chats],
      }));
      showToast(`${data.firstName} added to contacts`);
      return id;
    },
    [showToast]
  );

  const updateContact = useCallback(
    (contactId: string, patch: Partial<Contact>) => {
      setState((prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) => (c.id === contactId ? { ...c, ...patch } : c)),
      }));
    },
    []
  );

  const deleteContact = useCallback(
    (contactId: string) => {
      setState((prev) => ({
        ...prev,
        contacts: prev.contacts.filter((c) => c.id !== contactId),
        chats: prev.chats.filter((c) => c.isGroup || c.contactId !== contactId),
      }));
      showToast('Contact deleted');
    },
    [showToast]
  );

  // Status updates
  const addStatusUpdate = useCallback(
    (payload: { type: 'text' | 'image'; text?: string; bgColor?: string; imageUrl?: string; caption?: string }) => {
      const next: StatusUpdate = {
        id: `st-${Date.now()}`,
        contactId: 'me',
        timestamp: new Date().toISOString(),
        viewed: false,
        ...payload,
      };
      setState((prev) => ({
        ...prev,
        statusUpdates: [next, ...prev.statusUpdates],
      }));
      showToast('Status update published');
    },
    [showToast]
  );

  const markStatusViewed = useCallback((statusId: string) => {
    setState((prev) => ({
      ...prev,
      statusUpdates: prev.statusUpdates.map((s) =>
        s.id === statusId ? { ...s, viewed: true } : s
      ),
    }));
  }, []);

  const toggleMuteStatusContact = useCallback(
    (contactId: string) => {
      setState((prev) => {
        const currentMuted = prev.statusUpdates.some(
          (s) => s.contactId === contactId && s.muted
        );
        showToast(currentMuted ? 'Status unmuted' : 'Status muted');
        return {
          ...prev,
          statusUpdates: prev.statusUpdates.map((s) =>
            s.contactId === contactId ? { ...s, muted: !currentMuted } : s
          ),
        };
      });
    },
    [showToast]
  );

  // Calls
  const startCall = useCallback((contactId: string, type: 'voice' | 'video') => {
    setActiveCall({
      contactId,
      type,
      startedAt: Date.now(),
      muted: false,
      speaker: type === 'video',
      videoOff: false,
    });
  }, []);

  const updateActiveCall = useCallback((patch: Partial<ActiveCallSession>) => {
    setActiveCall((prev) => (prev ? { ...prev, ...patch } : null));
  }, []);

  const endActiveCall = useCallback(() => {
    setActiveCall((prev) => {
      if (!prev) return null;
      const elapsedSec = Math.max(1, Math.floor((Date.now() - prev.startedAt) / 1000));
      const mm = Math.floor(elapsedSec / 60);
      const ss = String(elapsedSec % 60).padStart(2, '0');
      const log: CallLog = {
        id: `call-${Date.now()}`,
        contactId: prev.contactId,
        type: prev.type,
        direction: 'outgoing',
        timestamp: new Date().toISOString(),
        duration: `${mm}:${ss}`,
      };
      setState((s) => ({
        ...s,
        callLogs: [log, ...s.callLogs],
      }));
      return null;
    });
  }, []);

  const deleteCallLogs = useCallback(
    (ids: string[]) => {
      setState((prev) => ({
        ...prev,
        callLogs: prev.callLogs.filter((c) => !ids.includes(c.id)),
      }));
      showToast(`Deleted ${ids.length} call${ids.length > 1 ? 's' : ''}`);
    },
    [showToast]
  );

  const clearAllCalls = useCallback(() => {
    setState((prev) => ({ ...prev, callLogs: [] }));
    showToast('Call log cleared');
  }, [showToast]);

  // Profile & Settings
  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
    },
    []
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetNotificationSettings = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        conversationTones: INITIAL_SETTINGS.conversationTones,
        msgTone: INITIAL_SETTINGS.msgTone,
        msgVibrate: INITIAL_SETTINGS.msgVibrate,
        msgLight: INITIAL_SETTINGS.msgLight,
        msgHighPriority: INITIAL_SETTINGS.msgHighPriority,
        msgReactions: INITIAL_SETTINGS.msgReactions,
        grpTone: INITIAL_SETTINGS.grpTone,
        grpVibrate: INITIAL_SETTINGS.grpVibrate,
        grpHighPriority: INITIAL_SETTINGS.grpHighPriority,
        callRingtone: INITIAL_SETTINGS.callRingtone,
        callVibrate: INITIAL_SETTINGS.callVibrate,
      },
    }));
    showToast('Notification settings reset');
  }, [showToast]);

  const resetNetworkStats = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        networkSentMB: 0,
        networkReceivedMB: 0,
      },
    }));
    showToast('Network statistics reset');
  }, [showToast]);

  const runChatBackup = useCallback(() => {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const totalMB = state.chats.reduce((acc, c) => acc + c.storageMB, 0);
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        lastBackupTime: `Today, ${timeStr} · ${Math.max(12, Math.round(totalMB))} MB`,
      },
    }));
    showToast('Chat backup complete');
  }, [state.chats, showToast]);

  return {
    state,
    activeCall,
    toasts,
    showToast,
    completeAuthorization,
    logOut,
    deleteAccountReset,
    sendMessage,
    toggleStarMessage,
    unstarAllMessages,
    deleteMessage,
    toggleReaction,
    votePollOption,
    markChatRead,
    bulkUpdateChats,
    archiveAllChats,
    clearAllMessages,
    deleteAllChats,
    clearChatStorage,
    startOrOpenChatWithContact,
    createContact,
    updateContact,
    deleteContact,
    addStatusUpdate,
    markStatusViewed,
    toggleMuteStatusContact,
    startCall,
    updateActiveCall,
    endActiveCall,
    deleteCallLogs,
    clearAllCalls,
    updateProfile,
    updateSettings,
    resetNotificationSettings,
    resetNetworkStats,
    runChatBackup,
  };
}
