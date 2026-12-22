import { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  Shield,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { AppSettings, PrivacyOption, UserProfile } from '../types/whatsapp';
import { SettingsModal } from './SettingsModal';

interface AccountScreenProps {
  profile: UserProfile;
  settings: AppSettings;
  onBack: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateProfilePhone: (phone: string) => void;
  onLogOut: () => void;
  onDeleteAccount: () => void;
  onToast: (msg: string) => void;
}

const PRIVACY_OPTIONS: PrivacyOption[] = ['Everyone', 'My contacts', 'Nobody'];

export function AccountScreen({
  profile,
  settings,
  onBack,
  onUpdateSettings,
  onUpdateProfilePhone,
  onLogOut,
  onDeleteAccount,
  onToast,
}: AccountScreenProps) {
  const [modal, setModal] = useState<
    'none' | 'lastSeen' | 'photo' | 'about' | 'twoStep' | 'changeNumber' | 'delete'
  >('none');
  const [pinDraft, setPinDraft] = useState('');
  const [newPhoneDraft, setNewPhoneDraft] = useState(profile.phone);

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
        <h1 className="text-[17px] font-semibold">Account</h1>
      </header>

      <div className="flex-1 overflow-y-auto wa-scroll pb-10 space-y-2.5">
        {/* Privacy */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <div className="px-5 pt-4 pb-1 text-xs font-semibold text-[#008069] dark:text-[#00A884]">
            Privacy
          </div>

          <button
            onClick={() => setModal('lastSeen')}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                Last seen and online
              </div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {settings.privacyLastSeen}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => setModal('photo')}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Profile photo</div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {settings.privacyProfilePhoto}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => setModal('about')}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">About</div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                {settings.privacyAbout}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => onUpdateSettings({ readReceipts: !settings.readReceipts })}
            className="w-full min-h-[64px] px-5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div>
              <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Read receipts</div>
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                If turned off, you will not send or receive read receipts.
              </div>
            </div>
            {renderSwitch(settings.readReceipts)}
          </button>
        </section>

        {/* Security & Management */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <button
            onClick={() =>
              onUpdateSettings({ securityNotifications: !settings.securityNotifications })
            }
            className="w-full min-h-[62px] px-5 flex items-center justify-between gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              <Shield className="h-5 w-5 text-[#667781] dark:text-[#8696A0] shrink-0" />
              <div>
                <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                  Security notifications
                </div>
                <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                  Show alerts when a contact&apos;s code changes
                </div>
              </div>
            </div>
            {renderSwitch(settings.securityNotifications)}
          </button>

          <button
            onClick={() => {
              setPinDraft(settings.twoStepPin || '');
              setModal('twoStep');
            }}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              <KeyRound className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
              <div>
                <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
                  Two-step verification
                </div>
                <div className="text-xs text-[#667781] dark:text-[#8696A0]">
                  {settings.twoStepPin ? 'Enabled' : 'Disabled'}
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => {
              setNewPhoneDraft(profile.phone);
              setModal('changeNumber');
            }}
            className="w-full min-h-[60px] px-5 flex items-center justify-between hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <div className="flex items-center gap-4">
              <Smartphone className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
              <div>
                <div className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">Change number</div>
                <div className="text-xs font-mono tabular-nums text-[#667781] dark:text-[#8696A0]">
                  {profile.phone}
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#8696A0]" />
          </button>

          <button
            onClick={() => onToast('Account info report requested')}
            className="w-full min-h-[58px] px-5 flex items-center gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <FileText className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
            <span className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
              Request account info
            </span>
          </button>
        </section>

        {/* Session & danger zone */}
        <section className="bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <button
            onClick={onLogOut}
            className="w-full min-h-[56px] px-5 flex items-center gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <LogOut className="h-5 w-5 text-[#667781] dark:text-[#8696A0]" />
            <span className="text-[15px] text-[#111B21] dark:text-[#E9EDEF]">
              Sign out to Authorization
            </span>
          </button>

          <button
            onClick={() => setModal('delete')}
            className="w-full min-h-[56px] px-5 flex items-center gap-4 text-[#EA0038] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1519] text-left"
          >
            <Trash2 className="h-5 w-5" />
            <span className="text-[15px] font-medium">Delete my account</span>
          </button>
        </section>
      </div>

      {/* Privacy radio modals */}
      {(modal === 'lastSeen' || modal === 'photo' || modal === 'about') && (
        <SettingsModal
          open
          title={
            modal === 'lastSeen'
              ? 'Last seen and online'
              : modal === 'photo'
                ? 'Profile photo'
                : 'About'
          }
          onClose={() => setModal('none')}
        >
          <div className="space-y-1 py-1">
            {PRIVACY_OPTIONS.map((opt) => {
              const current =
                modal === 'lastSeen'
                  ? settings.privacyLastSeen
                  : modal === 'photo'
                    ? settings.privacyProfilePhoto
                    : settings.privacyAbout;
              return (
                <button
                  key={opt}
                  onClick={() => {
                    if (modal === 'lastSeen') onUpdateSettings({ privacyLastSeen: opt });
                    if (modal === 'photo') onUpdateSettings({ privacyProfilePhoto: opt });
                    if (modal === 'about') onUpdateSettings({ privacyAbout: opt });
                    onToast(`Privacy set to ${opt}`);
                    setModal('none');
                  }}
                  className="w-full min-h-[44px] px-2 flex items-center gap-3 rounded-xl hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
                >
                  <span
                    className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                      current === opt
                        ? 'border-[#008069] dark:border-[#00A884]'
                        : 'border-[#8696A0]'
                    }`}
                  >
                    {current === opt && (
                      <span className="h-2.5 w-2.5 rounded-full bg-[#008069] dark:bg-[#00A884]" />
                    )}
                  </span>
                  <span className="text-sm">{opt}</span>
                </button>
              );
            })}
          </div>
        </SettingsModal>
      )}

      {/* Two-step verification modal */}
      <SettingsModal
        open={modal === 'twoStep'}
        title="Two-step verification"
        subtitle="Enter a 6-digit PIN that you will be asked for when registering your number again."
        onClose={() => setModal('none')}
        footer={
          <>
            {settings.twoStepPin && (
              <button
                onClick={() => {
                  onUpdateSettings({ twoStepPin: null });
                  onToast('Two-step verification disabled');
                  setModal('none');
                }}
                className="min-h-[40px] px-4 rounded-full text-sm font-medium text-[#EA0038]"
              >
                Disable
              </button>
            )}
            <button
              onClick={() => {
                if (pinDraft.replace(/\D/g, '').length !== 6) {
                  onToast('Enter a 6-digit PIN');
                  return;
                }
                onUpdateSettings({ twoStepPin: pinDraft.replace(/\D/g, '') });
                onToast('Two-step verification enabled');
                setModal('none');
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
            >
              Save PIN
            </button>
          </>
        }
      >
        <div className="py-2 flex items-center gap-3">
          <Lock className="h-5 w-5 text-[#008069] dark:text-[#00A884]" />
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pinDraft}
            onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
            placeholder="6-digit PIN"
            className="flex-1 h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-base font-mono tracking-widest tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00A884]"
          />
        </div>
      </SettingsModal>

      {/* Change number modal */}
      <SettingsModal
        open={modal === 'changeNumber'}
        title="Change phone number"
        subtitle="Your account info, groups, and settings will migrate to this number."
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
                if (newPhoneDraft.trim().length < 7) return;
                onUpdateProfilePhone(newPhoneDraft.trim());
                onToast('Phone number updated');
                setModal('none');
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
            >
              Update
            </button>
          </>
        }
      >
        <input
          type="tel"
          value={newPhoneDraft}
          onChange={(e) => setNewPhoneDraft(e.target.value)}
          className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00A884] my-2"
        />
      </SettingsModal>

      {/* Delete account modal */}
      <SettingsModal
        open={modal === 'delete'}
        title="Delete your account?"
        subtitle="Deleting your account resets all local chats, contacts, status updates, and preferences on this device."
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
                onDeleteAccount();
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#EA0038] text-white text-sm font-semibold"
            >
              Delete account
            </button>
          </>
        }
      >
        <div />
      </SettingsModal>
    </div>
  );
}
