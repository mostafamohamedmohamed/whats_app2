import { useEffect, useMemo, useState } from 'react';
import {
  BellOff,
  Camera,
  ChevronLeft,
  ChevronRight,
  Lock,
  Pencil,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { Contact, StatusUpdate, UserProfile } from '../types/whatsapp';
import { ASSET_IMAGES, formatRelativeDate, getContactFullName } from '../data/seedData';
import { Avatar } from './Avatar';
import { SettingsModal } from './SettingsModal';

interface StatusScreenProps {
  profile: UserProfile;
  contacts: Contact[];
  statusUpdates: StatusUpdate[];
  onAddStatus: (payload: {
    type: 'text' | 'image';
    text?: string;
    bgColor?: string;
    imageUrl?: string;
    caption?: string;
  }) => void;
  onMarkViewed: (statusId: string) => void;
  onToggleMuteContact: (contactId: string) => void;
  onReplyToStatus: (contactId: string, text: string) => void;
}

const STATUS_BG_COLORS = ['#005C4B', '#1E3A5F', '#4A2C2A', '#3B0764', '#0F766E', '#334155'];

export function StatusScreen({
  profile,
  contacts,
  statusUpdates,
  onAddStatus,
  onMarkViewed,
  onToggleMuteContact,
  onReplyToStatus,
}: StatusScreenProps) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [viewerList, setViewerList] = useState<StatusUpdate[]>([]);
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState('');

  const [composeOpen, setComposeOpen] = useState(false);
  const [composeType, setComposeType] = useState<'text' | 'image'>('text');
  const [composeText, setComposeText] = useState('');
  const [composeBg, setComposeBg] = useState(STATUS_BG_COLORS[0]);

  const contactById = useMemo(() => {
    const map = new Map<string, Contact>();
    contacts.forEach((c) => map.set(c.id, c));
    return map;
  }, [contacts]);

  const myStatuses = useMemo(
    () => statusUpdates.filter((s) => s.contactId === 'me'),
    [statusUpdates]
  );

  const recentStatuses = useMemo(
    () => statusUpdates.filter((s) => s.contactId !== 'me' && !s.viewed && !s.muted),
    [statusUpdates]
  );

  const viewedStatuses = useMemo(
    () => statusUpdates.filter((s) => s.contactId !== 'me' && s.viewed && !s.muted),
    [statusUpdates]
  );

  const activeViewerStatus = viewerIndex !== null ? viewerList[viewerIndex] : null;

  useEffect(() => {
    if (viewerIndex === null || !activeViewerStatus) return;
    if (!activeViewerStatus.viewed && activeViewerStatus.contactId !== 'me') {
      onMarkViewed(activeViewerStatus.id);
    }
    setProgress(0);
    const interval = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          if (viewerIndex < viewerList.length - 1) {
            setViewerIndex(viewerIndex + 1);
            return 0;
          }
          setViewerIndex(null);
          return 0;
        }
        return p + 2.5;
      });
    }, 125);
    return () => window.clearInterval(interval);
  }, [viewerIndex, activeViewerStatus, viewerList.length, onMarkViewed]);

  const openViewer = (list: StatusUpdate[], startIdx: number) => {
    if (list.length === 0) return;
    setViewerList(list);
    setViewerIndex(startIdx);
    setReplyText('');
  };

  const handlePublish = () => {
    if (composeType === 'text') {
      if (!composeText.trim()) return;
      onAddStatus({
        type: 'text',
        text: composeText.trim(),
        bgColor: composeBg,
      });
    } else {
      onAddStatus({
        type: 'image',
        imageUrl: ASSET_IMAGES.statusMountain,
        caption: composeText.trim() || 'View from this morning',
      });
    }
    setComposeText('');
    setComposeOpen(false);
  };

  return (
    <div className="relative h-full flex flex-col bg-white dark:bg-[#111B21]">
      <header className="h-14 shrink-0 px-4 bg-[#008069] dark:bg-[#1F2C34] text-white flex items-center justify-between">
        <h1 className="text-[20px] font-semibold tracking-tight">Status</h1>
        <button
          onClick={() => {
            setComposeType('text');
            setComposeOpen(true);
          }}
          aria-label="Add status"
          className="min-h-[40px] px-3 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          <span>New update</span>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto wa-scroll pb-28 lg:pb-6">
        {/* My status */}
        <div className="px-4 py-3 border-b border-[#E9EDEF] dark:border-[#222E35]">
          <button
            onClick={() =>
              myStatuses.length > 0
                ? openViewer(myStatuses, 0)
                : (setComposeType('image'), setComposeOpen(true))
            }
            className="w-full flex items-center gap-3.5 text-left"
          >
            <div className="relative shrink-0">
              <Avatar
                src={profile.avatarUrl}
                name={profile.name}
                color={profile.avatarColor}
                size="md"
                ring={myStatuses.length > 0 ? 'unviewed' : 'none'}
              />
              <span className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] flex items-center justify-center border-2 border-white dark:border-[#111B21]">
                <Plus className="h-3 w-3 stroke-[3]" />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[15.5px] font-semibold text-[#111B21] dark:text-[#E9EDEF]">
                My status
              </div>
              <div className="text-[13px] text-[#667781] dark:text-[#8696A0]">
                {myStatuses.length > 0
                  ? `${myStatuses.length} update${myStatuses.length > 1 ? 's' : ''} · ${formatRelativeDate(myStatuses[0].timestamp)}`
                  : 'Tap to add status update'}
              </div>
            </div>
          </button>
        </div>

        {/* Recent updates */}
        {recentStatuses.length > 0 && (
          <section className="py-2">
            <h2 className="px-4 py-2 text-xs font-semibold text-[#667781] dark:text-[#8696A0]">
              Recent updates
            </h2>
            {recentStatuses.map((st, idx) => {
              const contact = contactById.get(st.contactId);
              const name = getContactFullName(contact);
              return (
                <button
                  key={st.id}
                  onClick={() => openViewer(recentStatuses, idx)}
                  className="w-full min-h-[68px] px-4 py-2 flex items-center gap-3.5 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] transition-colors text-left"
                >
                  <Avatar
                    src={st.type === 'image' ? st.imageUrl : contact?.avatarUrl}
                    name={name}
                    color={st.bgColor || contact?.avatarColor}
                    size="md"
                    ring="unviewed"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[15.5px] font-semibold text-[#111B21] dark:text-[#E9EDEF] truncate">
                      {name}
                    </div>
                    <div className="text-[13px] text-[#667781] dark:text-[#8696A0] tabular-nums">
                      {formatRelativeDate(st.timestamp)}
                    </div>
                  </div>
                </button>
              );
            })}
          </section>
        )}

        {/* Viewed updates */}
        {viewedStatuses.length > 0 && (
          <section className="py-2">
            <h2 className="px-4 py-2 text-xs font-semibold text-[#667781] dark:text-[#8696A0]">
              Viewed updates
            </h2>
            {viewedStatuses.map((st, idx) => {
              const contact = contactById.get(st.contactId);
              const name = getContactFullName(contact);
              return (
                <button
                  key={st.id}
                  onClick={() => openViewer(viewedStatuses, idx)}
                  className="w-full min-h-[68px] px-4 py-2 flex items-center gap-3.5 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] transition-colors text-left"
                >
                  <Avatar
                    src={contact?.avatarUrl}
                    name={name}
                    color={st.bgColor || contact?.avatarColor}
                    size="md"
                    ring="viewed"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[15.5px] font-medium text-[#111B21] dark:text-[#E9EDEF] truncate">
                      {name}
                    </div>
                    <div className="text-[13px] text-[#667781] dark:text-[#8696A0] tabular-nums">
                      {formatRelativeDate(st.timestamp)}
                    </div>
                  </div>
                </button>
              );
            })}
          </section>
        )}

        <div className="px-4 py-6 flex items-center justify-center gap-1.5 text-[11.5px] text-[#667781] dark:text-[#8696A0]">
          <Lock className="h-3.5 w-3.5" />
          <span>Your status updates are end-to-end encrypted</span>
        </div>
      </div>

      {/* Stacked Android FABs */}
      <div className="absolute bottom-20 lg:bottom-5 right-4 flex flex-col items-center gap-3 z-10">
        <button
          onClick={() => {
            setComposeType('text');
            setComposeOpen(true);
          }}
          aria-label="Write text status"
          className="h-11 w-11 rounded-2xl bg-[#E9EDEF] dark:bg-[#2A3942] text-[#54656F] dark:text-[#E9EDEF] shadow-md flex items-center justify-center hover:brightness-95 active:scale-95 transition-transform"
        >
          <Pencil className="h-5 w-5" />
        </button>
        <button
          onClick={() => {
            setComposeType('image');
            setComposeOpen(true);
          }}
          aria-label="Add photo status"
          className="h-14 w-14 rounded-2xl bg-[#008069] hover:bg-[#006B58] dark:bg-[#00A884] text-white dark:text-[#111B21] shadow-lg shadow-[#008069]/30 flex items-center justify-center active:scale-95 transition-transform"
        >
          <Camera className="h-6 w-6" />
        </button>
      </div>

      {/* Compose status modal */}
      <SettingsModal
        open={composeOpen}
        title={composeType === 'text' ? 'New text status' : 'New photo status'}
        onClose={() => setComposeOpen(false)}
        variant="sheet"
        footer={
          <>
            <button
              onClick={() => setComposeOpen(false)}
              className="min-h-[40px] px-4 rounded-full text-sm font-medium text-[#54656F] dark:text-[#8696A0]"
            >
              Cancel
            </button>
            <button
              onClick={handlePublish}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
            >
              Publish
            </button>
          </>
        }
      >
        <div className="space-y-4 py-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setComposeType('text')}
              className={`min-h-[34px] px-4 rounded-full text-xs font-medium ${
                composeType === 'text'
                  ? 'bg-[#D8FDD2] dark:bg-[#0A332C] text-[#006B58] dark:text-[#00A884]'
                  : 'bg-[#F0F2F5] dark:bg-[#111B21] text-[#667781]'
              }`}
            >
              Text update
            </button>
            <button
              onClick={() => setComposeType('image')}
              className={`min-h-[34px] px-4 rounded-full text-xs font-medium ${
                composeType === 'image'
                  ? 'bg-[#D8FDD2] dark:bg-[#0A332C] text-[#006B58] dark:text-[#00A884]'
                  : 'bg-[#F0F2F5] dark:bg-[#111B21] text-[#667781]'
              }`}
            >
              Photo update
            </button>
          </div>

          {composeType === 'text' ? (
            <>
              <div
                className="h-40 rounded-2xl p-5 flex items-center justify-center text-white text-center"
                style={{ backgroundColor: composeBg }}
              >
                <textarea
                  value={composeText}
                  onChange={(e) => setComposeText(e.target.value)}
                  placeholder="Type a status..."
                  rows={3}
                  className="w-full bg-transparent text-center text-lg font-medium placeholder:text-white/60 focus:outline-none resize-none"
                />
              </div>
              <div className="flex items-center gap-2.5 justify-center">
                {STATUS_BG_COLORS.map((hex) => (
                  <button
                    key={hex}
                    onClick={() => setComposeBg(hex)}
                    aria-label={`Color ${hex}`}
                    className={`h-8 w-8 rounded-full transition-transform ${
                      composeBg === hex ? 'ring-2 ring-offset-2 ring-[#00A884] scale-110' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <img
                src={ASSET_IMAGES.statusMountain}
                alt="Status preview"
                referrerPolicy="no-referrer"
                className="w-full h-48 rounded-2xl object-cover"
              />
              <input
                type="text"
                value={composeText}
                onChange={(e) => setComposeText(e.target.value)}
                placeholder="Add a caption..."
                className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A884]"
              />
            </div>
          )}
        </div>
      </SettingsModal>

      {/* Full-screen Status Story Viewer */}
      {activeViewerStatus && viewerIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black text-white flex flex-col wa-animate-fade"
          style={{
            backgroundColor:
              activeViewerStatus.type === 'text' ? activeViewerStatus.bgColor || '#005C4B' : '#000',
          }}
        >
          {/* Progress bars */}
          <div className="px-3 pt-4 flex items-center gap-1.5 z-20">
            {viewerList.map((st, idx) => (
              <div key={st.id} className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-100"
                  style={{
                    width:
                      idx < viewerIndex ? '100%' : idx === viewerIndex ? `${progress}%` : '0%',
                  }}
                />
              </div>
            ))}
          </div>

          {/* Viewer Header */}
          <div className="px-3 py-3 flex items-center justify-between z-20">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => setViewerIndex(null)}
                aria-label="Close status viewer"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
              <Avatar
                src={
                  activeViewerStatus.contactId === 'me'
                    ? profile.avatarUrl
                    : contactById.get(activeViewerStatus.contactId)?.avatarUrl
                }
                name={
                  activeViewerStatus.contactId === 'me'
                    ? 'My status'
                    : getContactFullName(contactById.get(activeViewerStatus.contactId))
                }
                size="sm"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">
                  {activeViewerStatus.contactId === 'me'
                    ? 'My status'
                    : getContactFullName(contactById.get(activeViewerStatus.contactId))}
                </div>
                <div className="text-[11.5px] text-white/80 tabular-nums">
                  {formatRelativeDate(activeViewerStatus.timestamp)}
                </div>
              </div>
            </div>
            {activeViewerStatus.contactId !== 'me' && (
              <button
                onClick={() => {
                  onToggleMuteContact(activeViewerStatus.contactId);
                  setViewerIndex(null);
                }}
                aria-label="Mute status updates"
                className="min-h-[40px] px-3 rounded-full bg-white/15 hover:bg-white/25 text-xs flex items-center gap-1.5"
              >
                <BellOff className="h-4 w-4" />
                <span>Mute</span>
              </button>
            )}
          </div>

          {/* Content area with prev/next tap controls */}
          <div className="flex-1 relative flex items-center justify-center px-6 overflow-hidden">
            {activeViewerStatus.type === 'image' && activeViewerStatus.imageUrl ? (
              <>
                <img
                  src={activeViewerStatus.imageUrl}
                  alt={activeViewerStatus.caption || 'Status photo'}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain rounded-2xl"
                />
                {activeViewerStatus.caption && (
                  <div className="absolute bottom-4 left-4 right-4 text-center px-4 py-2.5 rounded-xl bg-black/55 backdrop-blur-sm text-sm">
                    {activeViewerStatus.caption}
                  </div>
                )}
              </>
            ) : (
              <p className="text-2xl sm:text-3xl font-semibold text-center leading-snug max-w-lg text-balance">
                {activeViewerStatus.text}
              </p>
            )}

            <button
              onClick={() => setViewerIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
              aria-label="Previous status"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-black/25 hover:bg-black/45 flex items-center justify-center"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() =>
                setViewerIndex((i) =>
                  i !== null && i < viewerList.length - 1 ? i + 1 : null
                )
              }
              aria-label="Next status"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-black/25 hover:bg-black/45 flex items-center justify-center"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Reply bar */}
          {activeViewerStatus.contactId !== 'me' && (
            <div className="px-4 py-4 flex items-center gap-2 max-w-md w-full mx-auto">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Reply to status..."
                className="flex-1 h-11 px-4 rounded-full bg-white/15 text-sm text-white placeholder:text-white/70 focus:outline-none focus:ring-2 focus:ring-white/40"
              />
              <button
                onClick={() => {
                  if (!replyText.trim()) return;
                  onReplyToStatus(activeViewerStatus.contactId, replyText.trim());
                  setReplyText('');
                  setViewerIndex(null);
                }}
                aria-label="Send reply"
                className="h-11 w-11 rounded-full bg-[#00A884] text-[#111B21] flex items-center justify-center shrink-0"
              >
                <Send className="h-4 w-4 ml-0.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
