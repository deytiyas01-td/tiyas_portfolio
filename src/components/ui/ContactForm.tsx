import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send, MessageSquare } from 'lucide-react';
import { CONTACT_CONFIG } from '../../config/portfolioLinks';
import { COUNTRY_CODES } from '../../data/portfolioData';
import { soundEngine } from '../../audio/soundEngine';
import { getDisclosedDeviceInfo } from '../../utils/deviceInfo';

const MAX_MESSAGE_LEN = 1000;

interface FormErrors {
  fullName?: string;
  email?: string;
  countryCode?: string;
  phone?: string;
  designation?: string;
  message?: string;
}

interface ContactFormProps {
  initialName?: string;
}

export function ContactForm({ initialName = '' }: ContactFormProps) {
  const [fullName, setFullName] = useState(initialName);
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState(CONTACT_CONFIG.defaultCountryCode);
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedState, setSubmittedState] = useState<{
    whatsappUrl: string;
    savedToBackend: boolean;
  } | null>(null);

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (fullName.trim().length < 2) e.fullName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      e.email = 'Please enter a valid email address.';
    }
    if (!countryCode.trim()) e.countryCode = 'Country code is required.';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      e.phone = 'Enter a valid phone number (7–15 digits).';
    }
    if (designation.trim().length < 2) e.designation = 'Please enter your designation / role.';
    if (message.trim().length < 5) e.message = 'Please enter a message (at least 5 characters).';
    if (message.length > MAX_MESSAGE_LEN) {
      e.message = `Message must not exceed ${MAX_MESSAGE_LEN} characters.`;
    }
    return e;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    const deviceInfo = getDisclosedDeviceInfo();

    const payload = {
      fullName: fullName.trim(),
      email: email.trim(),
      countryCode: countryCode.trim(),
      phone: phone.trim(),
      designation: designation.trim(),
      message: message.trim(),
      ...deviceInfo,
    };

    // Prepare official WhatsApp click-to-chat URL
    const formattedText = [
      `Hello Tiyas,`,
      ``,
      `*New Inquiry via TIYAS LAB*`,
      `• *Name:* ${payload.fullName}`,
      `• *Email:* ${payload.email}`,
      `• *Phone:* ${payload.countryCode} ${payload.phone}`,
      `• *Designation:* ${payload.designation}`,
      ``,
      `*Message:*`,
      payload.message,
    ].join('\n');

    const whatsappUrl = `https://api.whatsapp.com/send?phone=${CONTACT_CONFIG.whatsappNumber}&text=${encodeURIComponent(formattedText)}`;

    // Open WhatsApp SYNCHRONOUSLY inside the submit gesture so popup blockers do NOT block it!
    const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    // Save submission to permanent Neon backend concurrently with keepalive (non-blocking)
    let savedToBackend = false;
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      });
      if (res.ok) {
        savedToBackend = true;
      }
    } catch {
      // Safe fallback if request fails
    }

    soundEngine.playContactConfirm();
    setSubmitting(false);
    setSubmittedState({ whatsappUrl, savedToBackend });

    // If popup was still blocked by a strict browser setting, keep the confirmation card's direct button prominent
    if (!popup) {
      // Confirmation UI displays a bright one-click "OPEN WHATSAPP" link
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Left contact info card */}
      <div className="lg:col-span-2 space-y-4">
        <div className="p-5 border border-cyan-400/35 bg-slate-900/60 space-y-4">
          <h3 className="font-display text-sm tracking-[0.2em] text-amber-300 uppercase">
            CONNECT WITH TIYAS
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Use this secure communication interface to reach out for AI/ML collaborations, internships,
            software development projects, or research opportunities.
          </p>

          <div className="space-y-3 pt-2 text-xs font-mono-tech text-slate-200">
            <a
              href={`mailto:${CONTACT_CONFIG.email}`}
              className="flex items-center gap-3 p-2.5 border border-cyan-500/25 bg-cyan-500/5 hover:bg-cyan-500/15 transition-colors"
            >
              <Mail className="w-4 h-4 text-cyan-300 shrink-0" />
              <span className="truncate">{CONTACT_CONFIG.email}</span>
            </a>
            <div className="flex items-center gap-3 p-2.5 border border-amber-500/25 bg-amber-500/5">
              <Phone className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{CONTACT_CONFIG.phoneDisplay} (WhatsApp)</span>
            </div>
            <div className="flex items-start gap-3 p-2.5 border border-slate-700/80 bg-slate-950/50">
              <MapPin className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{CONTACT_CONFIG.location}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-700/60 text-[11px] text-slate-400 leading-relaxed">
            <span className="text-cyan-300 font-semibold">Privacy Notice:</span> Form submissions record
            server-generated date/time and basic browser-disclosed metadata (category, browser, OS).
            No covert device fingerprinting is used. Submitting prepares a WhatsApp message — you press
            Send manually inside WhatsApp.
          </div>
        </div>
      </div>

      {/* Right interactive form */}
      <div className="lg:col-span-3">
        {submittedState ? (
          <div className="p-6 border border-emerald-400/50 bg-emerald-950/25 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h3 className="font-display text-xl font-bold tracking-[0.18em] text-white">
              YOUR MESSAGE IS READY
            </h3>
            <p className="text-sm text-slate-200 max-w-md mx-auto leading-relaxed">
              WhatsApp has opened with your prepared message. Please press{' '}
              <span className="text-amber-300 font-semibold">SEND</span> inside WhatsApp to complete
              the process. This does not automatically deliver the message.
            </p>
            <p className="text-[11px] font-mono-tech text-slate-400">
              {submittedState.savedToBackend
                ? '✓ Submission logged securely in the backend database.'
                : 'ℹ Prepared for WhatsApp (start `npm run server` to enable local database logging).'}
            </p>
            <div className="flex flex-wrap gap-3 justify-center pt-2">
              <a
                href={submittedState.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400 text-emerald-200 font-display text-xs tracking-[0.16em] uppercase inline-flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                OPEN WHATSAPP AGAIN
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmittedState(null);
                  setFullName('');
                  setEmail('');
                  setPhone('');
                  setDesignation('');
                  setMessage('');
                }}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-600 text-slate-200 font-display text-xs tracking-[0.16em] uppercase cursor-pointer"
              >
                NEW MESSAGE
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-cyan-300 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-cyan-500/35 focus:border-cyan-300 focus:outline-none text-sm text-white transition-colors"
                />
                {errors.fullName && (
                  <p className="mt-1 text-[11px] text-rose-400">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-cyan-300 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-cyan-500/35 focus:border-cyan-300 focus:outline-none text-sm text-white transition-colors"
                />
                {errors.email && (
                  <p className="mt-1 text-[11px] text-rose-400">{errors.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-cyan-300 mb-1.5">
                  Country Code *
                </label>
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-950/90 border border-cyan-500/35 focus:border-cyan-300 focus:outline-none text-sm text-white"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
                {errors.countryCode && (
                  <p className="mt-1 text-[11px] text-rose-400">{errors.countryCode}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-cyan-300 mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-cyan-500/35 focus:border-cyan-300 focus:outline-none text-sm text-white transition-colors"
                />
                {errors.phone && (
                  <p className="mt-1 text-[11px] text-rose-400">{errors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-cyan-300 mb-1.5">
                Designation *
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Recruiter, Software Engineer, Researcher, Founder"
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-cyan-500/35 focus:border-cyan-300 focus:outline-none text-sm text-white transition-colors"
              />
              {errors.designation && (
                <p className="mt-1 text-[11px] text-rose-400">{errors.designation}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-mono-tech uppercase tracking-widest text-cyan-300">
                  Message *
                </label>
                <span className="text-[10px] font-mono-tech text-slate-400">
                  {message.length} / {MAX_MESSAGE_LEN}
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={MAX_MESSAGE_LEN}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message for Tiyas Dey..."
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-cyan-500/35 focus:border-cyan-300 focus:outline-none text-sm text-white resize-none transition-colors"
              />
              {errors.message && (
                <p className="mt-1 text-[11px] text-rose-400">{errors.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-cyan-500/25 to-amber-500/25 hover:from-cyan-500/40 hover:to-amber-500/40 border border-cyan-400 text-white font-display text-xs font-bold tracking-[0.22em] uppercase transition-all cursor-pointer flex items-center justify-center gap-2 neon-cyan-glow disabled:opacity-50"
            >
              <Send className="w-4 h-4 text-amber-300" />
              {submitting ? 'PREPARING...' : 'SEND MESSAGE'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
