import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Copy,
  FileText,
  MapPin,
  Mic,
  MoreVertical,
  Paperclip,
  Phone,
  Play,
  Reply,
  Search,
  Send,
  Star,
  Trash2,
  User as UserIcon,
  Video,
  X,
} from 'lucide-react';
import {
  ChatMessage,
  ChatThread,
  Contact,
  FontSizeOption,
  MessageType,
  WallpaperId,
} from '../types/whatsapp';
import { formatBubbleTime, getContactFullName, WALLPAPER_OPTIONS } from '../data/seedData';
import { Avatar } from './Avatar';
import { AddAttachmentModal } from './AddAttachmentModal';

interface ChatThreadScreenProps {
  chat: ChatThread;
  contact?: Contact;
  contacts: Contact[];
  messages: ChatMessage[];
  wallpaper: WallpaperId;
  fontSize: FontSizeOption;
  enterIsSend: boolean;
  highlightMessageId?: string;
  onBack: () => void;
  onOpenContactInfo: () => void;
  onSendMessage: (
    text: string,
    options?: {
      type?: MessageType;
      replyToId?: string;
      attachment?: ChatMessage['attachment'];
    }
  ) => void;
  onToggleStar: (messageId: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onVotePoll: (messageId: string, optionId: string) => void;
  onStartCall: (type: 'voice' | 'video') => void;
  onCopyText: (text: string) => void;
}

const FONT_SIZE_CLASS: Record<FontSizeOption, string> = {
  Small: 'text-[13px]',
  Medium: 'text-[14.5px]',
  Large: 'text-[16px]',
};

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '🙏', '🎉'];

