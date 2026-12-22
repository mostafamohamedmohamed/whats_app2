import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, Globe, MessageCircle, ShieldCheck } from 'lucide-react';
import { ASSET_IMAGES, COUNTRIES } from '../data/seedData';
import { Avatar } from './Avatar';

interface AuthorizationScreenProps {
  defaultPhone: string;
  defaultName: string;
  defaultAvatar?: string;
  onComplete: (phone: string, name: string, avatarUrl?: string) => void;
}

type AuthStep = 'welcome' | 'phone' | 'verify' | 'profile';

export function AuthorizationScreen({
  defaultPhone,
  defaultName,
  defaultAvatar,
  onComplete,
}: AuthorizationScreenProps) {
  const [step, setStep] = useState<AuthStep>('welcome');
  const [language, setLanguage] = useState('English');
  const [showLangPicker, setShowLangPicker] = useState(false);

  const [country, setCountry] = useState(COUNTRIES[0]);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [phoneInput, setPhoneInput] = useState(defaultPhone.replace(/^\+\d+\s*/, '') || '415 890 4421');
  const [phoneError, setPhoneError] = useState('');

  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [verifyError, setVerifyError] = useState('');
  const [resendSeconds, setResendSeconds] = useState(45);
  const digitRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [nameInput, setNameInput] = useState(defaultName || 'Hannah Brooks');
  const [selectedAvatar, setSelectedAvatar] = useState<string | undefined>(defaultAvatar || ASSET_IMAGES.user);

  const fullFormattedPhone = `${country.code} ${phoneInput.trim()}`;

  useEffect(() => {
    if (step !== 'verify') return;
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, resendSeconds]);

  const handlePhoneContinue = () => {
    const cleaned = phoneInput.replace(/\D/g, '');
    if (cleaned.length < 7) {
      setPhoneError('Enter a valid phone number (at least 7 digits).');
      return;
    }
    setPhoneError('');
    setDigits(['', '', '', '', '', '']);
    setVerifyError('');
    setResendSeconds(45);
    setStep('verify');
    window.setTimeout(() => digitRefs.current[0]?.focus(), 100);
  };

  const handleDigitChange = (index: number, raw: string) => {
    const val = raw.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = val;
    setDigits(next);
    setVerifyError('');
    if (val && index < 5) {
      digitRefs.current[index + 1]?.focus();
    }
    if (next.every((d) => d.length === 1)) {
      window.setTimeout(() => setStep('profile'), 260);
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      digitRefs.current[index - 1]?.focus();
    }
  };

  const handleUseDemoCode = () => {
    setDigits(['1', '2', '3', '4', '5', '6']);
    setVerifyError('');
    window.setTimeout(() => setStep('profile'), 320);
  };

  const handleVerifySubmit = () => {
    if (digits.join('').length < 6) {
      setVerifyError('Please enter the 6-digit verification code.');
      return;
    }
    setStep('profile');
  };

  const handleFinish = () => {
    onComplete(fullFormattedPhone, nameInput.trim() || 'Hannah Brooks', selectedAvatar);
  };

  return (
    <div className="min-h-dvh w-full bg-[#F0F2F5] dark:bg-[#0B141A] flex flex-col lg:flex-row">
      {/* Desktop brand showcase left panel */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[42%] bg-[#008069] dark:bg-[#111B21] text-white flex-col justify-between p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, #FFFFFF 1.5px, transparent 1.5px), radial-gradient(circle at 75% 65%, #FFFFFF 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center">
            <MessageCircle className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight">WhatsApp</span>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-balance">
            Simple, reliable, private messaging on Android.
          </h1>
          <p className="text-[15px] leading-relaxed text-white/80">
            Verify your phone number to access your chats, contacts, status updates, call history, starred messages, and storage controls in one seamless experience.
          </p>
          <div className="flex items-center gap-3 pt-2 text-sm text-white/85">
            <ShieldCheck className="h-5 w-5 text-[#25D366] shrink-0" />
            <span>Your personal messages are end-to-end encrypted</span>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-xs text-white/65">
          <span>Authorization</span>
          <span aria-hidden="true">·</span>
          <span>Chats</span>
          <span aria-hidden="true">·</span>
          <span>Status</span>
          <span aria-hidden="true">·</span>
          <span>Calls</span>
          <span aria-hidden="true">·</span>
          <span>Settings</span>
        </div>
      </div>

      {/* Interactive Android Auth Surface */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white dark:bg-[#111B21] lg:bg-[#F0F2F5] lg:dark:bg-[#0B141A] p-0 sm:p-6">
        <div className="w-full max-w-[440px] min-h-dvh sm:min-h-[660px] sm:rounded-3xl bg-white dark:bg-[#111B21] sm:shadow-xl sm:shadow-black/5 dark:sm:shadow-black/40 sm:border sm:border-[#E9EDEF] dark:sm:border-[#222E35] flex flex-col overflow-hidden">
          {/* Top bar */}
          <div className="h-14 px-4 flex items-center justify-between border-b border-transparent">
            {step !== 'welcome' ? (
              <button
                onClick={() =>
                  setStep(step === 'profile' ? 'verify' : step === 'verify' ? 'phone' : 'welcome')
                }
                className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-[#54656F] dark:text-[#8696A0] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            ) : (
              <div className="w-10" />
            )}

            <span className="text-[15px] font-semibold text-[#008069] dark:text-[#00A884]">
              {step === 'welcome' && ''}
              {step === 'phone' && 'Enter your phone number'}
              {step === 'verify' && 'Verifying your number'}
              {step === 'profile' && 'Profile info'}
            </span>

            <div className="w-10" />
          </div>

          {/* Step 1: Welcome */}
          {step === 'welcome' && (
            <div className="flex-1 flex flex-col items-center justify-between px-7 pt-6 pb-8 wa-animate-fade">
              <div className="flex flex-col items-center text-center space-y-6 mt-4">
                <div className="h-36 w-36 rounded-full bg-[#E7F8F2] dark:bg-[#005C4B]/30 flex items-center justify-center relative">
                  <div
                    className="absolute inset-3 rounded-full border border-dashed border-[#00A884]/40"
                    aria-hidden="true"
                  />
                  <div className="h-20 w-20 rounded-full bg-[#00A884] flex items-center justify-center shadow-lg shadow-[#00A884]/25">
                    <MessageCircle className="h-10 w-10 text-white" strokeWidth={2} />
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h2 className="text-2xl font-semibold tracking-tight text-[#111B21] dark:text-[#E9EDEF]">
                    Welcome to WhatsApp
                  </h2>
                  <p className="text-[13px] leading-relaxed text-[#667781] dark:text-[#8696A0] max-w-[310px]">
                    Read our{' '}
                    <span className="text-[#008069] dark:text-[#53BDEB] font-medium">
                      Privacy Policy
                    </span>
                    . Tap &ldquo;Agree and continue&rdquo; to accept the{' '}
                    <span className="text-[#008069] dark:text-[#53BDEB] font-medium">
                      Terms of Service
                    </span>
                    .
                  </p>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setShowLangPicker((v) => !v)}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-[#F0F2F5] dark:bg-[#202C33] text-[#008069] dark:text-[#00A884] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#E4E7EB] dark:hover:bg-[#2A3942] transition-colors"
                  >
                    <Globe className="h-4 w-4" />
                    <span>{language}</span>
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  {showLangPicker && (
                    <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-44 rounded-2xl bg-white dark:bg-[#233138] border border-[#E9EDEF] dark:border-[#2F3B43] shadow-lg py-1.5 z-20 wa-animate-scale">
                      {['English', 'Español', 'Deutsch', 'Français', '日本語'].map((lang) => (
                        <button
                          key={lang}
                          onClick={() => {
                            setLanguage(lang);
                            setShowLangPicker(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-sm flex items-center justify-between text-[#111B21] dark:text-[#E9EDEF] hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942]"
                        >
                          <span>{lang}</span>
                          {language === lang && <Check className="h-4 w-4 text-[#00A884]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="w-full space-y-5 mt-8">
                <button
                  onClick={() => setStep('phone')}
                  className="w-full min-h-[48px] rounded-full bg-[#008069] hover:bg-[#006B58] dark:bg-[#00A884] dark:hover:bg-[#06CF9C] text-white dark:text-[#111B21] text-sm font-semibold transition-colors active:scale-[0.98]"
                >
                  Agree and continue
                </button>
                <div className="text-center text-xs text-[#667781] dark:text-[#8696A0]">
                  Android Edition · End-to-end encrypted messaging
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Phone Entry */}
          {step === 'phone' && (
            <div className="flex-1 flex flex-col justify-between px-7 pt-2 pb-8 wa-animate-fade">
              <div className="space-y-6">
                <p className="text-[13px] leading-relaxed text-center text-[#667781] dark:text-[#8696A0]">
                  WhatsApp will need to verify your account. Carrier charges may apply.
                </p>

                <div className="space-y-4 max-w-[290px] mx-auto">
                  {/* Country selector */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowCountryPicker((v) => !v)}
                      className="w-full min-h-[44px] flex items-center justify-between border-b-2 border-[#008069] dark:border-[#00A884] px-2 pb-1.5 text-[15px] text-[#111B21] dark:text-[#E9EDEF]"
                    >
                      <span className="font-medium">{country.name}</span>
                      <ChevronDown className="h-4 w-4 text-[#008069] dark:text-[#00A884]" />
                    </button>
                    {showCountryPicker && (
                      <div className="absolute left-0 right-0 mt-1 max-h-56 overflow-y-auto wa-scroll rounded-2xl bg-white dark:bg-[#233138] border border-[#E9EDEF] dark:border-[#2F3B43] shadow-xl py-1.5 z-30 wa-animate-scale">
                        {COUNTRIES.map((c) => (
                          <button
                            key={c.iso}
                            onClick={() => {
                              setCountry(c);
                              setShowCountryPicker(false);
                            }}
                            className="w-full px-4 py-2.5 text-sm flex items-center justify-between hover:bg-[#F0F2F5] dark:hover:bg-[#2A3942] text-[#111B21] dark:text-[#E9EDEF]"
                          >
                            <span>{c.name}</span>
                            <span className="font-mono text-xs text-[#667781] dark:text-[#8696A0] tabular-nums">
                              {c.code}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Country code + phone input */}
                  <div className="flex items-end gap-3">
                    <div className="w-20 border-b-2 border-[#008069] dark:border-[#00A884] pb-1.5 text-[15px] font-mono tabular-nums text-center text-[#111B21] dark:text-[#E9EDEF]">
                      {country.code}
                    </div>
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => {
                        setPhoneInput(e.target.value);
                        setPhoneError('');
                      }}
                      placeholder="Phone number"
                      className="flex-1 min-w-0 bg-transparent border-b-2 border-[#008069] dark:border-[#00A884] pb-1.5 text-[15px] font-mono tabular-nums text-[#111B21] dark:text-[#E9EDEF] placeholder:text-[#8696A0] focus:outline-none"
                    />
                  </div>

                  {phoneError && (
                    <p className="text-xs text-[#DC2626] dark:text-[#F87171]">{phoneError}</p>
                  )}
                </div>
              </div>

              <div className="w-full space-y-3 mt-8">
                <button
                  onClick={handlePhoneContinue}
                  className="w-full min-h-[48px] rounded-full bg-[#008069] hover:bg-[#006B58] dark:bg-[#00A884] dark:hover:bg-[#06CF9C] text-white dark:text-[#111B21] text-sm font-semibold transition-colors active:scale-[0.98]"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* Step 3: 6-digit OTP verification */}
          {step === 'verify' && (
            <div className="flex-1 flex flex-col justify-between px-7 pt-2 pb-8 wa-animate-fade">
              <div className="space-y-6 text-center">
                <p className="text-[13px] leading-relaxed text-[#667781] dark:text-[#8696A0]">
                  Enter the 6-digit code we sent to{' '}
                  <span className="font-mono font-medium text-[#111B21] dark:text-[#E9EDEF] tabular-nums">
                    {fullFormattedPhone}
                  </span>
                  .{' '}
                  <button
                    onClick={() => setStep('phone')}
                    className="text-[#008069] dark:text-[#53BDEB] font-medium hover:underline"
                  >
                    Wrong number?
                  </button>
                </p>

                <div className="flex items-center justify-center gap-2.5 pt-2">
                  {digits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        digitRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(i, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(i, e)}
                      aria-label={`Verification digit ${i + 1}`}
                      className={`h-12 w-10 sm:w-11 text-center text-lg font-mono font-semibold tabular-nums rounded-xl border bg-[#F0F2F5]/60 dark:bg-[#202C33] text-[#111B21] dark:text-[#E9EDEF] focus:outline-none focus:border-[#008069] dark:focus:border-[#00A884] focus:ring-2 focus:ring-[#00A884]/25 transition-colors ${
                        i === 2 ? 'mr-2' : ''
                      } ${
                        digit
                          ? 'border-[#008069] dark:border-[#00A884]'
                          : 'border-[#D1D7DB] dark:border-[#2F3B43]'
                      }`}
                    />
                  ))}
                </div>

                {verifyError && (
                  <p className="text-xs text-[#DC2626] dark:text-[#F87171]">{verifyError}</p>
                )}

                <div className="space-y-2 pt-2">
                  <button
                    onClick={handleUseDemoCode}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-[#E7F8F2] dark:bg-[#005C4B]/40 text-[#008069] dark:text-[#00A884] text-xs font-semibold hover:bg-[#D4F3E8] dark:hover:bg-[#005C4B]/60 transition-colors"
                  >
                    Fill verification code (123456)
                  </button>
                  <div className="text-xs text-[#667781] dark:text-[#8696A0] tabular-nums">
                    {resendSeconds > 0 ? (
                      <span>Resend SMS in 0:{String(resendSeconds).padStart(2, '0')}</span>
                    ) : (
                      <button
                        onClick={() => setResendSeconds(45)}
                        className="text-[#008069] dark:text-[#00A884] font-medium hover:underline"
                      >
                        Resend code
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={handleVerifySubmit}
                className="w-full min-h-[48px] rounded-full bg-[#008069] hover:bg-[#006B58] dark:bg-[#00A884] dark:hover:bg-[#06CF9C] text-white dark:text-[#111B21] text-sm font-semibold transition-colors active:scale-[0.98] mt-8"
              >
                Verify
              </button>
            </div>
          )}

          {/* Step 4: Profile Setup */}
          {step === 'profile' && (
            <div className="flex-1 flex flex-col justify-between px-7 pt-2 pb-8 wa-animate-fade">
              <div className="space-y-7 text-center">
                <p className="text-[13px] leading-relaxed text-[#667781] dark:text-[#8696A0]">
                  Please provide your name and an optional profile photo.
                </p>

                <div className="flex flex-col items-center gap-4">
                  <Avatar
                    src={selectedAvatar}
                    name={nameInput || 'User'}
                    size="xl"
                    color="#008069"
                  />
                  <div className="flex items-center gap-2.5">
                    {[ASSET_IMAGES.user, ASSET_IMAGES.maya, ASSET_IMAGES.david, ASSET_IMAGES.elena].map(
                      (url, idx) => (
                        <button
                          key={url}
                          onClick={() => setSelectedAvatar(url)}
                          aria-label={`Choose avatar ${idx + 1}`}
                          className={`rounded-full p-0.5 transition-all ${
                            selectedAvatar === url
                              ? 'ring-2 ring-[#00A884] scale-105'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={url}
                            alt={`Avatar option ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="max-w-[300px] mx-auto text-left">
                  <div className="flex items-center justify-between text-xs text-[#667781] dark:text-[#8696A0] mb-1">
                    <span>Your name</span>
                    <span className="tabular-nums">{25 - nameInput.length}</span>
                  </div>
                  <input
                    type="text"
                    maxLength={25}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Type your name here"
                    className="w-full bg-transparent border-b-2 border-[#008069] dark:border-[#00A884] pb-2 text-[15px] font-medium text-[#111B21] dark:text-[#E9EDEF] placeholder:text-[#8696A0] focus:outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleFinish}
                className="w-full min-h-[48px] rounded-full bg-[#008069] hover:bg-[#006B58] dark:bg-[#00A884] dark:hover:bg-[#06CF9C] text-white dark:text-[#111B21] text-sm font-semibold transition-colors active:scale-[0.98] mt-8"
              >
                Open Chats
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
