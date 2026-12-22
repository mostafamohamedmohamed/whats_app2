import { useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ChevronRight,
  CloudUpload,
  Eraser,
  Image as ImageIcon,
  Palette,
  SunMoon,
  Trash2,
  Type,
} from 'lucide-react';
import { AppSettings, FontSizeOption, ThemeMode } from '../types/whatsapp';
import { WALLPAPER_OPTIONS } from '../data/seedData';
import { SettingsModal } from './SettingsModal';

interface ChatsSettingsScreenProps {
  settings: AppSettings;
  onBack: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRunBackup: () => void;
  onArchiveAll: () => void;
  onClearAllMessages: () => void;
  onDeleteAllChats: () => void;
  onToast: (msg: string) => void;
}

const THEME_OPTIONS: Array<{ value: ThemeMode; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System default' },
];

const FONT_OPTIONS: FontSizeOption[] = ['Small', 'Medium', 'Large'];

const BACKUP_FREQS: Array<AppSettings['backupFrequency']> = [
  'Never',
  'Only when I tap Back up',
  'Daily',
  'Weekly',
  'Monthly',
];

export function ChatsSettingsScreen({
  settings,
  onBack,
  onUpdateSettings,
  onRunBackup,
  onArchiveAll,
  onClearAllMessages,
  onDeleteAllChats,
  onToast,
}: ChatsSettingsScreenProps) {
  const [modal, setModal] = useState<
    'none' | 'theme' | 'wallpaper' | 'font' | 'backupFreq' | 'clearAll' | 'deleteAll'
  >('none');

  const renderSwitch = (checked: boolean) => (
    <span
      className={`h-6 w-11 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
        checked ? 'bg-[#00A884] justify-end' : 'bg-[#D1D7DB] dark:bg-[#3B4A54] justify-start'
      }`}
    >
      <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
    </span>
  );

  const activeWallpaperLabel =
    WALLPAPER_OPTIONS.find((w) => w.id === settings.wallpaper)?.label || 'Doodle Classic';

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
        <h1 className="text-[17px] font-semibold">Chats</h1>
      </header>

      <div className="flex-1 overflow-y-auto wa-scroll pb-10 space-y-2.5">
        {/* Display */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <div className="px-5 pt-4 pb-1 text-xs font-semibold text-[#008069] dark:text-[#00A884]">
            Display
          </div>

          <button
            onClick={() => setModal('theme')}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              <SunMoon className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
              <div>
                <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Theme</div>
                <div className="text-xs text-[#667781] dark:text-[#8696A0] capitalize">
                  {settings.theme === 'system' ? 'System default' : settings.theme}
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => setModal('wallpaper')}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              <Palette className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
              <div>
                <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Wallpaper</div>
                <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                  {activeWallpaperLabel}
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>
        </section>

        {/* Chat settings */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <div className="px-5 pt-4 pb-1 text-xs font-semibold text-[#008069] dark:text-[#00A884]">
            Chat settings
          </div>

          <button
            onClick={() => onUpdateSettings({ enterIsSend: !settings.enterIsSend })}
            className="w-full min-h-[62px] px-5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Enter is send</div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                Enter key will send your message
              </div>
            </div>
            {renderSwitch(settings.enterIsSend)}
          </button>

          <button
            onClick={() => onUpdateSettings({ mediaVisibility: !settings.mediaVisibility })}
            className="w-full min-h-[62px] px-5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              <ImageIcon className="h-5 w-5 text-[#667781] dark:text-[#8696A0] shrink-0" />
              <div>
                <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                  Media visibility
                </div>
                <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                  Show newly downloaded media in your device&apos;s gallery
                </div>
              </div>
            </div>
            {renderSwitch(settings.mediaVisibility)}
          </button>

          <button
            onClick={() => setModal('font')}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              <Type className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
              <div>
                <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Font size</div>
                <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                  {settings.fontSize}
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => onUpdateSettings({ keepArchived: !settings.keepArchived })}
            className="w-full min-h-[62px] px-5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Keep chats archived
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                Archived chats remain archived when you receive a new message
              </div>
            </div>
            {renderSwitch(settings.keepArchived)}
          </button>
        </section>

        {/* Chat backup */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm px-5 py-4 space-y-3">
          <div className="flex items-center gap-3">
            <CloudUpload className="h-5 w-5 text-[#008069] dark:text-[#00A884]" />
            <div>
              <div className="text-[15px] font-medium text-[#111B21] dark:text-[#E9EDEF]">
                Chat backup
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0] tabular-nums">
                Last backup: {settings.lastBackupTime}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              onClick={onRunBackup}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] hover:bg-[#006B58] dark:bg-[#00A884] text-white dark:text-[#111B21] text-xs font-semibold"
            >
              Back up now
            </button>
            <button
              onClick={() => setModal('backupFreq')}
              className="min-h-[40px] px-4 rounded-full bg-[#F0F2F5] dark:bg-[#202C33] text-xs font-medium text-[#111B21] dark:text-[#E9EDEF]"
            >
              Frequency: {settings.backupFrequency}
            </button>
          </div>
        </section>

        {/* Chat history */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <div className="px-5 pt-4 pb-1 text-xs font-semibold text-[#008069] dark:text-[#00A884]">
            Chat history
          </div>

          <button
            onClick={onArchiveAll}
            className="w-full min-h-[54px] px-5 flex items-center gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <Archive className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
            <span className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
              Archive all chats
            </span>
          </button>

          <button
            onClick={() => setModal('clearAll')}
            className="w-full min-h-[54px] px-5 flex items-center gap-4 text-[#EA0038] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1519] text-left"
          >
            <Eraser className="h-5 w-5" />
            <span className="text-[15px] font-medium">Clear all messages</span>
          </button>

          <button
            onClick={() => setModal('deleteAll')}
            className="w-full min-h-[54px] px-5 flex items-center gap-4 text-[#EA0038] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1519] text-left"
          >
            <Trash2 className="h-5 w-5" />
            <span className="text-[15px] font-medium">Delete all chats</span>
          </button>
        </section>
      </div>

      {/* Theme Modal */}
      <SettingsModal open={modal === 'theme'} title="Choose theme" onClose={() => setModal('none')}>
        <div className="space-y-1 py-1">
          {THEME_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onUpdateSettings({ theme: opt.value });
                onToast(`Theme set to ${opt.label}`);
                setModal('none');
              }}
              className="w-full min-h-[44px] px-2 flex items-center gap-3 rounded-xl hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
            >
              <span
                className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                  settings.theme === opt.value
                    ? 'border-[#008069] dark:border-[#00A884]'
                    : 'border-[#8696A0]'
                }`}
              >
                {settings.theme === opt.value && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[#008069] dark:bg-[#00A884]" />
                )}
              </span>
              <span className="text-sm">{opt.label}</span>
            </button>
          ))}
        </div>
      </SettingsModal>

      {/* Wallpaper Modal with live previews */}
      <SettingsModal
        open={modal === 'wallpaper'}
        title="Chat wallpaper"
        subtitle="Preview and pick a conversation background."
        onClose={() => setModal('none')}
        variant="sheet"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-2">
          {WALLPAPER_OPTIONS.map((wp) => {
            const active = settings.wallpaper === wp.id;
            return (
              <button
                key={wp.id}
                onClick={() => {
                  onUpdateSettings({ wallpaper: wp.id });
                  onToast(`Wallpaper: ${wp.label}`);
                  setModal('none');
                }}
                className={`rounded-2xl overflow-hidden border-2 text-left transition-all ${
                  active ? 'border-[#00A884] shadow-md' : 'border-[#E9EDEF] dark:border-[#2F3B43]'
                }`}
              >
                <div className={`h-24 p-2.5 flex flex-col justify-between ${wp.className}`}>
                  <div className="w-3/4 h-4 rounded-lg bg-white dark:bg-[#202C33] shadow-sm" />
                  <div className="w-3/5 h-4 rounded-lg bg-[#D9FDD3] dark:bg-[#005C4B] self-end shadow-sm" />
                </div>
                <div className="px-2.5 py-2 bg-white dark:bg-[#111B21] text-xs font-medium truncate">
                  {wp.label}
                </div>
              </button>
            );
          })}
        </div>
      </SettingsModal>

      {/* Font Size Modal */}
      <SettingsModal open={modal === 'font'} title="Font size" onClose={() => setModal('none')}>
        <div className="space-y-1 py-1">
          {FONT_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => {
                onUpdateSettings({ fontSize: opt });
                onToast(`Font size: ${opt}`);
                setModal('none');
              }}
              className="w-full min-h-[44px] px-2 flex items-center gap-3 rounded-xl hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
            >
              <span
                className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                  settings.fontSize === opt
                    ? 'border-[#008069] dark:border-[#00A884]'
                    : 'border-[#8696A0]'
                }`}
              >
                {settings.fontSize === opt && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[#008069] dark:bg-[#00A884]" />
                )}
              </span>
              <span className="text-sm">{opt}</span>
            </button>
          ))}
        </div>
      </SettingsModal>

      {/* Backup frequency modal */}
      <SettingsModal
        open={modal === 'backupFreq'}
        title="Automatic backup frequency"
        onClose={() => setModal('none')}
      >
        <div className="space-y-1 py-1">
          {BACKUP_FREQS.map((freq) => (
            <button
              key={freq}
              onClick={() => {
                onUpdateSettings({ backupFrequency: freq });
                setModal('none');
              }}
              className="w-full min-h-[44px] px-2 flex items-center gap-3 rounded-xl hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
            >
              <span
                className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                  settings.backupFrequency === freq
                    ? 'border-[#008069] dark:border-[#00A884]'
                    : 'border-[#8696A0]'
                }`}
              >
                {settings.backupFrequency === freq && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[#008069] dark:bg-[#00A884]" />
                )}
              </span>
              <span className="text-sm">{freq}</span>
            </button>
          ))}
        </div>
      </SettingsModal>

      {/* Clear all messages */}
      <SettingsModal
        open={modal === 'clearAll'}
        title="Clear all messages?"
        subtitle="Messages across all conversations will be removed while keeping your chat list intact."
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
                onClearAllMessages();
                setModal('none');
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#EA0038] text-white text-sm font-semibold"
            >
              Clear messages
            </button>
          </>
        }
      >
        <div />
      </SettingsModal>

      {/* Delete all chats */}
      <SettingsModal
        open={modal === 'deleteAll'}
        title="Delete all chats?"
        subtitle="This will remove all conversation threads and message history."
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
                onDeleteAllChats();
                setModal('none');
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#EA0038] text-white text-sm font-semibold"
            >
              Delete all
            </button>
          </>
        }
      >
        <div />
      </SettingsModal>
    </div>
  );
}