export function ChatThreadScreen({
  chat,
  contact,
  contacts,
  messages,
  wallpaper,
  fontSize,
  enterIsSend,
  highlightMessageId,
  onBack,
  onOpenContactInfo,
  onSendMessage,
  onToggleStar,
  onDeleteMessage,
  onToggleReaction,
  onVotePoll,
  onStartCall,
  onCopyText,
}: ChatThreadScreenProps) {
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [activeMsgId, setActiveMsgId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const wallpaperClass =
    WALLPAPER_OPTIONS.find((w) => w.id === wallpaper)?.className ||
    'wa-chat-wallpaper-default';

  const displayName = chat.isGroup
    ? chat.groupName || 'Group Chat'
    : getContactFullName(contact);

  const subtitle = chat.isGroup
    ? `${(chat.groupMembers?.length || 2) + 1} participants`
    : contact?.isOnline
      ? 'online'
      : `last seen ${contact?.lastSeen || 'recently'}`;

  const visibleMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.text.toLowerCase().includes(q) ||
        m.attachment?.title?.toLowerCase().includes(q)
    );
  }, [messages, searchQuery]);

  const msgById = useMemo(() => {
    const map = new Map<string, ChatMessage>();
    messages.forEach((m) => map.set(m.id, m));
    return map;
  }, [messages]);

  useEffect(() => {
    if (highlightMessageId && msgRefs.current[highlightMessageId]) {
      msgRefs.current[highlightMessageId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      setActiveMsgId(highlightMessageId);
      const t = window.setTimeout(() => setActiveMsgId(null), 2200);
      return () => window.clearTimeout(t);
    }
    endRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [chat.id, highlightMessageId, messages.length]);

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed, { replyToId: replyTo?.id });
    setDraft('');
    setReplyTo(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && enterIsSend) {
      e.preventDefault();
      handleSend();
    }
  };

  const activeMessage = activeMsgId ? msgById.get(activeMsgId) : null;

  return (
    <div className={`relative h-full flex flex-col ${wallpaperClass}`}>
      {/* Top App Bar */}
      <header className="h-14 shrink-0 px-2 bg-[#008069] dark:bg-[#1F2C34] text-white flex items-center justify-between gap-1 z-20">
        <div className="flex items-center gap-1 min-w-0 flex-1">
          <button
            onClick={onBack}
            aria-label="Back to chats"
            className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10 lg:hidden"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <button
            onClick={onOpenContactInfo}
            className="flex items-center gap-2.5 min-w-0 flex-1 py-1 px-1.5 rounded-xl hover:bg-white/10 transition-colors text-left"
          >
            <Avatar
              src={chat.isGroup ? undefined : contact?.avatarUrl}
              name={displayName}
              color={chat.isGroup ? chat.groupAvatarColor : contact?.avatarColor}
              isGroup={chat.isGroup}
              size="sm"
            />
            <div className="min-w-0">
              <div className="text-[15.5px] font-semibold leading-tight truncate">
                {displayName}
              </div>
              <div className="text-[11.5px] text-white/80 leading-tight truncate">
                {subtitle}
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center shrink-0 relative">
          <button
            onClick={() => onStartCall('video')}
            aria-label="Video call"
            className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <Video className="h-5 w-5" />
          </button>
          <button
            onClick={() => onStartCall('voice')}
            aria-label="Voice call"
            className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <Phone className="h-4 w-4" />
          </button>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Chat options"
            className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10"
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
              <div className="absolute right-1 top-12 w-48 rounded-2xl bg-white dark:bg-[#233138] text-[#111B21] dark:text-[#E9EDEF] shadow-xl border border-[#E9EDEF] dark:border-[#2F3B43] py-1.5 z-30 wa-animate-scale">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenContactInfo();
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
                >
                  View contact info
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
                >
                  Search messages
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setAddModalOpen(true);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
                >
                  Attach media
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* In-chat Search bar */}
      {searchOpen && (
        <div className="px-3 py-2 bg-white dark:bg-[#1F2C34] border-b border-[#E9EDEF] dark:border-[#222E35] flex items-center gap-2 z-10 wa-animate-fade">
          <Search className="h-4 w-4 text-[#667781] shrink-0" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in conversation"
            className="flex-1 bg-transparent text-sm text-[#111B21] dark:text-[#E9EDEF] focus:outline-none"
          />
          <button
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery('');
            }}
            aria-label="Close message search"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#667781]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Selected message quick action bar */}
      {activeMessage && (
        <div className="px-3 py-1.5 bg-[#E7F8F2] dark:bg-[#0A332C] border-b border-[#00A884]/20 flex items-center justify-between gap-2 z-10 wa-animate-fade">
          <div className="flex items-center gap-1 overflow-x-auto">
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => {
                  onToggleReaction(activeMessage.id, emoji);
                  setActiveMsgId(null);
                }}
                className="h-8 w-8 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-base flex items-center justify-center shrink-0"
              >
                {emoji}
              </button>
            ))}
          </div>
          <div className="flex items-center shrink-0">
            <button
              onClick={() => {
                setReplyTo(activeMessage);
                setActiveMsgId(null);
              }}
              aria-label="Reply to message"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#006B58] dark:text-[#E9EDEF] hover:bg-black/5"
            >
              <Reply className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                onToggleStar(activeMessage.id);
                setActiveMsgId(null);
              }}
              aria-label={activeMessage.starred ? 'Unstar message' : 'Star message'}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#006B58] dark:text-[#E9EDEF] hover:bg-black/5"
            >
              <Star className={`h-4 w-4 ${activeMessage.starred ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={() => {
                onCopyText(activeMessage.text);
                setActiveMsgId(null);
              }}
              aria-label="Copy message"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#006B58] dark:text-[#E9EDEF] hover:bg-black/5"
            >
              <Copy className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                onDeleteMessage(activeMessage.id);
                setActiveMsgId(null);
              }}
              aria-label="Delete message"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#DC2626] dark:text-[#F87171] hover:bg-black/5"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Message stream */}
      <div className="flex-1 overflow-y-auto wa-scroll px-3 sm:px-6 lg:px-10 py-4 space-y-2">
        <div className="flex justify-center mb-3">
          <span className="px-3 py-1 rounded-lg bg-white/90 dark:bg-[#182229]/90 shadow-sm text-[11px] font-medium text-[#54656F] dark:text-[#8696A0]">
            Today
          </span>
        </div>

        <div className="flex justify-center mb-4">
          <p className="max-w-sm text-center px-3.5 py-2 rounded-xl bg-[#FFEECD]/90 dark:bg-[#182229] text-[11.5px] leading-snug text-[#54656F] dark:text-[#FFD279]/90">
            Messages and calls are end-to-end encrypted. No one outside of this chat can read or listen to them.
          </p>
        </div>

        {visibleMessages.map((msg) => {
          const isMe = msg.senderId === 'me';
          const replied = msg.replyToId ? msgById.get(msg.replyToId) : undefined;
          const isHighlighted = highlightMessageId === msg.id || activeMsgId === msg.id;

          return (
            <div
              key={msg.id}
              ref={(el) => {
                msgRefs.current[msg.id] = el;
              }}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div
                onClick={() => setActiveMsgId((curr) => (curr === msg.id ? null : msg.id))}
                className={`relative max-w-[85%] sm:max-w-[70%] lg:max-w-[60%] rounded-2xl px-3 py-2 shadow-sm transition-all cursor-pointer ${
                  isMe
                    ? 'bg-[#D9FDD3] dark:bg-[#005C4B] text-[#111B21] dark:text-[#E9EDEF] rounded-tr-sm'
                    : 'bg-white dark:bg-[#202C33] text-[#111B21] dark:text-[#E9EDEF] rounded-tl-sm'
                } ${isHighlighted ? 'ring-2 ring-[#00A884]' : ''}`}
              >
                {/* Group sender name */}
                {!isMe && chat.isGroup && msg.senderName && (
                  <div className="text-[11.5px] font-semibold text-[#008069] dark:text-[#53BDEB] mb-0.5">
                    {msg.senderName}
                  </div>
                )}

                {/* Quoted reply preview */}
                {replied && (
                  <div className="mb-1.5 rounded-lg bg-black/[0.05] dark:bg-black/25 px-2.5 py-1.5 text-xs">
                    <div className="font-semibold text-[#008069] dark:text-[#00A884]">
                      {replied.senderId === 'me' ? 'You' : replied.senderName || displayName}
                    </div>
                    <div className="truncate text-[#54656F] dark:text-[#8696A0]">
                      {replied.text}
                    </div>
                  </div>
                )}

                {/* Rich attachment rendering */}
                {msg.type === 'image' && msg.attachment?.imageUrl && (
                  <div className="mb-1.5 rounded-xl overflow-hidden bg-black/10">
                    <img
                      src={msg.attachment.imageUrl}
                      alt={msg.attachment.title || 'Shared photo'}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-64 object-cover"
                    />
                  </div>
                )}

                {msg.type === 'document' && (
                  <div className="mb-1.5 rounded-xl bg-black/[0.04] dark:bg-black/20 px-3 py-2.5 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-[#008069]/15 dark:bg-[#00A884]/20 text-[#008069] dark:text-[#00A884] flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-medium truncate">
                        {msg.attachment?.title || 'Document'}
                      </div>
                      <div className="text-[11px] text-[#667781] dark:text-[#8696A0] tabular-nums">
                        {msg.attachment?.subtitle || 'File'} · {msg.attachment?.size || '1.2 MB'}
                      </div>
                    </div>
                  </div>
                )}

                {msg.type === 'location' && (
                  <div className="mb-1.5 rounded-xl overflow-hidden bg-[#E2EFE6] dark:bg-[#0D1C19] p-3 flex items-start gap-2.5">
                    <div className="h-9 w-9 rounded-full bg-[#008069] text-white flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold">
                        {msg.attachment?.title || 'Shared Location'}
                      </div>
                      <div className="text-xs text-[#54656F] dark:text-[#8696A0]">
                        {msg.attachment?.subtitle}
                      </div>
                      <div className="text-[10.5px] font-mono text-[#667781] dark:text-[#8696A0] mt-0.5 tabular-nums">
                        {msg.attachment?.coordinates}
                      </div>
                    </div>
                  </div>
                )}

                {msg.type === 'contact' && (
                  <div className="mb-1.5 rounded-xl bg-black/[0.04] dark:bg-black/20 p-2.5 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-[#008069]/15 dark:bg-[#00A884]/20 text-[#008069] dark:text-[#00A884] flex items-center justify-center shrink-0">
                      <UserIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold truncate">
                        {msg.attachment?.title || 'Contact Card'}
                      </div>
                      <div className="text-xs font-mono text-[#667781] dark:text-[#8696A0] tabular-nums">
                        {msg.attachment?.contactPhone}
                      </div>
                    </div>
                  </div>
                )}

                {msg.type === 'audio' && (
                  <div className="flex items-center gap-2.5 py-1 pr-2 min-w-[200px]">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPlayingAudioId((curr) => (curr === msg.id ? null : msg.id));
                      }}
                      aria-label="Play voice message"
                      className="h-9 w-9 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] flex items-center justify-center shrink-0"
                    >
                      <Play className="h-4 w-4 ml-0.5" />
                    </button>
                    <div className="flex-1 flex items-center gap-0.5 h-6">
                      {[10, 16, 8, 20, 14, 18, 12, 22, 10, 15, 19, 8, 14, 12, 16].map((h, idx) => (
                        <span
                          key={idx}
                          className={`w-1 rounded-full transition-colors ${
                            playingAudioId === msg.id && idx < 9
                              ? 'bg-[#00A884]'
                              : 'bg-[#8696A0]/60'
                          }`}
                          style={{ height: `${h}px` }}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#667781] dark:text-[#8696A0]">
                      {msg.attachment?.duration || '0:32'}
                    </span>
                  </div>
                )}

                {msg.type === 'poll' && msg.attachment?.pollOptions && (
                  <div className="mb-1.5 min-w-[220px] space-y-2">
                    <div className="text-[14px] font-semibold">
                      {msg.attachment.title || msg.text}
                    </div>
                    <div className="space-y-1.5">
                      {(() => {
                        const totalVotes = msg.attachment.pollOptions.reduce(
                          (acc, o) => acc + o.votes,
                          0
                        );
                        return msg.attachment.pollOptions.map((opt) => {
                          const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                          return (
                            <button
                              key={opt.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                onVotePoll(msg.id, opt.id);
                              }}
                              className="w-full text-left rounded-lg bg-black/[0.04] dark:bg-black/20 p-2 hover:bg-black/[0.07] dark:hover:bg-black/30 transition-colors"
                            >
                              <div className="flex items-center justify-between text-xs gap-2">
                                <span className="flex items-center gap-1.5 font-medium">
                                  <span
                                    className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ${
                                      opt.votedByMe
                                        ? 'bg-[#008069] border-[#008069] text-white'
                                        : 'border-[#8696A0]'
                                    }`}
                                  >
                                    {opt.votedByMe && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                                  </span>
                                  {opt.text}
                                </span>
                                <span className="tabular-nums text-[#667781] dark:text-[#8696A0]">
                                  {opt.votes}
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10 mt-1.5 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#00A884] transition-all"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </button>
                          );
                        });
                      })()}
                    </div>
                  </div>
                )}

                {/* Message body text */}
                {msg.type !== 'audio' && msg.type !== 'poll' && (
                  <p className={`${FONT_SIZE_CLASS[fontSize]} leading-relaxed whitespace-pre-wrap break-words`}>
                    {msg.text}
                  </p>
                )}

                {/* Timestamp + ticks + star */}
                <div className="flex items-center justify-end gap-1 mt-1 -mb-0.5 text-[10.5px] text-[#667781] dark:text-[#8696A0] tabular-nums">
                  {msg.starred && (
                    <Star className="h-3 w-3 fill-current text-[#667781] dark:text-[#8696A0]" />
                  )}
                  <span>{formatBubbleTime(msg.timestamp)}</span>
                  {isMe &&
                    (msg.status === 'read' ? (
                      <CheckCheck className="h-3.5 w-3.5 text-[#53BDEB]" />
                    ) : msg.status === 'delivered' ? (
                      <CheckCheck className="h-3.5 w-3.5 text-[#8696A0]" />
                    ) : (
                      <Check className="h-3.5 w-3.5 text-[#8696A0]" />
                    ))}
                </div>

                {/* Reaction chips */}
                {msg.reactions && msg.reactions.length > 0 && (
                  <div className="absolute -bottom-3 right-2 px-1.5 py-0.5 rounded-full bg-white dark:bg-[#233138] shadow-sm border border-[#E9EDEF] dark:border-[#2F3B43] text-xs flex items-center gap-0.5">
                    {msg.reactions.map((r, i) => (
                      <span key={i}>{r}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Reply bar */}
      {replyTo && (
        <div className="px-3 pt-2 bg-transparent">
          <div className="rounded-t-2xl bg-white dark:bg-[#202C33] px-3.5 py-2 flex items-center justify-between gap-2 shadow-sm border-b border-[#E9EDEF] dark:border-[#2F3B43]">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#008069] dark:text-[#00A884]">
                Replying to {replyTo.senderId === 'me' ? 'yourself' : replyTo.senderName || displayName}
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0] truncate">
                {replyTo.text}
              </div>
            </div>
            <button
              onClick={() => setReplyTo(null)}
              aria-label="Cancel reply"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#667781] hover:bg-black/5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Message composer */}
      <div className="px-2.5 py-2 flex items-end gap-2 shrink-0 pb-safe">
        <div className="flex-1 min-h-[48px] rounded-3xl bg-white dark:bg-[#2A3942] shadow-sm px-2 py-1 flex items-end gap-1">
          <button
            onClick={() => setAddModalOpen(true)}
            aria-label="Open attachments"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#54656F] dark:text-[#8696A0] hover:bg-black/5 dark:hover:bg-white/5 transition-colors shrink-0"
          >
            <Paperclip className="h-5 w-5" />
          </button>

          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message"
            className="flex-1 max-h-28 py-2.5 bg-transparent text-[15px] text-[#111B21] dark:text-[#E9EDEF] placeholder:text-[#667781] dark:placeholder:text-[#8696A0] focus:outline-none resize-none leading-snug"
          />
        </div>

        <button
          onClick={
            draft.trim()
              ? handleSend
              : () =>
                  onSendMessage('Voice message', {
                    type: 'audio',
                    attachment: { duration: '0:18' },
                  })
          }
          aria-label={draft.trim() ? 'Send message' : 'Send voice message'}
          className="h-12 w-12 shrink-0 rounded-full bg-[#008069] hover:bg-[#006B58] dark:bg-[#00A884] dark:hover:bg-[#06CF9C] text-white dark:text-[#111B21] shadow-md flex items-center justify-center transition-transform active:scale-95"
        >
          {draft.trim() ? <Send className="h-5 w-5 ml-0.5" /> : <Mic className="h-5 w-5" />}
        </button>
      </div>

      {/* WhatsApp Add Modal (Attachment bottom sheet) */}
      <AddAttachmentModal
        open={addModalOpen}
        contacts={contacts}
        onClose={() => setAddModalOpen(false)}
        onSendAttachment={(text, type, attachment) => {
          onSendMessage(text, { type, attachment, replyToId: replyTo?.id });
          setReplyTo(null);
          setAddModalOpen(false);
        }}
      />
    </div>
  );
}
