import { useState } from 'react';
import { ArrowLeft, Check, Phone, Tag, Trash2, User } from 'lucide-react';
import { Contact } from '../types/whatsapp';
import { getContactFullName } from '../data/seedData';
import { Avatar } from './Avatar';

interface EditContactScreenProps {
  contact: Contact;
  onBack: () => void;
  onSave: (patch: Partial<Contact>) => void;
  onDelete: () => void;
}

const LABELS = ['Friends', 'Work', 'Family', 'Studio', 'Other'];

export function EditContactScreen({ contact, onBack, onSave, onDelete }: EditContactScreenProps) {
  const [firstName, setFirstName] = useState(contact.firstName);
  const [lastName, setLastName] = useState(contact.lastName);
  const [phone, setPhone] = useState(contact.phone);
  const [label, setLabel] = useState(contact.label || 'Friends');

  const handleSave = () => {
    if (!firstName.trim()) return;
    onSave({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim() || contact.phone,
      label,
    });
  };

  return (
    <div className="h-full flex flex-col bg-[#F0F2F5] dark:bg-[#0B141A]">
      <header className="h-14 shrink-0 px-2 bg-[#008069] dark:bg-[#1F2C34] text-white flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={onBack}
            aria-label="Cancel edit"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[17px] font-semibold">Edit contact</h1>
        </div>
        <button
          onClick={handleSave}
          className="min-h-[40px] px-4 rounded-full bg-white/15 hover:bg-white/25 text-sm font-semibold flex items-center gap-1.5"
        >
          <Check className="h-4 w-4" />
          <span>Save</span>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto wa-scroll p-4 sm:p-6">
        <div className="max-w-lg mx-auto space-y-6">
          <div className="bg-white dark:bg-[#111B21] rounded-3xl p-6 shadow-sm flex flex-col items-center">
            <Avatar
              src={contact.avatarUrl}
              name={`${firstName} ${lastName}`.trim() || getContactFullName(contact)}
              color={contact.avatarColor}
              size="xl"
            />
            <p className="mt-3 text-xs text-[#667781] dark:text-[#8696A0]">
              Synced to WhatsApp contacts on this device
            </p>
          </div>

          <div className="bg-white dark:bg-[#111B21] rounded-3xl p-5 shadow-sm space-y-5">
            <div className="flex items-start gap-4">
              <User className="h-5 w-5 text-[#667781] dark:text-[#8696A0] mt-3 shrink-0" />
              <div className="flex-1 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#667781] dark:text-[#8696A0] mb-1">
                    First name
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-transparent border-b-2 border-[#E9EDEF] dark:border-[#2F3B43] focus:border-[#008069] dark:focus:border-[#00A884] pb-1.5 text-[15px] text-[#111B21] dark:text-[#E9EDEF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#667781] dark:text-[#8696A0] mb-1">
                    Last name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full bg-transparent border-b-2 border-[#E9EDEF] dark:border-[#2F3B43] focus:border-[#008069] dark:focus:border-[#00A884] pb-1.5 text-[15px] text-[#111B21] dark:text-[#E9EDEF] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Phone className="h-5 w-5 text-[#667781] dark:text-[#8696A0] mt-3 shrink-0" />
              <div className="flex-1">
                <label className="block text-xs font-medium text-[#667781] dark:text-[#8696A0] mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-transparent border-b-2 border-[#E9EDEF] dark:border-[#2F3B43] focus:border-[#008069] dark:focus:border-[#00A884] pb-1.5 text-[15px] font-mono tabular-nums text-[#111B21] dark:text-[#E9EDEF] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Tag className="h-5 w-5 text-[#667781] dark:text-[#8696A0] mt-2 shrink-0" />
              <div className="flex-1">
                <div className="text-xs font-medium text-[#667781] dark:text-[#8696A0] mb-2">
                  Label
                </div>
                <div className="flex flex-wrap gap-2">
                  {LABELS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setLabel(item)}
                      className={`min-h-[34px] px-3.5 rounded-full text-xs font-medium transition-colors ${
                        label === item
                          ? 'bg-[#D8FDD2] dark:bg-[#0A332C] text-[#006B58] dark:text-[#00A884]'
                          : 'bg-[#F0F2F5] dark:bg-[#202C33] text-[#54656F] dark:text-[#8696A0]'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            className="w-full min-h-[48px] rounded-full bg-[#008069] hover:bg-[#006B58] dark:bg-[#00A884] dark:hover:bg-[#06CF9C] text-white dark:text-[#111B21] text-sm font-semibold transition-colors active:scale-[0.98]"
          >
            Save changes
          </button>

          <button
            onClick={onDelete}
            className="w-full min-h-[48px] rounded-full bg-white dark:bg-[#111B21] text-[#EA0038] text-sm font-medium flex items-center justify-center gap-2 shadow-sm hover:bg-[#FEF2F2] dark:hover:bg-[#2A1519] transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete contact</span>
          </button>
        </div>
      </div>
    </div>
  );
}
