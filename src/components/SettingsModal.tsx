import { ReactNode } from 'react';
import { X } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  variant?: 'dialog' | 'sheet';
}

export function SettingsModal({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  variant = 'dialog',
}: SettingsModalProps) {
  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex ${
        variant === 'sheet'
          ? 'items-end sm:items-center justify-center sm:p-4'
          : 'items-center justify-center p-4'
      } wa-animate-fade`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${
          variant === 'sheet'
            ? 'sm:max-w-[420px] rounded-t-3xl sm:rounded-3xl wa-animate-slide-up'
            : 'max-w-[380px] rounded-3xl wa-animate-scale'
        } bg-white dark:bg-[#233138] text-[#111B21] dark:text-[#E9EDEF] shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]`}
      >
        {variant === 'sheet' && (
          <div className="w-10 h-1 rounded-full bg-[#D1D7DB] dark:bg-[#3B4A54] mx-auto mt-3 sm:hidden" />
        )}

        <div className="px-6 pt-5 pb-3 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-snug text-[#111B21] dark:text-[#E9EDEF]">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[13px] text-[#667781] dark:text-[#8696A0] mt-1">
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="min-h-[40px] min-w-[40px] -mr-2 -mt-1 flex items-center justify-center rounded-full text-[#667781] dark:text-[#8696A0] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-2 overflow-y-auto wa-scroll flex-1">{children}</div>

        {footer && (
          <div className="px-6 py-4 flex items-center justify-end gap-2 border-t border-[#E9EDEF]/70 dark:border-[#2F3B43]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
