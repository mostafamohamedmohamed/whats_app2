import { useState } from 'react';
import { ArrowLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { AppSettings } from '../types/whatsapp';
import { SettingsModal } from './SettingsModal';

interface NotificationsScreenProps {
  settings: AppSettings;
  onBack: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetNotifications: () => void;
}

type ModalConfig = {
  title: string;
  options: string[];
  value: string;
  onSelect: (val: string) => void;
} | null;

const TONES = ['Default (Signal)', 'Chime', 'Aurora', 'Bell', 'Soft Drop', 'Silent'];
const RINGTONES = ['Default (Horizon)', 'Calm Echo', 'Marimba', 'Ringtone Classic', 'Pulse'];
const VIBRATES = ['Off', 'Default', 'Short', 'Long'];
const LIGHTS = ['None', 'White', 'Green', 'Blue', 'Amber'];

export function NotificationsScreen({
  settings,
  onBack,
  onUpdateSettings,
  onResetNotifications,
}: NotificationsScreenProps) {
  const [modalConfig, setModalConfig] = useState<ModalConfig>(null);
  const [confirmReset, setConfirmReset] = useState(false);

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
      <header className="h-14 shrink-0 px-2 bg-[#008069] dark:bg-[#1F2C34] text-white flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={onBack}
            aria-label="Back to settings"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[17px] font-semibold">Notifications</h1>
        </div>
        <button
          onClick={() => setConfirmReset(true)}
          aria-label="Reset notification settings"
          className="min-h-[40px] px-3 rounded-full text-xs font-medium flex items-center gap-1.5 hover:bg-white/10"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto wa-scroll pb-10 space-y-2.5">
        {/* General */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm">
          <button
            onClick={() =>
              onUpdateSettings({ conversationTones: !settings.conversationTones })
            }
            className="w-full min-h-[64px] px-5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Conversation tones
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                Play sounds for incoming and outgoing messages
              </div>
            </div>
            {renderSwitch(settings.conversationTones)}
          </button>
        </section>

        {/* Messages */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <div className="px-5 pt-4 pb-1 text-xs font-semibold text-[#008069] dark:text-[#00A884]">
            Messages
          </div>

          <button
            onClick={() =>
              setModalConfig({
                title: 'Notification tone',
                options: TONES,
                value: settings.msgTone,
                onSelect: (val) => onUpdateSettings({ msgTone: val }),
              })
            }
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Notification tone
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">{settings.msgTone}</div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() =>
              setModalConfig({
                title: 'Vibrate',
                options: VIBRATES,
                value: settings.msgVibrate,
                onSelect: (val) => onUpdateSettings({ msgVibrate: val }),
              })
            }
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Vibrate</div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {settings.msgVibrate}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() =>
              setModalConfig({
                title: 'Notification light',
                options: LIGHTS,
                value: settings.msgLight,
                onSelect: (val) => onUpdateSettings({ msgLight: val }),
              })
            }
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Light</div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">{settings.msgLight}</div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => onUpdateSettings({ msgHighPriority: !settings.msgHighPriority })}
            className="w-full min-h-[64px] px-5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Use high priority notifications
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                Show previews at the top of the screen
              </div>
            </div>
            {renderSwitch(settings.msgHighPriority)}
          </button>

          <button
            onClick={() => onUpdateSettings({ msgReactions: !settings.msgReactions })}
            className="w-full min-h-[64px] px-5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Reaction notifications
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                Show notifications for reactions to messages you send
              </div>
            </div>
            {renderSwitch(settings.msgReactions)}
          </button>
        </section>

        {/* Groups */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <div className="px-5 pt-4 pb-1 text-xs font-semibold text-[#008069] dark:text-[#00A884]">
            Groups
          </div>

          <button
            onClick={() =>
              setModalConfig({
                title: 'Group notification tone',
                options: TONES,
                value: settings.grpTone,
                onSelect: (val) => onUpdateSettings({ grpTone: val }),
              })
            }
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Notification tone
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">{settings.grpTone}</div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() =>
              setModalConfig({
                title: 'Group vibrate',
                options: VIBRATES,
                value: settings.grpVibrate,
                onSelect: (val) => onUpdateSettings({ grpVibrate: val }),
              })
            }
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Vibrate</div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {settings.grpVibrate}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => onUpdateSettings({ grpHighPriority: !settings.grpHighPriority })}
            className="w-full min-h-[62px] px-5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
              Use high priority notifications
            </div>
            {renderSwitch(settings.grpHighPriority)}
          </button>
        </section>

        {/* Calls */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <div className="px-5 pt-4 pb-1 text-xs font-semibold text-[#008069] dark:text-[#00A884]">
            Calls
          </div>

          <button
            onClick={() =>
              setModalConfig({
                title: 'Call ringtone',
                options: RINGTONES,
                value: settings.callRingtone,
                onSelect: (val) => onUpdateSettings({ callRingtone: val }),
              })
            }
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Ringtone</div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {settings.callRingtone}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() =>
              setModalConfig({
                title: 'Call vibrate',
                options: VIBRATES,
                value: settings.callVibrate,
                onSelect: (val) => onUpdateSettings({ callVibrate: val }),
              })
            }
            className="w-full min-h-[58px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Vibrate</div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {settings.callVibrate}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>
        </section>
      </div>

      {/* Reusable option picker modal */}
      <SettingsModal
        open={Boolean(modalConfig)}
        title={modalConfig?.title || ''}
        onClose={() => setModalConfig(null)}
      >
        <div className="space-y-1 py-1">
          {modalConfig?.options.map((opt) => (
            <button
              key={opt}
              onClick={() => {
                modalConfig.onSelect(opt);
                setModalConfig(null);
              }}
              className="w-full min-h-[44px] px-2 flex items-center gap-3 rounded-xl hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
            >
              <span
                className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                  modalConfig.value === opt
                    ? 'border-[#008069] dark:border-[#00A884]'
                    : 'border-[#8696A0]'
                }`}
              >
                {modalConfig.value === opt && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[#008069] dark:bg-[#00A884]" />
                )}
              </span>
              <span className="text-sm">{opt}</span>
            </button>
          ))}
        </div>
      </SettingsModal>

      <SettingsModal
        open={confirmReset}
        title="Reset notification settings?"
        subtitle="All custom tones, vibrations, and preview toggles will return to default values."
        onClose={() => setConfirmReset(false)}
        footer={
          <>
            <button
              onClick={() => setConfirmReset(false)}
              className="min-h-[40px] px-4 rounded-full text-sm font-medium text-[#54656F] dark:text-[#8696A0]"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onResetNotifications();
                setConfirmReset(false);
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
            >
              Reset
            </button>
          </>
        }
      >
        <div />
      </SettingsModal>
    </div>
  );
}
