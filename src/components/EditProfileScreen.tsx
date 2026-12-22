import { useState } from 'react';
import { ArrowLeft, Camera, Check, Info, Pencil, Phone, User } from 'lucide-react';
import { UserProfile } from '../types/whatsapp';
import { ABOUT_PRESETS, ASSET_IMAGES } from '../data/seedData';
import { Avatar } from './Avatar';
import { SettingsModal } from './SettingsModal';

interface EditProfileScreenProps {
  profile: UserProfile;
  onBack: () => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onToast: (msg: string) => void;
}

export function EditProfileScreen({
  profile,
  onBack,
  onUpdateProfile,
  onToast,
}: EditProfileScreenProps) {
  const [modal, setModal] = useState<'none' | 'name' | 'about' | 'photo'>('none');
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [aboutDraft, setAboutDraft] = useState(profile.about);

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
        <h1 className="text-[17px] font-semibold">Profile</h1>
      </header>

      <div className="flex-1 overflow-y-auto wa-scroll pb-10">
        <div className="bg-white dark:bg-[#111B21] px-6 py-8 flex flex-col items-center shadow-sm">
          <div className="relative">
            <Avatar
              src={profile.avatarUrl}
              name={profile.name}
              color={profile.avatarColor}
              size="xl"
              className="h-36 w-36 text-4xl"
            />
            <button
              onClick={() => setModal('photo')}
              aria-label="Change profile photo"
              className="absolute bottom-1 right-1 h-11 w-11 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] shadow-md flex items-center justify-center hover:scale-105 transition-transform"
            >
              <Camera className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-2.5 bg-white dark:bg-[#111B21] shadow-sm divide-y divide-[#E9EDEF]/70 dark:divide-[#222E35]">
          <button
            onClick={() => {
              setNameDraft(profile.name);
              setModal('name');
            }}
            className="w-full px-5 py-4 flex items-start gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <User className="h-5 w-5 text-[#667781] dark:text-[#8696A0] mt-1 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">Name</div>
              <div className="text-[15.5px] font-medium text-[#111B21] dark:text-[#E9EDEF] mt-0.5">
                {profile.name}
              </div>
              <p className="text-xs text-[#667781] dark:text-[#8696A0] mt-1.5 leading-snug">
                This is not your username or pin. This name will be visible to your WhatsApp contacts.
              </p>
            </div>
            <Pencil className="h-4 w-4 text-[#008069] dark:text-[#00A884] mt-1 shrink-0" />
          </button>

          <button
            onClick={() => {
              setAboutDraft(profile.about);
              setModal('about');
            }}
            className="w-full px-5 py-4 flex items-start gap-4 hover:bg-[#F5F6F6] dark:hover:bg-[#202C33] text-left"
          >
            <Info className="h-5 w-5 text-[#667781] dark:text-[#8696A0] mt-1 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">About</div>
              <div className="text-[15.5px] text-[#111B21] dark:text-[#E9EDEF] mt-0.5">
                {profile.about}
              </div>
            </div>
            <Pencil className="h-4 w-4 text-[#008069] dark:text-[#00A884] mt-1 shrink-0" />
          </button>

          <div className="px-5 py-4 flex items-start gap-4">
            <Phone className="h-5 w-5 text-[#667781] dark:text-[#8696A0] mt-1 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs text-[#667781] dark:text-[#8696A0]">Phone</div>
              <div className="text-[15.5px] font-mono tabular-nums text-[#111B21] dark:text-[#E9EDEF] mt-0.5">
                {profile.phone}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Name modal */}
      <SettingsModal
        open={modal === 'name'}
        title="Enter your name"
        onClose={() => setModal('none')}
        variant="sheet"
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
                if (!nameDraft.trim()) return;
                onUpdateProfile({ name: nameDraft.trim() });
                onToast('Profile name updated');
                setModal('none');
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
            >
              Save
            </button>
          </>
        }
      >
        <div className="py-2">
          <div className="flex items-center justify-between text-xs text-[#667781] mb-1">
            <span>Display name</span>
            <span className="tabular-nums">{25 - nameDraft.length}</span>
          </div>
          <input
            type="text"
            autoFocus
            maxLength={25}
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-[15px] focus:outline-none focus:ring-2 focus:ring-[#00A884]"
          />
        </div>
      </SettingsModal>

      {/* Edit About modal */}
      <SettingsModal
        open={modal === 'about'}
        title="Add About"
        onClose={() => setModal('none')}
        variant="sheet"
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
                onUpdateProfile({ about: aboutDraft.trim() || 'Available' });
                onToast('About updated');
                setModal('none');
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
            >
              Save
            </button>
          </>
        }
      >
        <div className="space-y-4 py-2">
          <input
            type="text"
            value={aboutDraft}
            onChange={(e) => setAboutDraft(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A884]"
          />
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#667781] dark:text-[#8696A0] mb-1.5">
              Quick presets
            </div>
            {ABOUT_PRESETS.map((preset) => (
              <button
                key={preset}
                onClick={() => setAboutDraft(preset)}
                className="w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between text-sm hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
              >
                <span>{preset}</span>
                {aboutDraft === preset && <Check className="h-4 w-4 text-[#00A884]" />}
              </button>
            ))}
          </div>
        </div>
      </SettingsModal>

      {/* Change Photo modal */}
      <SettingsModal
        open={modal === 'photo'}
        title="Profile photo"
        onClose={() => setModal('none')}
        variant="sheet"
      >
        <div className="grid grid-cols-4 gap-3 py-3">
          {[ASSET_IMAGES.user, ASSET_IMAGES.maya, ASSET_IMAGES.david, ASSET_IMAGES.elena, ASSET_IMAGES.kenji].map(
            (url, i) => (
              <button
                key={url}
                onClick={() => {
                  onUpdateProfile({ avatarUrl: url });
                  onToast('Profile photo updated');
                  setModal('none');
                }}
                aria-label={`Select photo ${i + 1}`}
                className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${
                  profile.avatarUrl === url
                    ? 'border-[#00A884] scale-105'
                    : 'border-transparent hover:border-[#8696A0]/40'
                }`}
              >
                <img
                  src={url}
                  alt={`Profile choice ${i + 1}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </button>
            )
          )}
        </div>
      </SettingsModal>
    </div>
  );
}
