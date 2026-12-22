import { useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  BellOff,
  Check,
  CheckCheck,
  CheckSquare,
  FileText,
  Image as ImageIcon,
  MailOpen,
  MapPin,
  Mic,
  MoreVertical,
  Pin,
  Plus,
  Search,
  Square,
  Star,
  Trash2,
  User as UserIcon,
  X,
  BarChart3,
} from 'lucide-react';
import { ChatMessage, ChatThread, Contact } from '../types/whatsapp';
import { formatShortTime, getContactFullName } from '../data/seedData';
import { Avatar } from './Avatar';

interface ChatsListScreenProps {
  chats: ChatThread[];
  contacts: Contact[];
  messages: ChatMessage[];
  activeChatId?: string;
  onSelectChat: (chatId: string) => void;
  onBulkAction: (
    chatIds: string[],
    action: 'pin' | 'mute' | 'archive' | 'unarchive' | 'read' | 'unread' | 'delete'
  ) => void;
  onOpenNewChat: () => void;
  onOpenStarred: () => void;
  onOpenSettings: () => void;
}

type FilterMode = 'all' | 'unread' | 'groups';

export function ChatsListScreen({
  chats,
  contacts,
  messages,
  activeChatId,
  onSelectChat,
  onBulkAction,
  onOpenNewChat,
  onOpenStarred,
  onOpenSettings,
}: ChatsListScreenProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [showArchived, setShowArchived] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const contactById = useMemo(() => {
    const map = new Map<string, Contact>();
    contacts.forEach((c) => map.set(c.id, c));
    return map;
  }, [contacts]);

  const lastMessageByChat = useMemo(() => {
    const map = new Map<string, ChatMessage>();
    for (const msg of messages) {
      const prev = map.get(msg.chatId);
      if (!prev || new Date(msg.timestamp).getTime() >= new Date(prev.timestamp).getTime()) {
        map.set(msg.chatId, msg);
      }
    }
    return map;
  }, [messages]);

  const archivedCount = useMemo(() => chats.filter((c) => c.archived).length, [chats]);

  const filteredChats = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chats
      .filter((chat) => (showArchived ? chat.archived : !chat.archived))
      .filter((chat) => {
        if (filter === 'unread') return chat.unreadCount > 0;
        if (filter === 'groups') return Boolean(chat.isGroup);
        return true;
      })
      .filter((chat) => {
        if (!q) return true;
        const name = chat.isGroup
          ? chat.groupName || 'Group'
          : getContactFullName(contactById.get(chat.contactId));
        const lastMsg = lastMessageByChat.get(chat.id)?.text || '';
        return name.toLowerCase().includes(q) || lastMsg.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime();
      });
  }, [chats, showArchived, filter, query, contactById, lastMessageByChat]);

  const toggleSelect = (chatId: string) => {
    setSelectedIds((prev) =>
      prev.includes(chatId) ? prev.filter((id) => id !== chatId) : [...prev, chatId]
    );
  };

  const exitEdit = () => {
    setEditMode(false);
    setSelectedIds([]);
  };

  const applyBulk = (
    action: 'pin' | 'mute' | 'archive' | 'unarchive' | 'read' | 'unread' | 'delete'
  ) => {
    onBulkAction(selectedIds, action);
    exitEdit();
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredChats.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredChats.map((c) => c.id));
    }
  };

  const renderPreviewIcon = (msg?: ChatMessage) => {
    if (!msg) return null;
    if (msg.type === 'image') return <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#667781] dark:text-[#8696A0]" />;
    if (msg.type === 'document') return <FileText className="h-3.5 w-3.5 shrink-0 text-[#667781] dark:text-[#8696A0]" />;
    if (msg.type === 'location') return <MapPin className="h-3.5 w-3.5 shrink-0 text-[#667781] dark:text-[#8696A0]" />;
    if (msg.type === 'audio') return <Mic className="h-3.5 w-3.5 shrink-0 text-[#00A884]" />;
    if (msg.type === 'poll') return <BarChart3 className="h-3.5 w-3.5 shrink-0 text-[#667781] dark:text-[#8696A0]" />;
    if (msg.type === 'contact') return <UserIcon className="h-3.5 w-3.5 shrink-0 text-[#667781] dark:text-[#8696A0]" />;
    return null;
  };

  return (
    <div className="relative h-full flex flex-col bg-white dark:bg-[#111B21]">
      {/* App Bar — switches cleanly to WhatsApp Chats Edit contextual toolbar */}
      {editMode ? (
        <header className="h-14 shrink-0 px-2 bg-[#008069] dark:bg-[#202C33] text-white flex items-center justify-between gap-1 wa-animate-fade">
          <div className="flex items-center gap-1 min-w-0">
            <button
              onClick={exitEdit}
              aria-label="Exit edit mode"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            <span className="text-base font-semibold tabular-nums truncate">
              {selectedIds.length} selected
            </span>
          </div>

          <div className="flex items-center">
            <button
              onClick={toggleSelectAll}
              title={selectedIds.length === filteredChats.length ? 'Deselect all' : 'Select all'}
              aria-label="Select all chats"
              className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10"
            >
              {selectedIds.length === filteredChats.length && filteredChats.length > 0 ? (
                <CheckSquare className="h-5 w-5" />
              ) : (
                <Square className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={() => applyBulk('pin')}
              disabled={selectedIds.length === 0}
              aria-label="Pin selected"
              className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-40"
            >
              <Pin className="h-5 w-5" />
            </button>
            <button
              onClick={() => applyBulk('mute')}
              disabled={selectedIds.length === 0}
              aria-label="Mute selected"
              className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-40"
            >
              <BellOff className="h-5 w-5" />
            </button>
            <button
              onClick={() => applyBulk(showArchived ? 'unarchive' : 'archive')}
              disabled={selectedIds.length === 0}
              aria-label={showArchived ? 'Unarchive selected' : 'Archive selected'}
              className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-40"
            >
              {showArchived ? (
                <ArchiveRestore className="h-5 w-5" />
              ) : (
                <Archive className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={() => applyBulk('read')}
              disabled={selectedIds.length === 0}
              aria-label="Mark selected as read"
              className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-40"
            >
              <MailOpen className="h-5 w-5" />
            </button>
            <button
              onClick={() => applyBulk('delete')}
              disabled={selectedIds.length === 0}
              aria-label="Delete selected"
              className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10 text-[#FFD5D5] disabled:opacity-40"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>
        </header>
      ) : (
        <header className="h-14 shrink-0 px-4 bg-[#008069] dark:bg-[#1F2C34] text-white flex items-center justify-between gap-2">
          {showArchived ? (
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => setShowArchived(false)}
                aria-label="Back to chats"
                className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
              <h1 className="text-[19px] font-semibold tracking-tight truncate">Archived</h1>
            </div>
          ) : (
            <h1 className="text-[20px] font-semibold tracking-tight whitespace-nowrap shrink-0">
              WhatsApp
            </h1>
          )}

          <div className="flex items-center shrink-0 relative">
            <button
              onClick={() => setEditMode(true)}
              className="min-h-[40px] px-2.5 text-xs font-medium text-white/90 hover:bg-white/10 rounded-full transition-colors whitespace-nowrap"
            >
              Edit
            </button>
            <button
              onClick={() => {
                setSearchOpen((v) => !v);
                if (searchOpen) setQuery('');
              }}
              aria-label="Search chats"
              className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="More options"
              className="min-h-[44px] min-w-[40px] -mr-2 flex items-center justify-center rounded-full hover:bg-white/10"
            >
              <MoreVertical className="h-5 w-5" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 top-12 w-48 rounded-2xl bg-white dark:bg-[#233138] text-[#111B21] dark:text-[#E9EDEF] shadow-xl border border-[#E9EDEF] dark:border-[#2F3B43] py-1.5 z-30 wa-animate-scale">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenNewChat();
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
                  >
                    New chat
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      setEditMode(true);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
                  >
                    Select chats
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenStarred();
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
                  >
                    <Star className="h-4 w-4 text-[#667781]" />
                    <span>Starred messages</span>
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
                  >
                    Settings
                  </button>
                </div>
              </>
            )}
          </div>
        </header>
      )}

      {/* Search bar */}
      {searchOpen && !editMode && (
        <div className="px-3 py-2 bg-white dark:bg-[#111B21] border-b border-[#E9EDEF] dark:border-[#222E35] wa-animate-fade">
          <div className="h-10 rounded-full bg-[#F0F2F5] dark:bg-[#202C33] px-3 flex items-center gap-2">
            <Search className="h-4 w-4 text-[#667781] dark:text-[#8696A0] shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chats or messages"
              className="flex-1 bg-transparent text-sm text-[#111B21] dark:text-[#E9EDEF] placeholder:text-[#667781] dark:placeholder:text-[#8696A0] focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="text-[#667781] dark:text-[#8696A0]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Interactive filter segmented buttons */}
      {!editMode && !showArchived && (
        <div className="px-4 py-2.5 flex items-center gap-2 border-b border-[#E9EDEF]/70 dark:border-[#222E35]/80 shrink-0">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'unread', label: 'Unread' },
              { id: 'groups', label: 'Groups' },
            ] as const
          ).map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`min-h-[34px] px-3.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#D8FDD2] dark:bg-[#0A332C] text-[#006B58] dark:text-[#00A884]'
                    : 'bg-[#F0F2F5] dark:bg-[#202C33] text-[#54656F] dark:text-[#8696A0] hover:bg-[#E4E7EB] dark:hover:bg-[#2A3942]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Scrollable chat list */}
      <div className="flex-1 overflow-y-auto wa-scroll pb-24 lg:pb-6">
        {/* Archived shortcut row */}
        {!showArchived && !editMode && filter === 'all' && archivedCount > 0 && !query && (
          <button
            onClick={() => setShowArchived(true)}
            className="w-full min-h-[54px] px-4 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] transition-colors border-b border-[#E9EDEF]/60 dark:border-[#222E35]"
          >
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 flex items-center justify-center text-[#008069] dark:text-[#00A884]">
                <Archive className="h-5 w-5" />
              </div>
              <span className="text-[15px] font-medium text-[#111B21] dark:text-[#E9EDEF]">
                Archived
              </span>
            </div>
            <span className="text-xs font-medium text-[#008069] dark:text-[#00A884] tabular-nums">
              {archivedCount}
            </span>
          </button>
        )}

        {filteredChats.length === 0 ? (
          <div className="px-6 py-16 text-center space-y-2">
            <p className="text-sm font-medium text-[#111B21] dark:text-[#E9EDEF]">
              No chats found
            </p>
            <p className="text-xs text-[#667781] dark:text-[#8696A0]">
              {query
                ? 'Try a different contact or message keyword.'
                : showArchived
                  ? 'Archived conversations will appear here.'
                  : 'Tap the green button below to start a conversation.'}
            </p>
          </div>
        ) : (
          filteredChats.map((chat) => {
            const contact = contactById.get(chat.contactId);
            const displayName = chat.isGroup
              ? chat.groupName || 'Group Chat'
              : getContactFullName(contact);
            const lastMsg = lastMessageByChat.get(chat.id);
            const isSelected = selectedIds.includes(chat.id);
            const isActive = !editMode && activeChatId === chat.id;

            return (
              <button
                key={chat.id}
                onClick={() => (editMode ? toggleSelect(chat.id) : onSelectChat(chat.id))}
                className={`w-full min-h-[72px] px-4 py-2.5 flex items-center gap-3.5 text-left transition-colors ${
                  isSelected
                    ? 'bg-[#E7F8F2] dark:bg-[#0A332C]/60'
                    : isActive
                      ? 'bg-[#F0F2F5] dark:bg-[#2A3942]'
                      : 'hover:bg-[#F5F6F6] dark:hover:bg-[#202C33]'
                }`}
              >
                <div className="relative shrink-0">
                  <Avatar
                    src={chat.isGroup ? undefined : contact?.avatarUrl}
                    name={displayName}
                    color={chat.isGroup ? chat.groupAvatarColor : contact?.avatarColor}
                    isGroup={chat.isGroup}
                    size="md"
                  />
                  {editMode && (
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full flex items-center justify-center border-2 border-white dark:border-[#111B21] ${
                        isSelected
                          ? 'bg-[#00A884] text-white'
                          : 'bg-[#D1D7DB] dark:bg-[#3B4A54]'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 border-b border-[#E9EDEF]/80 dark:border-[#222E35] pb-2.5 -mb-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[15.5px] font-semibold text-[#111B21] dark:text-[#E9EDEF] truncate">
                      {displayName}
                    </span>
                    <span
                      className={`text-[11.5px] shrink-0 tabular-nums ${
                        chat.unreadCount > 0
                          ? 'text-[#008069] dark:text-[#00A884] font-semibold'
                          : 'text-[#667781] dark:text-[#8696A0]'
                      }`}
                    >
                      {formatShortTime(lastMsg?.timestamp || chat.lastMessageTime)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <div className="flex items-center gap-1 min-w-0 text-[13.5px] text-[#667781] dark:text-[#8696A0]">
                      {lastMsg?.senderId === 'me' && (
                        lastMsg.status === 'read' ? (
                          <CheckCheck className="h-4 w-4 shrink-0 text-[#53BDEB]" />
                        ) : lastMsg.status === 'delivered' ? (
                          <CheckCheck className="h-4 w-4 shrink-0 text-[#8696A0]" />
                        ) : (
                          <Check className="h-4 w-4 shrink-0 text-[#8696A0]" />
                        )
                      )}
                      {renderPreviewIcon(lastMsg)}
                      <span className="truncate">
                        {lastMsg
                          ? chat.isGroup && lastMsg.senderId !== 'me' && lastMsg.senderName
                            ? `${lastMsg.senderName.split(' ')[0]}: ${lastMsg.text}`
                            : lastMsg.type === 'document'
                              ? lastMsg.attachment?.title || lastMsg.text
                              : lastMsg.text
                          : 'Tap to start messaging'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {chat.muted && (
                        <BellOff className="h-3.5 w-3.5 text-[#8696A0]" aria-label="Muted" />
                      )}
                      {chat.pinned && (
                        <Pin className="h-3.5 w-3.5 text-[#8696A0] rotate-45" aria-label="Pinned" />
                      )}
                      {chat.unreadCount > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#00A884] text-white dark:text-[#111B21] text-[11px] font-semibold flex items-center justify-center tabular-nums">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}

        {/* Quiet encryption footnote */}
        {!editMode && filteredChats.length > 0 && (
          <div className="py-6 text-center text-[11.5px] text-[#667781] dark:text-[#8696A0]">
            Your personal messages are end-to-end encrypted
          </div>
        )}
      </div>

      {/* Material FAB for new chat */}
      {!editMode && !showArchived && (
        <button
          onClick={onOpenNewChat}
          aria-label="New chat"
          className="absolute bottom-20 lg:bottom-5 right-4 h-14 w-14 rounded-2xl bg-[#008069] hover:bg-[#006B58] dark:bg-[#00A884] dark:hover:bg-[#06CF9C] text-white dark:text-[#111B21] shadow-lg shadow-[#008069]/30 flex items-center justify-center transition-transform active:scale-95 z-10"
        >
          <Plus className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}
