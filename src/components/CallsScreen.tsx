import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  CheckSquare,
  Phone,
  PhoneCall,
  Square,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { CallLog, Contact } from '../types/whatsapp';
import { formatRelativeDate, getContactFullName } from '../data/seedData';
import { Avatar } from './Avatar';
import { SettingsModal } from './SettingsModal';

interface CallsScreenProps {
  callLogs: CallLog[];
  contacts: Contact[];
  onStartCall: (contactId: string, type: 'voice' | 'video') => void;
  onDeleteCalls: (ids: string[]) => void;
  onClearAllCalls: () => void;
}

export function CallsScreen({
  callLogs,
  contacts,
  onStartCall,
  onDeleteCalls,
  onClearAllCalls,
}: CallsScreenProps) {
  const [editMode, setEditMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [newCallOpen, setNewCallOpen] = useState(false);

  const contactById = useMemo(() => {
    const map = new Map<string, Contact>();
    contacts.forEach((c) => map.set(c.id, c));
    return map;
  }, [contacts]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const exitEdit = () => {
    setEditMode(false);
    setSelectedIds([]);
  };

  return (
    <div className="relative h-full flex flex-col bg-white dark:bg-[#111B21]">
      {/* App bar switches seamlessly into WhatsApp Calls Edit mode */}
      {editMode ? (
        <header className="h-14 shrink-0 px-2 bg-[#008069] dark:bg-[#202C33] text-white flex items-center justify-between wa-animate-fade">
          <div className="flex items-center gap-1 min-w-0">
            <button
              onClick={exitEdit}
              aria-label="Exit calls edit mode"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            <span className="text-base font-semibold tabular-nums truncate">
              {selectedIds.length} selected
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() =>
                setSelectedIds(
                  selectedIds.length === callLogs.length ? [] : callLogs.map((c) => c.id)
                )
              }
              aria-label="Select all calls"
              className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10"
            >
              {selectedIds.length === callLogs.length && callLogs.length > 0 ? (
                <CheckSquare className="h-5 w-5" />
              ) : (
                <Square className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={() => {
                if (selectedIds.length > 0) {
                  onDeleteCalls(selectedIds);
                  exitEdit();
                }
              }}
              disabled={selectedIds.length === 0}
              aria-label="Delete selected calls"
              className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-white/10 text-[#FFD5D5] disabled:opacity-40"
            >
              <Trash2 className="h-5 w-5" />
            </button>
            <button
              onClick={() => setConfirmClear(true)}
              className="min-h-[36px] px-3 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium whitespace-nowrap"
            >
              Clear all
            </button>
          </div>
        </header>
      ) : (
        <header className="h-14 shrink-0 px-4 bg-[#008069] dark:bg-[#1F2C34] text-white flex items-center justify-between">
          <h1 className="text-[20px] font-semibold tracking-tight">Calls</h1>
          {callLogs.length > 0 && (
            <button
              onClick={() => setEditMode(true)}
              className="min-h-[40px] px-3 rounded-full text-xs font-medium hover:bg-white/10 transition-colors"
            >
              Edit
            </button>
          )}
        </header>
      )}

      <div className="flex-1 overflow-y-auto wa-scroll pb-24 lg:pb-6">
        {callLogs.length === 0 ? (
          <div className="px-6 py-16 text-center space-y-2">
            <div className="h-14 w-14 rounded-full bg-[#F0F2F5] dark:bg-[#202C33] text-[#667781] mx-auto flex items-center justify-center mb-3">
              <PhoneCall className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-[#111B21] dark:text-[#E9EDEF]">
              No recent calls
            </p>
            <p className="text-xs text-[#667781] dark:text-[#8696A0]">
              To start calling contacts, tap the button below.
            </p>
          </div>
        ) : (
          <section className="py-1">
            <h2 className="px-4 py-2 text-xs font-semibold text-[#667781] dark:text-[#8696A0]">
              Recent
            </h2>
            {callLogs.map((call) => {
              const contact = contactById.get(call.contactId);
              const name = getContactFullName(contact);
              const isSelected = selectedIds.includes(call.id);
              const isMissed = call.direction === 'missed';

              return (
                <div
                  key={call.id}
                  onClick={() =>
                    editMode ? toggleSelect(call.id) : onStartCall(call.contactId, call.type)
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      editMode ? toggleSelect(call.id) : onStartCall(call.contactId, call.type);
                    }
                  }}
                  className={`w-full min-h-[70px] px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-[#E7F8F2] dark:bg-[#0A332C]/60'
                      : 'hover:bg-[#F5F6F6] dark:hover:bg-[#202C33]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative shrink-0">
                      <Avatar
                        src={contact?.avatarUrl}
                        name={name}
                        color={contact?.avatarColor}
                        size="md"
                      />
                      {editMode && (
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full flex items-center justify-center border-2 border-white dark:border-[#111B21] ${
                            isSelected
                              ? 'bg-[#00A884] text-white'
                              : 'bg-[#D1D7DB] dark:bg-[#3B4A54]'
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div
                        className={`text-[15.5px] font-semibold truncate ${
                          isMissed
                            ? 'text-[#EA0038] dark:text-[#F87171]'
                            : 'text-[#111B21] dark:text-[#E9EDEF]'
                        }`}
                      >
                        {name}
                      </div>
                      <div className="flex items-center gap-1.5 text-[13px] text-[#667781] dark:text-[#8696A0] tabular-nums">
                        {call.direction === 'outgoing' ? (
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#00A884] shrink-0" />
                        ) : (
                          <ArrowDownLeft
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isMissed ? 'text-[#EA0038]' : 'text-[#00A884]'
                            }`}
                          />
                        )}
                        <span className="truncate">
                          {formatRelativeDate(call.timestamp)}
                          {call.duration ? ` · ${call.duration}` : isMissed ? ' · Missed' : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!editMode && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartCall(call.contactId, call.type);
                      }}
                      aria-label={`Call ${name}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#008069] dark:text-[#00A884] hover:bg-[#008069]/10"
                    >
                      {call.type === 'video' ? (
                        <Video className="h-5 w-5" />
                      ) : (
                        <Phone className="h-5 w-5" />
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </section>
        )}
      </div>

      {!editMode && (
        <button
          onClick={() => setNewCallOpen(true)}
          aria-label="New call"
          className="absolute bottom-20 lg:bottom-5 right-4 h-14 w-14 rounded-2xl bg-[#008069] hover:bg-[#006B58] dark:bg-[#00A884] text-white dark:text-[#111B21] shadow-lg shadow-[#008069]/30 flex items-center justify-center active:scale-95 transition-transform z-10"
        >
          <PhoneCall className="h-5 w-5" />
        </button>
      )}

      {/* Confirm clear all calls */}
      <SettingsModal
        open={confirmClear}
        title="Clear entire call log?"
        subtitle="All recent incoming, outgoing, and missed call records will be removed."
        onClose={() => setConfirmClear(false)}
        footer={
          <>
            <button
              onClick={() => setConfirmClear(false)}
              className="min-h-[40px] px-4 rounded-full text-sm font-medium text-[#54656F] dark:text-[#8696A0]"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onClearAllCalls();
                setConfirmClear(false);
                exitEdit();
              }}
              className="min-h-[40px] px-5 rounded-full bg-[#EA0038] text-white text-sm font-semibold"
            >
              Clear log
            </button>
          </>
        }
      >
        <div />
      </SettingsModal>

      {/* Start new call sheet */}
      <SettingsModal
        open={newCallOpen}
        title="Start a call"
        onClose={() => setNewCallOpen(false)}
        variant="sheet"
      >
        <div className="divide-y divide-[#E9EDEF]/60 dark:divide-[#2F3B43] -mx-2">
          {contacts.map((c) => {
            const name = getContactFullName(c);
            return (
              <div
                key={c.id}
                className="px-2 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={c.avatarUrl} name={name} color={c.avatarColor} size="sm" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{name}</div>
                    <div className="text-xs text-[#667781] dark:text-[#8696A0] truncate">
                      {c.about}
                    </div>
                  </div>
                </div>
                <div className="flex items-center shrink-0">
                  <button
                    onClick={() => {
                      setNewCallOpen(false);
                      onStartCall(c.id, 'voice');
                    }}
                    aria-label={`Voice call ${name}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#008069] dark:text-[#00A884] hover:bg-black/5"
                  >
                    <Phone className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      setNewCallOpen(false);
                      onStartCall(c.id, 'video');
                    }}
                    aria-label={`Video call ${name}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#008069] dark:text-[#00A884] hover:bg-black/5"
                  >
                    <Video className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </SettingsModal>
    </div>
  );
}
