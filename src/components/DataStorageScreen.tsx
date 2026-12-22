import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  Database,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  AppSettings,
  AutoDownloadRules,
  ChatThread,
  Contact,
  MediaQuality,
} from '../types/whatsapp';
import { getContactFullName } from '../data/seedData';
import { Avatar } from './Avatar';
import { SettingsModal } from './SettingsModal';

interface DataStorageScreenProps {
  settings: AppSettings;
  chats: ChatThread[];
  contacts: Contact[];
  onBack: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearChatStorage: (chatId: string) => void;
  onResetNetworkStats: () => void;
}

const QUALITY_OPTIONS: MediaQuality[] = [
  'Auto (recommended)',
  'Best quality',
  'Data saver',
];

function formatRulesSummary(rules: AutoDownloadRules): string {
  const active: string[] = [];
  if (rules.photos) active.push('Photos');
  if (rules.audio) active.push('Audio');
  if (rules.videos) active.push('Videos');
  if (rules.documents) active.push('Documents');
  return active.length > 0 ? active.join(', ') : 'No media';
}

export function DataStorageScreen({
  settings,
  chats,
  contacts,
  onBack,
  onUpdateSettings,
  onClearChatStorage,
  onResetNetworkStats,
}: DataStorageScreenProps) {
  const [modal, setModal] = useState<'none' | 'mobile' | 'wifi' | 'roaming' | 'quality'>('none');
  const [draftRules, setDraftRules] = useState<AutoDownloadRules>(settings.autoDownloadMobile);

  const contactById = useMemo(() => {
    const map = new Map<string, Contact>();
    contacts.forEach((c) => map.set(c.id, c));
    return map;
  }, [contacts]);

  const sortedChats = useMemo(
    () => [...chats].sort((a, b) => b.storageMB - a.storageMB),
    [chats]
  );

  const totalUsedMB = useMemo(
    () => chats.reduce((acc, c) => acc + c.storageMB, 0),
    [chats]
  );
  const totalQuotaMB = 4096;
  const usedPct = Math.min(100, (totalUsedMB / totalQuotaMB) * 100);

  const networkTotal = Math.max(0.1, settings.networkSentMB + settings.networkReceivedMB);
  const sentPct = (settings.networkSentMB / networkTotal) * 100;

  const openRulesModal = (kind: 'mobile' | 'wifi' | 'roaming') => {
    setDraftRules(
      kind === 'mobile'
        ? { ...settings.autoDownloadMobile }
        : kind === 'wifi'
          ? { ...settings.autoDownloadWifi }
          : { ...settings.autoDownloadRoaming }
    );
    setModal(kind);
  };

  const saveRules = () => {
    if (modal === 'mobile') onUpdateSettings({ autoDownloadMobile: draftRules });
    if (modal === 'wifi') onUpdateSettings({ autoDownloadWifi: draftRules });
    if (modal === 'roaming') onUpdateSettings({ autoDownloadRoaming: draftRules });
    setModal('none');
  };

  const renderSwitch = (checked: boolean) => (
    <span
      className={`h-6 w-11 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
        checked ? 'bg-[#00A884] justify-end' : 'bg-[#D1D7DB] dark:bg-[#3B4A54] justify-start'
      }`}
    >
      <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
    </span>
  );

  return (
    <div className="h-full flex flex-col bg-[#F0F2F5] dark:bg-[#0B141A]">
      <header className="h-14 shrink-0 px-2 bg-[#008069] dark:bg-[#1F2C34] text-white flex items-center gap-1">
        <button
          onClick={onBack}
          aria-label="Back to settings"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-[17px] font-semibold">Storage and data</h1>
      </header>

      <div className="flex-1 overflow-y-auto wa-scroll pb-10 space-y-2.5">
        {/* Storage summary card */}
        <section className="bg-white dark:bg-[#111B21] px-5 py-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Database className="h-5 w-5 text-[#008069] dark:text-[#00A884]" />
              <h2 className="text-[15px] font-semibold text-[#111B21] dark:text-[#E9EDEF]">
                Manage storage
              </h2>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#667781] dark:text-[#8696A0]">
              {totalUsedMB.toFixed(1)} MB of 4.0 GB
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-[#E9EDEF] dark:bg-[#2A3942] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#00A884] transition-all"
              style={{ width: `${Math.max(4, usedPct)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-[#667781] dark:text-[#8696A0]">
            <span>WhatsApp media</span>
            <span>{(totalQuotaMB - totalUsedMB).toFixed(0)} MB free</span>
          </div>
        </section>

        {/* Network usage */}
        <section className="bg-white dark:bg-[#111B21] px-5 py-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#111B21] dark:text-[#E9EDEF]">
              Network usage
            </h2>
            <button
              onClick={onResetNetworkStats}
              className="min-h-[32px] px-2.5 rounded-full text-xs font-medium text-[#008069] dark:text-[#00A884] flex items-center gap-1 hover:bg-[#008069]/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#F0F2F5] dark:bg-[#202C33] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[#667781] dark:text-[#8696A0]">
                <ArrowUpRight className="h-3.5 w-3.5 text-[#008069] dark:text-[#00A884]" />
                <span>Sent</span>
              </div>
              <div className="mt-1 text-xl font-semibold font-mono tabular-nums text-[#111B21] dark:text-[#E9EDEF]">
                {settings.networkSentMB.toFixed(1)} MB
              </div>
            </div>
            <div className="rounded-2xl bg-[#F0F2F5] dark:bg-[#202C33] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[#667781] dark:text-[#8696A0]">
                <ArrowDownLeft className="h-3.5 w-3.5 text-[#53BDEB]" />
                <span>Received</span>
              </div>
              <div className="mt-1 text-xl font-semibold font-mono tabular-nums text-[#111B21] dark:text-[#E9EDEF]">
                {settings.networkReceivedMB.toFixed(1)} MB
              </div>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-[#53BDEB]/30 overflow-hidden flex">
            <div className="h-full bg-[#00A884]" style={{ width: `${sentPct}%` }} />
            <div className="h-full bg-[#53BDEB]" style={{ width: `${100 - sentPct}%` }} />
          </div>

          <button
            onClick={() =>
              onUpdateSettings({ useLessDataForCalls: !settings.useLessDataForCalls })
            }
            className="w-full pt-2 flex items-center justify-between gap-4 text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Use less data for calls
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                Reduce cellular bandwidth during voice and video calls
              </div>
            </div>
            {renderSwitch(settings.useLessDataForCalls)}
          </button>
        </section>

        {/* Media auto-download */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <div className="px-5 pt-4 pb-1 text-xs font-semibold text-[#008069] dark:text-[#00A884]">
            Media auto-download
          </div>

          <button
            onClick={() => openRulesModal('mobile')}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                When using mobile data
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {formatRulesSummary(settings.autoDownloadMobile)}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => openRulesModal('wifi')}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                When connected on Wi-Fi
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {formatRulesSummary(settings.autoDownloadWifi)}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => openRulesModal('roaming')}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">When roaming</div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {formatRulesSummary(settings.autoDownloadRoaming)}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => setModal('quality')}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Photo upload quality
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {settings.mediaQuality}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>
        </section>

        {/* Per-chat storage list */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <div className="px-5 pt-4 pb-2 text-xs font-semibold text-[#008069] dark:text-[#00A884]">
            Storage by chat
          </div>
          {sortedChats.map((chat) => {
            const contact = contactById.get(chat.contactId);
            const name = chat.isGroup
              ? chat.groupName || 'Group Chat'
              : getContactFullName(contact);
            return (
              <div
                key={chat.id}
                className="min-h-[64px] px-5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={chat.isGroup ? undefined : contact?.avatarUrl}
                    name={name}
                    color={chat.isGroup ? chat.groupAvatarColor : contact?.avatarColor}
                    isGroup={chat.isGroup}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#111B21] dark:text-[#E9EDEF] truncate">
                      {name}
                    </div>
                    <div className="text-xs font-mono tabular-nums text-[#667781] dark:text-[#8696A0]">
                      {chat.storageMB.toFixed(1)} MB
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onClearChatStorage(chat.id)}
                  disabled={chat.storageMB <= 0.5}
                  aria-label={`Clear media for ${name}`}
                  className="min-h-[36px] px-3 rounded-full bg-[#F0F2F5] dark:bg-[#202C33] text-xs font-medium text-[#54656F] dark:text-[#E9EDEF] hover:bg-[#FEE2E2] hover:text-[#DC2626] disabled:opacity-40 flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            );
          })}
        </section>
      </div>

      {/* Auto-download checkbox modal */}
      <SettingsModal
        open={modal === 'mobile' || modal === 'wifi' || modal === 'roaming'}
        title={
          modal === 'mobile'
            ? 'When using mobile data'
            : modal === 'wifi'
              ? 'When connected on Wi-Fi'
              : 'When roaming'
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
              onClick={saveRules}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
            >
              OK
            </button>
          </>
        }
      >
        <div className="space-y-1 py-1">
          {(['photos', 'audio', 'videos', 'documents'] as const).map((key) => (
            <button
              key={key}
              onClick={() => setDraftRules((prev) => ({ ...prev, [key]: !prev[key] }))}
              className="w-full min-h-[46px] px-2 flex items-center gap-3 rounded-xl hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
            >
              <span
                className={`h-5 w-5 rounded-md border-2 flex items-center justify-center transition-colors ${
                  draftRules[key]
                    ? 'bg-[#008069] border-[#008069] dark:bg-[#00A884] dark:border-[#00A884] text-white dark:text-[#111B21]'
                    : 'border-[#8696A0]'
                }`}
              >
                {draftRules[key] && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </span>
              <span className="text-sm capitalize">{key}</span>
            </button>
          ))}
        </div>
      </SettingsModal>

      {/* Media quality modal */}
      <SettingsModal
        open={modal === 'quality'}
        title="Photo upload quality"
        subtitle="Best quality photos are larger and can take longer to send."
        onClose={() => setModal('none')}
      >
        <div className="space-y-1 py-1">
          {QUALITY_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => {
                onUpdateSettings({ mediaQuality: opt });
                setModal('none');
              }}
              className="w-full min-h-[44px] px-2 flex items-center gap-3 rounded-xl hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
            >
              <span
                className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                  settings.mediaQuality === opt
                    ? 'border-[#008069] dark:border-[#00A884]'
                    : 'border-[#8696A0]'
                }`}
              >
                {settings.mediaQuality === opt && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[#008069] dark:bg-[#00A884]" />
                )}
              </span>
              <span className="text-sm">{opt}</span>
            </button>
          ))}
        </div>
      </SettingsModal>
    </div>
  );
}
