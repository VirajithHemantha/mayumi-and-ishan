import React, { useEffect, useState } from 'react';
import { Check, FileText, Link as LinkIcon, Sparkles } from 'lucide-react';
import { PREFIXES, WEDDING, getDisplayName, type Prefix } from '../config';

interface Generated {
  displayName: string;
  link: string;
  message: string;
}

function buildLink(prefix: Prefix, name: string): string {
  const cleanName = name.trim().replace(/\s+/g, ' ');
  const base = window.location.origin;
  // "Dear" adds nothing to the display name, so it needs no query parameter
  const query = prefix === 'Dear' ? '' : `?prefix=${encodeURIComponent(prefix)}`;
  return `${base}/${encodeURIComponent(cleanName)}${query}`;
}

function buildMessage(displayName: string, link: string): string {
  return `Dear ${displayName} ❤️

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${WEDDING.groomName} & ${WEDDING.brideName}`;
}

const fieldClass =
  'w-full h-12 px-4 rounded-xl border border-[#5b9bd5]/40 bg-white text-[#1b3f66] focus:border-[#2f6aa3] focus:ring-2 focus:ring-[#5b9bd5]/30 outline-none transition-all';
const labelClass = 'block text-xs font-semibold text-[#2f6aa3] uppercase tracking-[0.2em] mb-2';

export const Admin: React.FC = () => {
  const [prefix, setPrefix] = useState<Prefix>('Mr.');
  const [guestName, setGuestName] = useState('');
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  // Editing the inputs invalidates the last result so a stale link is never copied
  const onPrefixChange = (v: Prefix) => {
    setPrefix(v);
    setGenerated(null);
  };
  const onNameChange = (v: string) => {
    setGuestName(v);
    setGenerated(null);
    setError('');
  };

  const handleGenerate = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!guestName.trim()) {
      setError('Please enter a guest name.');
      return;
    }
    const displayName = getDisplayName(prefix, guestName);
    const link = buildLink(prefix, guestName);
    setGenerated({ displayName, link, message: buildMessage(displayName, link) });
  };

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for browsers / non-HTTPS contexts without the Clipboard API
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setToast(label);
  };

  return (
    <div className="min-h-screen bg-[#eef5fc] text-[#1b3f66] p-4 sm:p-8 md:p-12 font-sans flex items-start sm:items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl p-6 sm:p-10 border border-[#5b9bd5]/30">
        <div className="text-center mb-8">
          <p className="font-names text-4xl sm:text-5xl text-[#2f6aa3]">
            {WEDDING.brideName} &amp; {WEDDING.groomName}
          </p>
          <h1 className="mt-2 text-xs sm:text-sm uppercase tracking-[0.3em] text-[#5b9bd5]">Invitation Link Generator</h1>
        </div>

        <form onSubmit={handleGenerate} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="prefix" className={labelClass}>Select Prefix</label>
              <select
                id="prefix"
                value={prefix}
                onChange={(e) => onPrefixChange(e.target.value as Prefix)}
                className={fieldClass}
              >
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="guestName" className={labelClass}>Guest Name</label>
              <input
                id="guestName"
                type="text"
                placeholder="e.g. Sanjaya"
                value={guestName}
                onChange={(e) => onNameChange(e.target.value)}
                className={fieldClass}
                autoComplete="off"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-[#2f6aa3] hover:bg-[#1b3f66] text-white font-semibold tracking-wide transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Generate Link
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#5b9bd5]/20 space-y-5">
          <div>
            <p className={labelClass}>Greeting</p>
            <p className="font-serif text-xl sm:text-2xl min-h-[2rem]">
              {generated ? `Dear ${generated.displayName} ❤️` : <span className="text-[#1b3f66]/30">—</span>}
            </p>
          </div>

          <div>
            <p className={labelClass}>Generated Link</p>
            <div className="p-3 rounded-xl bg-[#eef5fc] border border-[#5b9bd5]/30 text-sm break-all min-h-[3rem]">
              {generated ? (
                <a href={generated.link} target="_blank" rel="noopener noreferrer" className="text-[#2f6aa3] underline underline-offset-2">
                  {generated.link}
                </a>
              ) : (
                <span className="text-[#1b3f66]/40">Click “Generate Link” to create the personalised link.</span>
              )}
            </div>
          </div>

          <div>
            <p className={labelClass}>Message Preview</p>
            <div className="p-4 rounded-xl bg-[#eef5fc] border border-[#5b9bd5]/30 text-sm whitespace-pre-wrap break-words leading-relaxed min-h-[6rem]">
              {generated ? generated.message : <span className="text-[#1b3f66]/40">The WhatsApp message will appear here.</span>}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => generated && copy(generated.link, 'Link copied!')}
              disabled={!generated}
              className="flex-1 h-12 flex items-center justify-center gap-2 rounded-xl border border-[#2f6aa3] text-[#2f6aa3] hover:bg-[#eef5fc] font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
            >
              <LinkIcon className="w-4 h-4" /> Copy Link Only
            </button>
            <button
              type="button"
              onClick={() => generated && copy(generated.message, 'Message copied!')}
              disabled={!generated}
              className="flex-1 h-12 flex items-center justify-center gap-2 rounded-xl bg-[#C9A54C] hover:bg-[#b08d38] text-white font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#C9A54C]"
            >
              <FileText className="w-4 h-4" /> Copy Full Message
            </button>
          </div>
        </div>
      </div>

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 rounded-full bg-[#1b3f66] text-white text-sm shadow-lg transition-all duration-300 ${
          toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <Check className="w-4 h-4" /> {toast}
      </div>
    </div>
  );
};

export default Admin;
