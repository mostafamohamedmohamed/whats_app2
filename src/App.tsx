/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import {
  CircleDot,
  Lock,
  MessageCircle,
  MessageSquare,
  Phone,
  Settings,
} from 'lucide-react';
import { DetailRoute, TabId } from './types/whatsapp';
import { useWhatsAppStore } from './hooks/useWhatsAppStore';
import { AuthorizationScreen } from './components/AuthorizationScreen';
import { ChatsListScreen } from './components/ChatsListScreen';
import { ChatThreadScreen } from './components/ChatThreadScreen';
import { ContactInfoScreen } from './components/ContactInfoScreen';
import { EditContactScreen } from './components/EditContactScreen';
import { StatusScreen } from './components/StatusScreen';
import { CallsScreen } from './components/CallsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { EditProfileScreen } from './components/EditProfileScreen';
import { StarredMessagesScreen } from './components/StarredMessagesScreen';
import { AccountScreen } from './components/AccountScreen';
import { ChatsSettingsScreen } from './components/ChatsSettingsScreen';
import { NotificationsScreen } from './components/NotificationsScreen';
import { DataStorageScreen } from './components/DataStorageScreen';
import { ActiveCallOverlay } from './components/ActiveCallOverlay';
import { NewChatModal } from './components/NewChatModal';

