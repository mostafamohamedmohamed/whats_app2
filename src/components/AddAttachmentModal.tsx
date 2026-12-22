import { useState } from 'react';
import {
  BarChart3,
  Camera,
  FileText,
  Headphones,
  Image as ImageIcon,
  MapPin,
  User as UserIcon,
} from 'lucide-react';
import { ChatMessage, Contact, MessageType } from '../types/whatsapp';
import { ASSET_IMAGES, getContactFullName } from '../data/seedData';
import { SettingsModal } from './SettingsModal';

interface AddAttachmentModalProps {
  open: boolean;
  contacts: Contact[];
  onClose: () => void;
  onSendAttachment: (
    text: string,
    type: MessageType,
    attachment?: ChatMessage['attachment']
  ) => void;
}

type SubView = 'grid' | 'poll';

export function AddAttachmentModal({
  open,
  contacts,
  onClose,
  onSendAttachment,
}: AddAttachmentModalProps) {
  const [subView, setSubView] = useState<SubView>('grid');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOpt1, setPollOpt1] = useState('Yes, works for me');
  const [pollOpt2, setPollOpt2] = useState('Let us reschedule');

  const handleClose = () => {
    setSubView('grid');
    onClose();
  };

  const items = [
    {
      id: 'document',
      label: 'Document',
      color: 'bg-[#7F66FF]',
      icon: FileText,
      action: () =>
        onSendAttachment('Project_Brief_2026.pdf', 'document', {
          title: 'Project_Brief_2026.pdf',
          subtitle: 'PDF Document',
          size: '1.8 MB',
        }),
    },
    {
      id: 'camera',
      label: 'Camera',
      color: 'bg-[#FF2E74]',
      icon: Camera,
      action: () =>
        onSendAttachment('Captured from camera', 'image', {
          title: 'Morning coastal view',
          imageUrl: ASSET_IMAGES.statusMountain,
        }),
    },
    {
      id: 'gallery',
      label: 'Gallery',
      color: 'bg-[#BF59CF]',
      icon: ImageIcon,
      action: () =>
        onSendAttachment('Sharing this photo from our trip!', 'image', {
          title: 'Gallery photo',
          imageUrl: ASSET_IMAGES.statusMountain,
        }),
    },
    {
      id: 'audio',
      label: 'Audio',
      color: 'bg-[#F47216]',
      icon: Headphones,
      action: () =>
        onSendAttachment('Audio note', 'audio', {
          duration: '0:27',
        }),
    },
    {
      id: 'location',
      label: 'Location',
      color: 'bg-[#00A884]',
      icon: MapPin,
      action: () =>
        onSendAttachment('Shared current location', 'location', {
          title: 'Sightglass Coffee',
          subtitle: '270 7th St, San Francisco, CA',
          coordinates: '37.7771° N, 122.4086° W',
        }),
    },
    {
      id: 'contact',
      label: 'Contact',
      color: 'bg-[#009DE2]',
      icon: UserIcon,
      action: () => {
        const picked = contacts[0];
        onSendAttachment(
          `Contact: ${getContactFullName(picked)}`,
          'contact',
          {
            title: getContactFullName(picked),
            contactPhone: picked?.phone || '+1 415 555 0142',
          }
        );
      },
    },
    {
      id: 'poll',
      label: 'Poll',
      color: 'bg-[#029D90]',
      icon: BarChart3,
      action: () => setSubView('poll'),
    },
  ];

  const handleSendPoll = () => {
    const q = pollQuestion.trim() || 'Where should we grab coffee?';
    const opts = [pollOpt1.trim(), pollOpt2.trim()].filter(Boolean);
    if (opts.length < 2) return;
    onSendAttachment(q, 'poll', {
      title: q,
      pollOptions: opts.map((text, idx) => ({
        id: `poll-${Date.now()}-${idx}`,
        text,
        votes: 0,
      })),
    });
    setPollQuestion('');
    setSubView('grid');
  };

  return (
    <SettingsModal
      open={open}
      title={subView === 'poll' ? 'Create poll' : 'Share content'}
      subtitle={subView === 'poll' ? 'Ask a quick question in this chat' : undefined}
      onClose={handleClose}
      variant="sheet"
      footer={
        subView === 'poll' ? (
          <>
            <button
              onClick={() => setSubView('grid')}
              className="min-h-[40px] px-4 rounded-full text-sm font-medium text-[#54656F] dark:text-[#8696A0] hover:bg-black/5 dark:hover:bg-white/5"
            >
              Back
            </button>
            <button
              onClick={handleSendPoll}
              className="min-h-[40px] px-5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white dark:text-[#111B21] text-sm font-semibold"
            >
              Send poll
            </button>
          </>
        ) : undefined
      }
    >
      {subView === 'grid' ? (
        <div className="grid grid-cols-3 gap-y-5 gap-x-3 py-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={item.action}
                className="flex flex-col items-center gap-2 group"
              >
                <div
                  className={`h-14 w-14 rounded-full ${item.color} text-white flex items-center justify-center shadow-md transition-transform group-hover:scale-105 group-active:scale-95`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-medium text-[#54656F] dark:text-[#E9EDEF]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4 py-2">
          <div>
            <label className="block text-xs font-medium text-[#667781] dark:text-[#8696A0] mb-1">
              Question
            </label>
            <input
              type="text"
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              placeholder="Ask a question..."
              className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A884]"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#667781] dark:text-[#8696A0]">
              Options
            </label>
            <input
              type="text"
              value={pollOpt1}
              onChange={(e) => setPollOpt1(e.target.value)}
              placeholder="Option 1"
              className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A884]"
            />
            <input
              type="text"
              value={pollOpt2}
              onChange={(e) => setPollOpt2(e.target.value)}
              placeholder="Option 2"
              className="w-full h-11 px-3 rounded-xl bg-[#F0F2F5] dark:bg-[#111B21] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A884]"
            />
          </div>
        </div>
      )}
    </SettingsModal>
  );
}
