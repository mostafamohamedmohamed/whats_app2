import { useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Bell,
  BellOff,
  ChevronRight,
  Clock,
  Edit3,
  Lock,
  MessageSquare,
  Phone,
  Search,
  Star,
  ThumbsDown,
  Trash2,
  Video,
} from 'lucide-react';
import { ChatMessage, ChatThread, Contact } from '../types/whatsapp';
import { getContactFullName } from '../data/seedData';
import { Avatar } from './Avatar';
import { SettingsModal } from './SettingsModal';

interface ContactInfoScreenProps {
  contact: Contact;
  chat?: ChatThread;
  messages: ChatMessage[];
  onBack: () => void;
  onEditContact: () => void;
  onStartCall: (type: 'voice' | 'video') => void;
  onToggleMute: () => void;
  onUpdateContact: (patch: Partial<Contact>) => void;
  onOpenStarred: () => void;
  onOpenChat: () => void;
  onDeleteContact: () => void;
  onToast: (msg: string) => void;
}

const DISAPPEARING_OPTIONS: Array<'Off' | '24 hours' | '7 days' | '90 days'> = [
  'Off',
  '24 hours',
  '7 days',
  '90 days',
];

const TONE_OPTIONS = ['Default (Signal)', 'Chime', 'Bell', 'Ping', 'Soft Drop', 'Silent'];

