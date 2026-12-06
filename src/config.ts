/**
 * Single source of truth for this invitation.
 * The website, the /admin link generator and the WhatsApp message all read from here.
 */
export const WEDDING = {
  brideName: 'Mayumi',
  groomName: 'Ishan',
  brideParents: 'Mr. & Mrs. Rathnasiri Gamage',
  groomParents: 'Mr. & Mrs. Madhurajeewa Kankanamge',

  // Friday, 29 January 2027 · 08:30 AM – 04:30 PM (Sri Lanka time)
  start: new Date('2027-01-29T08:30:00+05:30'),
  end: new Date('2027-01-29T16:30:00+05:30'),
  weekday: 'Friday',
  day: '29',
  month: 'January',
  year: '2027',
  dateShort: '29 · 01 · 2027',
  dateLong: 'Friday, 29th January 2027',
  startTime: '08:30 AM',
  endTime: '04:30 PM',
  poruwaTime: '09:40 AM',

  venueName: 'Royal Reach Hotel',
  venueCity: 'Embilipitiya',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Royal+Reach+Hotel+Embilipitiya',

  // Shown under the RSVP heading
  rsvpNote: 'At your earliest convenience',

  // Phone buttons under the RSVP heading. Leave tel empty to hide a button.
  contacts: [
    { name: 'Ishan', display: '071 663 4759', tel: '+94716634759' },
    { name: 'Mayumi', display: '071 920 4795', tel: '+94719204795' },
  ],
} as const;

export const COUPLE_NAMES = `${WEDDING.brideName} & ${WEDDING.groomName}`;

/** Prefix options for the /admin link generator. */
export const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Mr. & Mrs.', 'Family', 'Dear'] as const;
export type Prefix = (typeof PREFIXES)[number];

const isPrefix = (p: string | null): p is Prefix => !!p && (PREFIXES as readonly string[]).includes(p);

/**
 * Combines prefix + name into the name shown to the guest.
 * "Dear" is a message-style option: it adds nothing to the display name,
 * so the greeting "Dear {displayName}" never becomes "Dear Dear …".
 */
export function getDisplayName(prefix: string | null, name: string): string {
  const n = name.trim().replace(/\s+/g, ' ');
  if (!n) return '';
  if (!isPrefix(prefix)) return n;
  switch (prefix) {
    case 'Family':
      return `${n} and Family`;
    case 'Dear':
      return n;
    default:
      return `${prefix} ${n}`;
  }
}

/** Reads the guest from a personalised link: /{guestName}?prefix=Mr. */
export function getGuestFromUrl(): string {
  const raw = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (!raw || raw.toLowerCase() === 'admin') return '';
  let name = raw;
  try {
    name = decodeURIComponent(raw);
  } catch {
    // malformed escape: fall back to the raw path
  }
  const prefix = new URLSearchParams(window.location.search).get('prefix');
  return getDisplayName(prefix, name);
}
