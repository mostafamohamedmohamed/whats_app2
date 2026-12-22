import { useMemo, useState } from 'react';
import { ArrowLeft, Search, Star, StarOff, X } from 'lucide-react';
import { ChatMessage, ChatThread, Contact } from '../types/whatsapp';
import { formatRelativeDate, getContactFullName } from '../data/seedData';
import { Avatar } from './Avatar';
import { SettingsModal } from './SettingsModal';

interface StarredMessagesScreenProps {
  messages: ChatMessage[];
  chats: ChatThread[];
  contacts: Contact[];
  onBack: () => void;
  onJumpToMessage: (chatId: string, messageId: string) => void;
  onToggleStar: (messageId: string) => void;
  onUnstarAll: () => void;
}

export function StarredMessagesScreen({
  messages,
  chats,
  contacts,
  onBack,
  onJumpToMessage,
  onToggleStar,
  onUnstarAll,
}: StarredMessagesScreenProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [confirmUnstarAll, setConfirmUnstarAll] = useState(false);

  const chatById = useMemo(() => {
    const map = new Map<string, ChatThread>();
    chats.forEach((c) => map.set(c.id, c));
    return map;
  }, [chats]);

  const contactById = useMemo(() => {
    const map = new Map<string, Contact>();
    contacts.forEach((c) => map.set(c.id, c));
    return map;
  }, [contacts]);

  const starredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages
      .filter((m) => m.starred)
      .filter((m) => !q || m.text.toLowerCase().includes(q))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [messages, query]);

  return (
    <div className="h-full flex flex-col bg-[#F0F2F5] dark:bg-[#0B141A]">
      <header className="h-14 shrink-0 px-2 bg-[#008069] dark:bg-[#1F2C34] text-white flex items-center justify-between">
        <div className="flex items-center gap-1 min-w-0">
          <button
            onClick={onBack}
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[17px] font-semibold truncate">Starred messages</h1>
        </div>

        <div className="flex items-center shrink-0">
          <button
            onClick={() => {
              setSearchOpen((v) => !v);
              if (searchOpen) setQuery('');
            }}
            aria-label="Search starred messages"
            className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <Search className="h-5 w-5" />
          </button>
          {starredList.length > 0 && (
            <button
              onClick={() => setConfirmUnstarAll(true)}
              className="min-h-[36px] px-3 rounded-full text-xs font-medium hover:bg-white/10 whitespace-nowrap"
            >
              Unstar all
            </button>
          )}
        </div>
      </header>

      {searchOpen && (
        <div className="px-3 py-2 bg-white dark:bg-[#111B21] border-b border-[#E9EDEF] dark:border-[#222E35] flex items-center gap-2">
          <Search className="h-4 w-4 text-[#667781]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search starred messages"
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <button onClick={() => setQuery('')} aria-label="Clear search">
            <X className="h-4 w-4 text-[#667781]" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto wa-scroll p-3 sm:p-5 space-y-2.5">
        {starredList.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <div className="h-16 w-16 rounded-full bg-white dark:bg-[#1F2C34] text-[#008069] dark:text-[#00A884] mx-auto flex items-center justify-center shadow-sm">
              <Star className="h-7 w-7" />
            </div>
            <p className="text-sm font-medium text-[#111B21] dark:text-[#E9EDEF]">
              No starred messages
            </p>
            <p className="text-xs text-[#667781] dark:text-[#8696A0] max-w-xs mx-auto">
              Tap any message in a conversation and select the star icon to save it here for quick reference.
            </p>
          </div>
        ) : (
          starredList.map((msg) => {
            const chat = chatById.get(msg.chatId);
            const contact = chat ? contactById.get(chat.contactId) : undefined;
            const senderLabel =
              msg.senderId === 'me'
                ? 'You'
                : msg.senderName || getContactFullName(contact);
            const threadLabel = chat?.isGroup ? chat.groupName : getContactFullName(contact);

            return (
              <div
                key={msg.id}
                className="bg-white dark:bg-[#111B21] rounded-2xl p-4 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar
                      src={chat?.isGroup ? undefined : contact?.avatarUrl}
                      name={threadLabel || 'Chat'}
                      color={chat?.isGroup ? chat.groupAvatarColor : contact?.avatarColor}
                      isGroup={chat?.isGroup}
                      size="xs"
                    />
                    <div className="text-xs text-[#667781] dark:text-[#8696A0] truncate">
                      <span className="font-semibold text-[#111B21] dark:text-[#E9EDEF]">
                        {senderLabel}
                      </span>{' '}
                      · {threadLabel}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[11px] text-[#667781] dark:text-[#8696A0] tabular-nums">
                      {formatRelativeDate(msg.timestamp)}
                    </span>
                    <button
                      onClick={() => onToggleStar(msg.id)}
                      aria-label="Remove star"
                      className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-full text-[#667781] hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      <StarOff className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => onJumpToMessage(msg.chatId, msg.id)}
                  className="w-full text-left rounded-xl bg-[#F0F2F5]/70 dark:bg-[#202C33] px-3.5 py-2.5 hover:brightness-95 transition-all"
                >
                  {msg.type === 'image' && msg.attachment?.imageUrl && (
                    <img
                      src={msg.attachment.imageUrl}
                      alt="Starred media"
                      referrerPolicy="no-referrer"
                      className="h-32 w-full rounded-lg object-cover mb-2"
                    />
                  )}
                  <p className="text-sm text-[#111B21] dark:text-[#E9EDEF] leading-relaxed">
                    {msg.text}
                  </p>
                </button>
              </div>
            );
          })
        )}
      </div>

      <SettingsModal
        open={confirmUnstarAll}
        title="Unstar all messages?"
        subtitle="You will still be able to read these messages in their original chats."
        onClose={() => setConfirmUnstarAll(false)}
        footer={
          <>
            <button
              onClick={() => setConfirmUnstarAll(false)}
              className="min-h-[40px] px-4 rounded-full text-sm font-medium text-[#54656F] dark:text-[#8696A0]"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onUnstarAll();
                setConfirmUnstarAll(false);
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
            >
              Unstar all
            </button>
          </>
        }
      >
        <div />
      </SettingsModal>
    </div>
  );
}
