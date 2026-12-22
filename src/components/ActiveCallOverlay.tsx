import { useEffect, useState } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Volume2 } from 'lucide-react';
import { ActiveCallSession, Contact } from '../types/whatsapp';
import { getContactFullName } from '../data/seedData';
import { Avatar } from './Avatar';

interface ActiveCallOverlayProps {
  session: ActiveCallSession;
  contact?: Contact;
  onUpdate: (patch: Partial<ActiveCallSession>) => void;
  onEnd: () => void;
}

export function ActiveCallOverlay({ session, contact, onUpdate, onEnd }: ActiveCallOverlayProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - session.startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [session.startedAt]);

  const mins = Math.floor(elapsed / 60);
  const secs = String(elapsed % 60).padStart(2, '0');
  const fullName = getContactFullName(contact);

  return (
    <div className="fixed inset-0 z-50 bg-[#0B141A] text-white flex flex-col justify-between px-6 py-12 wa-animate-fade">
      <div className="absolute inset-0 bg-gradient-to-b from-[#008069]/35 via-[#0B141A] to-[#0B141A]" />

      <div className="relative z-10 text-center space-y-1.5 mt-4">
        <div className="text-xs text-white/70">
          End-to-end encrypted {session.type === 'video' ? 'video' : 'voice'} call
        </div>
        <h2 className="text-2xl font-semibold tracking-tight">{fullName}</h2>
        <div className="text-sm font-mono tabular-nums text-white/80">
          {elapsed < 2 ? 'Ringing...' : `${mins}:${secs}`}
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center">
        <div className="rounded-full p-2 bg-white/10">
          <Avatar
            src={contact?.avatarUrl}
            name={fullName}
            color={contact?.avatarColor || '#008069'}
            size="xl"
            className="h-36 w-36 text-4xl"
          />
        </div>
        {session.type === 'video' && (
          <div className="mt-5 text-xs text-white/75">
            {session.videoOff ? 'Camera paused' : 'Camera preview active'}
          </div>
        )}
      </div>

      <div className="relative z-10 max-w-sm w-full mx-auto">
        <div className="rounded-3xl bg-[#1F2C34]/90 backdrop-blur-md p-4 flex items-center justify-around">
          <button
            onClick={() => onUpdate({ speaker: !session.speaker })}
            aria-label="Toggle speaker"
            className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors ${
              session.speaker ? 'bg-white text-[#111B21]' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Volume2 className="h-5 w-5" />
          </button>

          {session.type === 'video' && (
            <button
              onClick={() => onUpdate({ videoOff: !session.videoOff })}
              aria-label="Toggle camera"
              className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors ${
                session.videoOff ? 'bg-white text-[#111B21]' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {session.videoOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
            </button>
          )}

          <button
            onClick={() => onUpdate({ muted: !session.muted })}
            aria-label="Toggle mute"
            className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors ${
              session.muted ? 'bg-white text-[#111B21]' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {session.muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>

          <button
            onClick={onEnd}
            aria-label="End call"
            className="h-12 w-12 rounded-full bg-[#EA0038] hover:bg-[#D10032] text-white flex items-center justify-center transition-colors active:scale-95"
          >
            <PhoneOff className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
