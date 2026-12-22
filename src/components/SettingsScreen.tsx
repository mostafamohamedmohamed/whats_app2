import { useState } from 'react';
import {
  Bell,
  Copy,
  Database,
  HelpCircle,
  KeyRound,
  LogOut,
  MessageSquare,
  Moon,
  QrCode,
  Share2,
  Star,
  Sun,
} from 'lucide-react';
import { AppSettings, DetailRoute, UserProfile } from '../types/whatsapp';
import { Avatar } from './Avatar';
import { SettingsModal } from './SettingsModal';

interface SettingsScreenProps {
  profile: UserProfile;
  settings: AppSettings;
  starredCount: number;
  activeRoute: DetailRoute;
  onNavigate: (route: DetailRoute) => void;
  onToggleTheme: () => void;
  onLogOut: () => void;
  onToast: (msg: string) => void;
}

export function SettingsScreen({
  profile,
  settings,
  starredCount,
  activeRoute,
  onNavigate,
  onToggleTheme,
  onLogOut,
  onToast,
}: SettingsScreenProps) {
  const [modal, setModal] = useState<'none' | 'qr' | 'invite' | 'help' | 'logout'>('none');

  const items: Array<{
    type: DetailRoute['type'];
    label: string;
    subtitle: string;
    icon: typeof Star;
    route: DetailRoute;
  }> = [
    {
      type: 'starred',
      label: 'Starred messages',
      subtitle: `${starredCount} saved message${starredCount === 1 ? '' : 's'}`,
      icon: Star,
      route: { type: 'starred' },
    },
    {
      type: 'account',
      label: 'Account',
      subtitle: 'Privacy, security, change number',
      icon: KeyRound,
      route: { type: 'account' },
    },
    {
      type: 'chats_settings',
      label: 'Chats',
      subtitle: 'Theme, wallpapers, chat history',
      icon: MessageSquare,
      route: { type: 'chats_settings' },
    },
    {
      type: 'notifications',
      label: 'Notifications',
      subtitle: 'Message, group & call tones',
      icon: Bell,
      route: { type: 'notifications' },
    },
    {
      type: 'storage',
      label: 'Storage and data',
      subtitle: 'Network usage, auto-download',
      icon: Database,
      route: { type: 'storage' },
    },
  ];

  const isDark = settings.theme === 'dark';

  return (
    <div className="h-full flex flex-col bg-white dark:bg-[#111B21]">
      <header className="h-14 shrink-0 px-4 bg-[#008069] dark:bg-[#1F2C34] text-white flex items-center justify-between">
        <h1 className="text-[20px] font-semibold tracking-tight">Settings</h1>
        <button
          onClick={onToggleTheme}
          aria-label="Toggle dark mode"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto wa-scroll pb-24 lg:pb-6">
        {/* Profile Header Row */}
        <div className="px-4 py-4 flex items-center gap-3.5 border-b border-[#E9EDEF] dark:border-[#222E35]">
          <button
            onClick={() => onNavigate({ type: 'edit_profile' })}
            className="flex items-center gap-3.5 min-w-0 flex-1 text-left rounded-2xl p-1 -m-1 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] transition-colors"
          >
            <Avatar
              src={profile.avatarUrl}
              name={profile.name}
              color={profile.avatarColor}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[17px] font-semibold text-[#111B21] dark:text-[#E9EDEF] truncate">
                {profile.name}
              </div>
              <div className="text-[13px] text-[#667781] dark:text-[#8696A0] truncate">
                {profile.about}
              </div>
            </div>
          </button>

          <button
            onClick={() => setModal('qr')}
            aria-label="Show QR code"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#008069] dark:text-[#00A884] hover:bg-[#008069]/10 shrink-0"
          >
            <QrCode className="h-5 w-5" />
          </button>
        </div>

        {/* Main Settings list */}
        <nav className="py-2">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeRoute.type === item.type;
            return (
              <button
                key={item.type}
                onClick={() => onNavigate(item.route)}
                className={`w-full min-h-[68px] px-5 py-2.5 flex items-center gap-5 text-left transition-colors ${
                  active
                    ? 'bg-[#E7F8F2] dark:bg-[#0A332C]/60'
                    : 'hover:bg-[#F5F6F6] dark:hover:bg-[#202C33]'
                }`}
              >
                <Icon className="h-5 w-5 text-[#667781] dark:text-[#8696A0] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[15.5px] font-medium text-[#111B21] dark:text-[#E9EDEF]">
                    {item.label}
                  </div>
                  <div className="text-[13px] text-[#667781] dark:text-[#8696A0] truncate">
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}

          <div className="my-2 border-t border-[#E9EDEF] dark:border-[#222E35]" />

          <button
            onClick={() => setModal('help')}
            className="w-full min-h-[64px] px-5 py-2.5 flex items-center gap-5 text-left hover:bg-[#F5F6F6] dark:hover:bg-[#202C33]"
          >
            <HelpCircle className="h-5 w-5 text-[#667781] dark:text-[#8696A0] shrink-0" />
            <div>
              <div className="text-[15.5px] font-medium text-[#111B21] dark:text-[#E9EDEF]">
                Help
              </div>
              <div className="text-[13px] text-[#667781] dark:text-[#8696A0]">
                Help center, contact us, privacy policy
              </div>
            </div>
          </button>

          <button
            onClick={() => setModal('invite')}
            className="w-full min-h-[58px] px-5 py-2.5 flex items-center gap-5 text-left hover:bg-[#F5F6F6] dark:hover:bg-[#202C33]"
          >
            <Share2 className="h-5 w-5 text-[#667781] dark:text-[#8696A0] shrink-0" />
            <div className="text-[15.5px] font-medium text-[#111B21] dark:text-[#E9EDEF]">
              Tell a friend
            </div>
          </button>

          <button
            onClick={() => setModal('logout')}
            className="w-full min-h-[58px] px-5 py-2.5 flex items-center gap-5 text-left hover:bg-[#FEF2F2] dark:hover:bg-[#2A1519] text-[#EA0038] dark:text-[#F87171]"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <div>
              <div className="text-[15.5px] font-medium">Log out</div>
              <div className="text-xs opacity-80">Return to Authorization page</div>
            </div>
          </button>
        </nav>
      </div>

      {/* QR Code Settings Modal */}
      <SettingsModal
        open={modal === 'qr'}
        title="My QR code"
        subtitle="Scan this code using the WhatsApp camera to add me as a contact."
        onClose={() => setModal('none')}
        footer={
          <button
            onClick={() => {
              onToast('Contact link copied');
              setModal('none');
            }}
            className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold flex items-center gap-1.5"
          >
            <Copy className="h-4 w-4" />
            <span>Share link</span>
          </button>
        }
      >
        <div className="py-4 flex flex-col items-center">
          <div className="p-5 rounded-3xl bg-[#F0F2F5] dark:bg-[#111B21] flex flex-col items-center gap-3">
            <Avatar src={profile.avatarUrl} name={profile.name} color={profile.avatarColor} size="md" />
            <div className="text-sm font-semibold">{profile.name}</div>
            {/* Crisp geometric SVG QR pattern */}
            <svg width="148" height="148" viewBox="0 0 120 120" className="rounded-xl bg-white p-2">
              <rect x="6" y="6" width="32" height="32" rx="4" fill="#111B21" />
              <rect x="12" y="12" width="20" height="20" rx="2" fill="#FFFFFF" />
              <rect x="16" y="16" width="12" height="12" rx="1" fill="#008069" />
              <rect x="82" y="6" width="32" height="32" rx="4" fill="#111B21" />
              <rect x="88" y="12" width="20" height="20" rx="2" fill="#FFFFFF" />
              <rect x="92" y="16" width="12" height="12" rx="1" fill="#008069" />
              <rect x="6" y="82" width="32" height="32" rx="4" fill="#111B21" />
              <rect x="12" y="88" width="20" height="20" rx="2" fill="#FFFFFF" />
              <rect x="16" y="92" width="12" height="12" rx="1" fill="#008069" />
              {[
                [46, 8], [56, 8], [66, 8], [46, 18], [60, 22], [70, 18],
                [46, 30], [54, 34], [66, 30], [8, 46], [20, 46], [32, 46],
                [46, 46], [56, 46], [68, 46], [82, 46], [96, 46], [108, 46],
                [14, 58], [26, 58], [42, 60], [54, 58], [64, 56], [78, 58], [92, 60], [106, 58],
                [8, 70], [22, 70], [34, 70], [48, 70], [60, 70], [74, 70], [86, 70], [102, 70],
                [48, 84], [62, 84], [76, 84], [90, 84], [104, 84],
                [48, 96], [58, 96], [72, 96], [84, 96], [98, 96],
                [48, 106], [66, 106], [80, 106], [94, 106], [108, 106],
              ].map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="7" height="7" rx="1.5" fill="#111B21" />
              ))}
            </svg>
            <div className="text-xs font-mono text-[#667781] dark:text-[#8696A0] tabular-nums">
              {profile.phone}
            </div>
          </div>
        </div>
      </SettingsModal>

      {/* Tell a friend modal */}
      <SettingsModal
        open={modal === 'invite'}
        title="Tell a friend"
        subtitle="Share WhatsApp Messenger with your contacts."
        onClose={() => setModal('none')}
        variant="sheet"
      >
        <div className="space-y-2 py-2">
          {['Copy invite link', 'Share via Messages', 'Share via Email'].map((option) => (
            <button
              key={option}
              onClick={() => {
                onToast(`${option} ready`);
                setModal('none');
              }}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F0F2F5] dark:bg-[#111B21] text-left text-sm font-medium hover:brightness-95 transition-all"
            >
              {option}
            </button>
          ))}
        </div>
      </SettingsModal>

      {/* Help modal */}
      <SettingsModal
        open={modal === 'help'}
        title="Help & Support"
        onClose={() => setModal('none')}
        footer={
          <button
            onClick={() => setModal('none')}
            className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
          >
            Done
          </button>
        }
      >
        <div className="space-y-3 py-2 text-sm text-[#54656F] dark:text-[#8696A0]">
          <p>
            WhatsApp Messenger for Android keeps your personal conversations encrypted and stored locally on this device.
          </p>
          <p>
            Tap any message inside a chat to reply, react, star, copy, or delete it. Use the Edit button in Chats or Calls for multi-select actions.
          </p>
        </div>
      </SettingsModal>

      {/* Log out confirmation modal */}
      <SettingsModal
        open={modal === 'logout'}
        title="Log out to Authorization?"
        subtitle="Your messages and preferences remain saved on this device when you sign back in."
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
                onLogOut();
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#EA0038] text-white text-sm font-semibold"
            >
              Log out
            </button>
          </>
        }
      >
        <div />
      </SettingsModal>
    </div>
  );
}
