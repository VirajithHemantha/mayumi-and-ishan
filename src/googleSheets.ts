type SheetName = 'rsvp' | 'wishes';

type SheetPayload = Record<string, string | number>;

/**
 * Google Apps Script web app URL (ends with /exec).
 * Deploy google-apps-script/code.gs, then either paste the URL below
 * or set VITE_GOOGLE_SCRIPT_URL in .env / Vercel environment variables.
 */
const FALLBACK_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwrFHgPkEL4c8Nt92aBTcq5D0JGZtnxYwBtZRKQTzRcIL7sIm9DE3vMveI8VaDLWyOblw/exec';

const GOOGLE_SCRIPT_URL: string =
  ((import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_GOOGLE_SCRIPT_URL || '').trim() ||
  FALLBACK_SCRIPT_URL;

export async function submitToGoogleSheet(sheet: SheetName, payload: SheetPayload): Promise<void> {
  if (!GOOGLE_SCRIPT_URL) {
    throw new Error('Missing Google Apps Script URL (VITE_GOOGLE_SCRIPT_URL)');
  }

  const body = new URLSearchParams();
  body.append('sheet', sheet);
  body.append('payload', JSON.stringify(payload));

  // Apps Script web apps don't send CORS headers; no-cors still delivers the
  // request, but the response is opaque to the browser.
  await fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: body.toString(),
  });
}