export default function App() {
  const store = useWhatsAppStore();
  const { state } = store;

  const [activeTab, setActiveTab] = useState<TabId>('chats');
  const [detailRoute, setDetailRoute] = useState<DetailRoute>({ type: 'none' });
  const [newChatOpen, setNewChatOpen] = useState(false);

  const unreadTotal = useMemo(
    () => state.chats.reduce((acc, c) => acc + (c.archived ? 0 : c.unreadCount), 0),
    [state.chats]
  );

  const unviewedStatusCount = useMemo(
    () => state.statusUpdates.filter((s) => s.contactId !== 'me' && !s.viewed && !s.muted).length,
    [state.statusUpdates]
  );

  const starredCount = useMemo(
    () => state.messages.filter((m) => m.starred).length,
    [state.messages]
  );

  const activeChat = useMemo(() => {
    if (detailRoute.type !== 'chat') return undefined;
    return state.chats.find((c) => c.id === detailRoute.chatId);
  }, [detailRoute, state.chats]);

  const activeChatMessages = useMemo(() => {
    if (!activeChat) return [];
    return state.messages
      .filter((m) => m.chatId === activeChat.id)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [activeChat, state.messages]);

  const activeContactForDetail = useMemo(() => {
    if (detailRoute.type === 'contact_info' || detailRoute.type === 'edit_contact') {
      return state.contacts.find((c) => c.id === detailRoute.contactId);
    }
    if (activeChat) {
      return state.contacts.find((c) => c.id === activeChat.contactId);
    }
    return undefined;
  }, [detailRoute, activeChat, state.contacts]);

  // Show Authorization page when not signed in
  if (!state.isAuthorized) {
    return (
      <AuthorizationScreen
        defaultPhone={state.profile.phone}
        defaultName={state.profile.name}
        defaultAvatar={state.profile.avatarUrl}
        onComplete={(phone, name, avatarUrl) => {
          store.completeAuthorization(phone, name, avatarUrl);
          setActiveTab('chats');
          setDetailRoute({ type: 'none' });
        }}
      />
    );
  }

  const handleOpenChat = (chatId: string, highlightMessageId?: string) => {
    store.markChatRead(chatId);
    setActiveTab('chats');
    setDetailRoute({ type: 'chat', chatId, highlightMessageId });
  };

  const handleStartChatWithContact = (contactId: string) => {
    const existing = state.chats.find((c) => !c.isGroup && c.contactId === contactId);
    if (existing) {
      handleOpenChat(existing.id);
    } else {
      const createdId = store.startOrOpenChatWithContact(contactId);
      setActiveTab('chats');
      if (createdId) {
        setDetailRoute({ type: 'chat', chatId: createdId });
      }
    }
  };

  const handleToggleTheme = () => {
    store.updateSettings({
      theme: state.settings.theme === 'dark' ? 'light' : 'dark',
    });
  };

  const hasDetailScreen = detailRoute.type !== 'none';

  const navItems: Array<{ id: TabId; label: string; icon: typeof MessageSquare; badge?: number }> = [
    { id: 'chats', label: 'Chats', icon: MessageSquare, badge: unreadTotal },
    { id: 'status', label: 'Status', icon: CircleDot, badge: unviewedStatusCount },
    { id: 'calls', label: 'Calls', icon: Phone },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Primary left column content by active tab
  const renderPrimaryPane = () => {
    switch (activeTab) {
      case 'chats':
        return (
          <ChatsListScreen
            chats={state.chats}
            contacts={state.contacts}
            messages={state.messages}
            activeChatId={detailRoute.type === 'chat' ? detailRoute.chatId : undefined}
            onSelectChat={(chatId) => handleOpenChat(chatId)}
            onBulkAction={(ids, action) => {
              store.bulkUpdateChats(ids, action);
              if (
                action === 'delete' &&
                detailRoute.type === 'chat' &&
                ids.includes(detailRoute.chatId)
              ) {
                setDetailRoute({ type: 'none' });
              }
            }}
            onOpenNewChat={() => setNewChatOpen(true)}
            onOpenStarred={() => setDetailRoute({ type: 'starred' })}
            onOpenSettings={() => setActiveTab('settings')}
          />
        );
      case 'status':
        return (
          <StatusScreen
            profile={state.profile}
            contacts={state.contacts}
            statusUpdates={state.statusUpdates}
            onAddStatus={store.addStatusUpdate}
            onMarkViewed={store.markStatusViewed}
            onToggleMuteContact={store.toggleMuteStatusContact}
            onReplyToStatus={(contactId, text) => {
              const existing = state.chats.find((c) => !c.isGroup && c.contactId === contactId);
              if (existing) {
                store.sendMessage(existing.id, `Status reply: ${text}`);
                handleOpenChat(existing.id);
              } else {
                const newId = store.startOrOpenChatWithContact(contactId);
                if (newId) {
                  store.sendMessage(newId, `Status reply: ${text}`);
                  handleOpenChat(newId);
                }
              }
            }}
          />
        );
      case 'calls':
        return (
          <CallsScreen
            callLogs={state.callLogs}
            contacts={state.contacts}
            onStartCall={(contactId, type) => store.startCall(contactId, type)}
            onDeleteCalls={store.deleteCallLogs}
            onClearAllCalls={store.clearAllCalls}
          />
        );
      case 'settings':
        return (
          <SettingsScreen
            profile={state.profile}
            settings={state.settings}
            starredCount={starredCount}
            activeRoute={detailRoute}
            onNavigate={(route) => setDetailRoute(route)}
            onToggleTheme={handleToggleTheme}
            onLogOut={() => {
              store.logOut();
              setDetailRoute({ type: 'none' });
            }}
            onToast={store.showToast}
          />
        );
    }
  };

  // Secondary detail pane content
  const renderDetailPane = () => {
    if (detailRoute.type === 'chat' && activeChat) {
      return (
        <ChatThreadScreen
          chat={activeChat}
          contact={activeContactForDetail}
          contacts={state.contacts}
          messages={activeChatMessages}
          wallpaper={state.settings.wallpaper}
          fontSize={state.settings.fontSize}
          enterIsSend={state.settings.enterIsSend}
          highlightMessageId={detailRoute.highlightMessageId}
          onBack={() => setDetailRoute({ type: 'none' })}
          onOpenContactInfo={() =>
            setDetailRoute({
              type: 'contact_info',
              contactId: activeChat.contactId,
              chatId: activeChat.id,
            })
          }
          onSendMessage={(text, options) => store.sendMessage(activeChat.id, text, options)}
          onToggleStar={store.toggleStarMessage}
          onDeleteMessage={store.deleteMessage}
          onToggleReaction={store.toggleReaction}
          onVotePoll={store.votePollOption}
          onStartCall={(type) => store.startCall(activeChat.contactId, type)}
          onCopyText={(text) => {
            navigator.clipboard?.writeText(text).catch(() => {});
            store.showToast('Message copied');
          }}
        />
      );
    }

    if (detailRoute.type === 'contact_info' && activeContactForDetail) {
      const chat = detailRoute.chatId
        ? state.chats.find((c) => c.id === detailRoute.chatId)
        : state.chats.find((c) => !c.isGroup && c.contactId === activeContactForDetail.id);
      const msgs = chat ? state.messages.filter((m) => m.chatId === chat.id) : [];

      return (
        <ContactInfoScreen
          contact={activeContactForDetail}
          chat={chat}
          messages={msgs}
          onBack={() =>
            chat ? setDetailRoute({ type: 'chat', chatId: chat.id }) : setDetailRoute({ type: 'none' })
          }
          onEditContact={() =>
            setDetailRoute({ type: 'edit_contact', contactId: activeContactForDetail.id })
          }
          onStartCall={(type) => store.startCall(activeContactForDetail.id, type)}
          onToggleMute={() => chat && store.bulkUpdateChats([chat.id], 'mute')}
          onUpdateContact={(patch) => store.updateContact(activeContactForDetail.id, patch)}
          onOpenStarred={() => setDetailRoute({ type: 'starred' })}
          onOpenChat={() => handleStartChatWithContact(activeContactForDetail.id)}
          onDeleteContact={() => {
            store.deleteContact(activeContactForDetail.id);
            setDetailRoute({ type: 'none' });
          }}
          onToast={store.showToast}
        />
      );
    }

    if (detailRoute.type === 'edit_contact' && activeContactForDetail) {
      return (
        <EditContactScreen
          contact={activeContactForDetail}
          onBack={() =>
            setDetailRoute({ type: 'contact_info', contactId: activeContactForDetail.id })
          }
          onSave={(patch) => {
            store.updateContact(activeContactForDetail.id, patch);
            store.showToast('Contact updated');
            setDetailRoute({ type: 'contact_info', contactId: activeContactForDetail.id });
          }}
          onDelete={() => {
            store.deleteContact(activeContactForDetail.id);
            setDetailRoute({ type: 'none' });
          }}
        />
      );
    }

    if (detailRoute.type === 'edit_profile') {
      return (
        <EditProfileScreen
          profile={state.profile}
          onBack={() => setDetailRoute({ type: 'none' })}
          onUpdateProfile={store.updateProfile}
          onToast={store.showToast}
        />
      );
    }

    if (detailRoute.type === 'starred') {
      return (
        <StarredMessagesScreen
          messages={state.messages}
          chats={state.chats}
          contacts={state.contacts}
          onBack={() => setDetailRoute({ type: 'none' })}
          onJumpToMessage={(chatId, messageId) => handleOpenChat(chatId, messageId)}
          onToggleStar={store.toggleStarMessage}
          onUnstarAll={store.unstarAllMessages}
        />
      );
    }

    if (detailRoute.type === 'account') {
      return (
        <AccountScreen
          profile={state.profile}
          settings={state.settings}
          onBack={() => setDetailRoute({ type: 'none' })}
          onUpdateSettings={store.updateSettings}
          onUpdateProfilePhone={(phone) => store.updateProfile({ phone })}
          onLogOut={() => {
            store.logOut();
            setDetailRoute({ type: 'none' });
          }}
          onDeleteAccount={() => {
            store.deleteAccountReset();
            setDetailRoute({ type: 'none' });
          }}
          onToast={store.showToast}
        />
      );
    }

    if (detailRoute.type === 'chats_settings') {
      return (
        <ChatsSettingsScreen
          settings={state.settings}
          onBack={() => setDetailRoute({ type: 'none' })}
          onUpdateSettings={store.updateSettings}
          onRunBackup={store.runChatBackup}
          onArchiveAll={store.archiveAllChats}
          onClearAllMessages={store.clearAllMessages}
          onDeleteAllChats={() => {
            store.deleteAllChats();
            setDetailRoute({ type: 'none' });
          }}
          onToast={store.showToast}
        />
      );
    }

    if (detailRoute.type === 'notifications') {
      return (
        <NotificationsScreen
          settings={state.settings}
          onBack={() => setDetailRoute({ type: 'none' })}
          onUpdateSettings={store.updateSettings}
          onResetNotifications={store.resetNotificationSettings}
        />
      );
    }

    if (detailRoute.type === 'storage') {
      return (
        <DataStorageScreen
          settings={state.settings}
          chats={state.chats}
          contacts={state.contacts}
          onBack={() => setDetailRoute({ type: 'none' })}
          onUpdateSettings={store.updateSettings}
          onClearChatStorage={store.clearChatStorage}
          onResetNetworkStats={store.resetNetworkStats}
        />
      );
    }

    // Desktop empty welcome canvas
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#F0F2F5] dark:bg-[#222E35] px-8 text-center border-b-[6px] border-[#00A884]">
        <div className="h-20 w-20 rounded-full bg-[#E7F8F2] dark:bg-[#0A332C] text-[#008069] dark:text-[#00A884] flex items-center justify-center mb-5">
          <MessageCircle className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#111B21] dark:text-[#E9EDEF]">
          WhatsApp for Android
        </h2>
        <p className="mt-2.5 max-w-sm text-sm text-[#667781] dark:text-[#8696A0] leading-relaxed">
          Select a conversation, status update, call record, or settings section from the left pane to view and interact with it.
        </p>
        <div className="mt-8 flex items-center gap-1.5 text-xs text-[#667781] dark:text-[#8696A0]">
          <Lock className="h-3.5 w-3.5" />
          <span>End-to-end encrypted</span>
        </div>
      </div>
    );
  };

  return (
    <div className="h-dvh w-full overflow-hidden flex bg-[#F0F2F5] dark:bg-[#0B141A] text-[#111B21] dark:text-[#E9EDEF]">
      {/* Desktop Left Android Rail */}
      <aside className="hidden lg:flex w-[76px] shrink-0 flex-col items-center justify-between py-4 bg-[#F0F2F5] dark:bg-[#202C33] border-r border-[#E9EDEF] dark:border-[#2A3942]">
        <div className="flex flex-col items-center gap-3 w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'chats') setDetailRoute({ type: 'none' });
                }}
                aria-label={item.label}
                title={item.label}
                className="flex flex-col items-center gap-1 w-full px-1 group"
              >
                <span
                  className={`relative h-9 w-12 rounded-full flex items-center justify-center transition-colors ${
                    active
                      ? 'bg-[#D8FDD2] dark:bg-[#0A332C] text-[#006B58] dark:text-[#00A884]'
                      : 'text-[#54656F] dark:text-[#8696A0] group-hover:bg-black/5 dark:group-hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-0.5 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#00A884] text-white dark:text-[#111B21] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                <span
                  className={`text-[10.5px] font-medium ${
                    active
                      ? 'text-[#111B21] dark:text-[#E9EDEF]'
                      : 'text-[#667781] dark:text-[#8696A0]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => {
            setActiveTab('settings');
            setDetailRoute({ type: 'edit_profile' });
          }}
          aria-label="Edit profile"
          title={state.profile.name}
          className="h-10 w-10 rounded-full overflow-hidden ring-2 ring-transparent hover:ring-[#00A884] transition-all"
        >
          {state.profile.avatarUrl ? (
            <img
              src={state.profile.avatarUrl}
              alt={state.profile.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-[#008069] text-white text-xs font-semibold flex items-center justify-center">
              {state.profile.name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </button>
      </aside>

      {/* Primary Column (Chats / Status / Calls / Settings) */}
      <div
        className={`w-full lg:w-[370px] xl:w-[400px] shrink-0 h-full border-r border-[#E9EDEF] dark:border-[#222E35] ${
          hasDetailScreen ? 'hidden lg:block' : 'block'
        }`}
      >
        {renderPrimaryPane()}
      </div>

      {/* Detail Column (Chat / Contact Info / Edit Contact / Profile / Starred / Account / Chats Settings / Notifications / Storage) */}
      <main className={`flex-1 h-full min-w-0 ${hasDetailScreen ? 'block' : 'hidden lg:block'}`}>
        {renderDetailPane()}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      {!hasDetailScreen && (
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 pb-safe bg-white/95 dark:bg-[#1F2C34]/95 backdrop-blur-md border-t border-[#E9EDEF] dark:border-[#2A3942] grid grid-cols-4 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="flex flex-col items-center justify-center gap-0.5 min-h-[44px]"
              >
                <span
                  className={`relative h-7 w-14 rounded-full flex items-center justify-center transition-colors ${
                    active
                      ? 'bg-[#D8FDD2] dark:bg-[#0A332C] text-[#006B58] dark:text-[#00A884]'
                      : 'text-[#54656F] dark:text-[#8696A0]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-0.5 right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#00A884] text-white dark:text-[#111B21] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                <span
                  className={`text-[11px] font-medium leading-none mt-0.5 ${
                    active
                      ? 'text-[#111B21] dark:text-[#E9EDEF] font-semibold'
                      : 'text-[#667781] dark:text-[#8696A0]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* New Chat / Add Contact Bottom Sheet */}
      <NewChatModal
        open={newChatOpen}
        contacts={state.contacts}
        onClose={() => setNewChatOpen(false)}
        onSelectContact={handleStartChatWithContact}
        onCreateContact={(data) => {
          store.createContact(data);
        }}
      />

      {/* Active Call Overlay */}
      {store.activeCall && (
        <ActiveCallOverlay
          session={store.activeCall}
          contact={state.contacts.find((c) => c.id === store.activeCall!.contactId)}
          onUpdate={store.updateActiveCall}
          onEnd={store.endActiveCall}
        />
      )}

      {/* Toast Feedback Stack */}
      <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 pointer-events-none">
        {store.toasts.map((toast) => (
          <div
            key={toast.id}
            className="px-4 py-2.5 rounded-full bg-[#111B21]/92 dark:bg-[#E9EDEF]/95 text-white dark:text-[#111B21] text-xs font-medium shadow-lg wa-animate-slide-up whitespace-nowrap"
          >
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}
