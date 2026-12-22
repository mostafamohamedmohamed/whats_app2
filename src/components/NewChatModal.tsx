import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { Contact } from '../types/whatsapp';
import { getContactFullName } from '../data/seedData';
import { Avatar } from './Avatar';
import { SettingsModal } from './SettingsModal';

interface NewChatModalProps {
  open: boolean;
  contacts: Contact[];
  onClose: () => void;
  onSelectContact: (contactId: string) => void;
  onCreateContact: (data: {
    firstName: string;
    lastName: string;
    phone: string;
    about: string;
    label?: string;
  }) => void;
}

export function NewChatModal({
  open,
  contacts,
  onClose,
  onSelectContact,
  onCreateContact,
}: NewChatModalProps) {
  const [creating, setCreating] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('+1 ');
  const [about, setAbout] = useState('Available');

  const handleClose = () => {
    setCreating(false);
    onClose();
  };

  const handleSave = () => {
    if (!firstName.trim()) return;
    onCreateContact({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim() || '+1 415 555 0199',
      about: about.trim() || 'Available',
      label: 'Friends',
    });
    setFirstName('');
    setLastName('');
    setPhone('+1 ');
    setCreating(false);
    onClose();
  };

  return (
    <SettingsModal
      open={open}
      title={creating ? 'New contact' : 'Select contact'}
      onClose={handleClose}
      variant="sheet"
      footer={
        creating ? (
          <>
            <button
              onClick={() => setCreating(false)}
              className="min-h-[40px] px-4 rounded-full text-sm font-medium text-[#54656F] dark:text-[#8696A0] hover:bg-black/5"
            >
              Back
            </button>
            <button
              onClick={handleSave}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
            >
              Save contact
            </button>
          </>
        ) : undefined
      }
    >
      {creating ? (
        <div className="space-y-3.5 py-2">
          <input
            type="text"
            placeholder="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A884]"
          />
          <input
            type="text"
            placeholder="Last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A884]"
          />
          <input
            type="tel"
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00A884]"
          />
          <input
            type="text"
            placeholder="About"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A884]"
          />
        </div>
      ) : (
        <div className="divide-y divide-[#E9EDEF]/60 dark:divide-[#2F3B43] -mx-2">
          <button
            onClick={() => setCreating(true)}
            className="w-full px-2 py-3 flex items-center gap-3.5 hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942] rounded-xl transition-colors text-left"
          >
            <div className="h-11 w-11 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] flex items-center justify-center shrink-0">
              <UserPlus className="h-5 w-5" />
            </div>
            <span className="text-[15px] font-semibold">New contact</span>
          </button>

          {contacts.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                onSelectContact(c.id);
                onClose();
              }}
              className="w-full px-2 py-3 flex items-center gap-3.5 hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942] rounded-xl transition-colors text-left"
            >
              <Avatar src={c.avatarUrl} name={getContactFullName(c)} color={c.avatarColor} size="sm" />
              <div className="min-w-0">
                <div className="text-[15px] font-medium truncate">{getContactFullName(c)}</div>
                <div className="text-xs text-[#667781] dark:text-[#8696A0] truncate">{c.about}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </SettingsModal>
  );
}