export function ContactInfoScreen({
  contact,
  chat,
  messages,
  onBack,
  onEditContact,
  onStartCall,
  onToggleMute,
  onUpdateContact,
  onOpenStarred,
  onOpenChat,
  onDeleteContact,
  onToast,
}: ContactInfoScreenProps) {
  const [modal, setModal] = useState<'none' | 'disappearing' | 'tone' | 'block' | 'delete'>('none');

  const fullName = getContactFullName(contact);
  const mediaMessages = messages.filter((m) => m.type === 'image' && m.attachment?.imageUrl);
  const starredCount = messages.filter((m) => m.starred).length;
  const isMuted = Boolean(chat?.muted);

  return (
    <div className="h-full flex flex-col bg-[#F0F2F5] dark:bg-[#0B141A]">
      <header className="h-14 shrink-0 px-2 bg-[#008069] dark:bg-[#1F2C34] text-white flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={onBack}
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[17px] font-semibold">Contact info</h1>
        </div>
        <button
          onClick={onEditContact}
          aria-label="Edit contact"
          className="min-h-[40px] px-3 rounded-full flex items-center gap-1.5 text-xs font-medium hover:bg-white/10"
        >
          <Edit3 className="h-4 w-4" />
          <span>Edit</span>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto wa-scroll pb-10 space-y-2.5">
        {/* Hero section */}
        <section className="bg-white dark:bg-[#111B21] px-6 py-7 flex flex-col items-center text-center shadow-sm">
          <Avatar
            src={contact.avatarUrl}
            name={fullName}
            color={contact.avatarColor}
            size="xl"
          />
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#111B21] dark:text-[#E9EDEF]">
            {fullName}
          </h2>
          <p className="mt-1 text-sm font-mono tabular-nums text-[#667781] dark:text-[#8696A0]">
            {contact.phone}
          </p>
          {contact.label && (
            <p className="mt-1 text-xs text-[#667781] dark:text-[#8696A0]">
              {contact.label} · {contact.isOnline ? 'online' : `last seen ${contact.lastSeen}`}
            </p>
          )}

          {/* Quick action buttons */}
          <div className="mt-6 w-full max-w-sm grid grid-cols-4 gap-2">
            {[
              { label: 'Message', icon: MessageSquare, onClick: onOpenChat },
              { label: 'Audio', icon: Phone, onClick: () => onStartCall('voice') },
              { label: 'Video', icon: Video, onClick: () => onStartCall('video') },
              { label: 'Search', icon: Search, onClick: onOpenChat },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-[#F0F2F5] dark:hover:bg-[#202C33] transition-colors"
                >
                  <div className="h-10 w-10 rounded-full bg-[#E7F8F2] dark:bg-[#0A332C] text-[#008069] dark:text-[#00A884] flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-[#008069] dark:text-[#00A884]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* About */}
        <section className="bg-white dark:bg-[#111B21] px-5 py-4 shadow-sm">
          <div className="text-xs font-medium text-[#667781] dark:text-[#8696A0]">About</div>
          <p className="mt-1 text-[15px] text-[#111B21] dark:text-[#E9EDEF]">{contact.about}</p>
        </section>

        {/* Media, links, and docs */}
        <section className="bg-white dark:bg-[#111B21] px-5 py-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[13px] font-medium text-[#667781] dark:text-[#8696A0]">
              Media, links, and docs
            </span>
            <span className="text-xs font-medium text-[#667781] dark:text-[#8696A0] tabular-nums">
              {mediaMessages.length}
            </span>
          </div>
          {mediaMessages.length > 0 ? (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {mediaMessages.map((m) => (
                <img
                  key={m.id}
                  src={m.attachment!.imageUrl}
                  alt={m.attachment?.title || 'Shared media'}
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 rounded-xl object-cover shrink-0 bg-[#E9EDEF] dark:bg-[#202C33]"
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#667781] dark:text-[#8696A0]">
              No shared photos yet in this conversation.
            </p>
          )}
        </section>

        {/* Preferences */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <button
            onClick={onToggleMute}
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              {isMuted ? (
                <BellOff className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
              ) : (
                <Bell className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
              )}
              <span className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Mute notifications
              </span>
            </div>
            <span
              className={`h-6 w-11 rounded-full p-0.5 transition-colors flex items-center ${
                isMuted ? 'bg-[#00A884] justify-end' : 'bg-[#D1D7DB] dark:bg-[#3B4A54] justify-start'
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
            </span>
          </button>

          <button
            onClick={() => setModal('tone')}
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              <Bell className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
              <div>
                <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                  Custom notifications
                </div>
                <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                  {contact.customTone || 'Default (Signal)'}
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={onOpenStarred}
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              <Star className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
              <span className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Starred messages
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#667781] dark:text-[#8696A0] tabular-nums">
              <span>{starredCount}</span>
              <ChevronRight className="h-4 w-4 text-[#8696A0]" />
            </div>
          </button>

          <button
            onClick={() => setModal('disappearing')}
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              <Clock className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
              <div>
                <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                  Disappearing messages
                </div>
                <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                  {contact.disappearingMessages || 'Off'}
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <div className="px-5 py-3.5 flex items-start gap-4">
            <Lock className="h-5 w-5 text-[#667781] dark:text-[#8696A0] mt-0.5 shrink-0" />
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Encryption</div>
              <p className="text-xs text-[#667781] dark:text-[#8696A0] mt-0.5">
                Messages and calls are end-to-end encrypted. Tap to verify security code.
              </p>
            </div>
          </div>
        </section>

        {/* Actions */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <button
            onClick={() => setModal('block')}
            className="w-full min-h-[54px] px-5 flex items-center gap-4 text-[#EA0038] hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <Ban className="h-5 w-5" />
            <span className="text-[15px] font-medium">
              {contact.isBlocked ? `Unblock ${contact.firstName}` : `Block ${contact.firstName}`}
            </span>
          </button>

          <button
            onClick={() => onToast(`Report submitted for ${fullName}`)}
            className="w-full min-h-[54px] px-5 flex items-center gap-4 text-[#EA0038] hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <ThumbsDown className="h-5 w-5" />
            <span className="text-[15px] font-medium">Report {contact.firstName}</span>
          </button>

          <button
            onClick={() => setModal('delete')}
            className="w-full min-h-[54px] px-5 flex items-center gap-4 text-[#EA0038] hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <Trash2 className="h-5 w-5" />
            <span className="text-[15px] font-medium">Delete contact</span>
          </button>
        </section>
      </div>

      {/* Disappearing Messages Modal */}
      <SettingsModal
        open={modal === 'disappearing'}
        title="Disappearing messages"
        subtitle="New messages will disappear from this chat after the selected duration."
        onClose={() => setModal('none')}
      >
        <div className="space-y-1 py-1">
          {DISAPPEARING_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => {
                onUpdateContact({ disappearingMessages: opt });
                onToast(`Disappearing messages: ${opt}`);
                setModal('none');
              }}
              className="w-full min-h-[44px] px-2 flex items-center gap-3 rounded-xl hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
            >
              <span
                className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                  (contact.disappearingMessages || 'Off') === opt
                    ? 'border-[#008069] dark:border-[#00A884]'
                    : 'border-[#8696A0]'
                }`}
              >
                {(contact.disappearingMessages || 'Off') === opt && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[#008069] dark:bg-[#00A884]" />
                )}
              </span>
              <span className="text-sm">{opt}</span>
            </button>
          ))}
        </div>
      </SettingsModal>

      {/* Custom Notification Tone Modal */}
      <SettingsModal
        open={modal === 'tone'}
        title="Custom notification tone"
        onClose={() => setModal('none')}
      >
        <div className="space-y-1 py-1">
          {TONE_OPTIONS.map((tone) => (
            <button
              key={tone}
              onClick={() => {
                onUpdateContact({ customTone: tone });
                onToast(`Tone set to ${tone}`);
                setModal('none');
              }}
              className="w-full min-h-[44px] px-2 flex items-center gap-3 rounded-xl hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
            >
              <span
                className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                  (contact.customTone || 'Default (Signal)') === tone
                    ? 'border-[#008069] dark:border-[#00A884]'
                    : 'border-[#8696A0]'
                }`}
              >
                {(contact.customTone || 'Default (Signal)') === tone && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[#008069] dark:bg-[#00A884]" />
                )}
              </span>
              <span className="text-sm">{tone}</span>
            </button>
          ))}
        </div>
      </SettingsModal>

      {/* Block confirm */}
      <SettingsModal
        open={modal === 'block'}
        title={contact.isBlocked ? `Unblock ${fullName}?` : `Block ${fullName}?`}
        subtitle={
          contact.isBlocked
            ? 'They will be able to call and message you again.'
            : 'Blocked contacts will no longer be able to call you or send you messages.'
        }
        onClose={() => setModal('none')}
        footer={
          <>
            <button
              onClick={() => setModal('none')}
              className="min-h-[40px] px-4 rounded-full text-sm font-medium text-[#54656F] dark:text-[#8696A0]"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onUpdateContact({ isBlocked: !contact.isBlocked });
                onToast(contact.isBlocked ? `${contact.firstName} unblocked` : `${contact.firstName} blocked`);
                setModal('none');
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#EA0038] text-white text-sm font-semibold"
            >
              {contact.isBlocked ? 'Unblock' : 'Block'}
            </button>
          </>
        }
      >
        <div />
      </SettingsModal>

      {/* Delete contact confirm */}
      <SettingsModal
        open={modal === 'delete'}
        title={`Delete ${fullName}?`}
        subtitle="This removes the contact and its conversation thread from your device."
        onClose={() => setModal('none')}
        footer={
          <>
            <button
              onClick={() => setModal('none')}
              className="min-h-[40px] px-4 rounded-full text-sm font-medium text-[#54656F] dark:text-[#8696A0]"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setModal('none');
                onDeleteContact();
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#EA0038] text-white text-sm font-semibold"
            >
              Delete
            </button>
          </>
        }
      >
        <div />
      </SettingsModal>
    </div>
  );
}
