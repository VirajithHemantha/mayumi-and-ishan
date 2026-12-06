/**
 * Mayumi & Ishan – Wedding RSVP + Wishes → Google Sheets
 *
 * Spreadsheet: https://docs.google.com/spreadsheets/d/1Q-xoO4QBGmKq9wDXzZ3gnDF199Z0ts6GuZMcHstYhGI
 *
 * Creates two tabs automatically ("RSVP" and "Wishes") with styled header rows,
 * and repairs the header row if it is missing or changed.
 */

const SPREADSHEET_ID = '1Q-xoO4QBGmKq9wDXzZ3gnDF199Z0ts6GuZMcHstYhGI';
const TIMEZONE = 'Asia/Colombo';

const SHEETS = {
  rsvp: {
    name: 'RSVP',
    color: '#2f6aa3',
    headers: ['Timestamp', 'Guest Name', 'Attending', 'Guest Count', 'Message', 'Invited As', 'Invitation Link', 'Submitted At (ISO)'],
    widths: [170, 200, 100, 110, 320, 200, 280, 200],
    row: function (p) {
      return [
        now_(),
        clean_(p.name, 100),
        clean_(p.attending, 10),
        toNumber_(p.guestCount),
        clean_(p.message, 500),
        clean_(p.invitedAs, 150),
        clean_(p.pageUrl, 500),
        clean_(p.submittedAt, 40),
      ];
    },
  },
  wishes: {
    name: 'Wishes',
    color: '#C9A54C',
    headers: ['Timestamp', 'Name', 'Wish', 'Invited As', 'Submitted At (ISO)'],
    widths: [170, 200, 420, 200, 200],
    row: function (p) {
      return [
        now_(),
        clean_(p.name, 100),
        clean_(p.wish, 1000),
        clean_(p.invitedAs, 150),
        clean_(p.submittedAt, 40),
      ];
    },
  },
};

/* ------------------------------------------------------------------ */
/* Web app endpoints                                                   */
/* ------------------------------------------------------------------ */

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000); // avoid two submissions writing the same row

    const req = parseRequest_(e);
    const config = SHEETS[req.sheet];
    if (!config) {
      return json_({ ok: false, error: 'Invalid sheet. Use "rsvp" or "wishes".' });
    }

    const sheet = getOrCreateSheet_(config);
    sheet.appendRow(config.row(req.payload));

    return json_({ ok: true, sheet: config.name });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

function doGet(e) {
  const action = String((e && e.parameter && e.parameter.action) || '').toLowerCase();
  if (action === 'health') {
    return json_({ ok: true, service: 'mayumi-ishan-wedding', time: new Date().toISOString() });
  }
  return json_({ ok: true, message: 'POST sheet=rsvp|wishes and payload=<json>' });
}

/**
 * Run this once from the Apps Script editor (select "setup" → Run).
 * It authorises the script and creates both tabs with headers right away.
 */
function setup() {
  Object.keys(SHEETS).forEach(function (key) {
    getOrCreateSheet_(SHEETS[key]);
  });
  Logger.log('RSVP and Wishes sheets are ready.');
}

/* ------------------------------------------------------------------ */
/* Sheet helpers                                                       */
/* ------------------------------------------------------------------ */

function getOrCreateSheet_(config) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  if (ss.getSpreadsheetTimeZone() !== TIMEZONE) {
    ss.setSpreadsheetTimeZone(TIMEZONE);
  }
  let sheet = ss.getSheetByName(config.name);
  if (!sheet) {
    sheet = ss.insertSheet(config.name);
  }
  ensureHeaders_(sheet, config);
  return sheet;
}

function ensureHeaders_(sheet, config) {
  const cols = config.headers.length;
  const current = sheet.getLastRow() > 0
    ? sheet.getRange(1, 1, 1, cols).getValues()[0].map(String)
    : [];

  const matches = current.length === cols && current.every(function (v, i) {
    return v === config.headers[i];
  });
  if (matches) return;

  // Sheet has data but no header row → push the data down one row
  if (sheet.getLastRow() > 0 && current[0] !== config.headers[0]) {
    sheet.insertRowBefore(1);
  }

  const header = sheet.getRange(1, 1, 1, cols);
  header
    .setValues([config.headers])
    .setFontWeight('bold')
    .setFontColor('#ffffff')
    .setBackground(config.color)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 32);
  sheet.setFrozenRows(1);

  config.widths.forEach(function (w, i) {
    sheet.setColumnWidth(i + 1, w);
  });

  // Readable formatting for the data area
  const maxRows = sheet.getMaxRows();
  if (maxRows > 1) {
    sheet.getRange(2, 1, maxRows - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange(2, 1, maxRows - 1, cols).setVerticalAlignment('top').setWrap(true);
  }
  sheet.setTabColor(config.color);
}

/* ------------------------------------------------------------------ */
/* Utilities                                                           */
/* ------------------------------------------------------------------ */

function parseRequest_(e) {
  const params = (e && e.parameter) || {};
  let sheet = String(params.sheet || '').toLowerCase();
  let payload = {};

  if (params.payload) {
    payload = JSON.parse(params.payload);
  } else if (e && e.postData && e.postData.type === 'application/json') {
    // Also accept a raw JSON body: { "sheet": "rsvp", "payload": { ... } }
    const body = JSON.parse(e.postData.contents || '{}');
    sheet = String(body.sheet || sheet).toLowerCase();
    payload = body.payload || {};
  }

  if (sheet === 'wish') sheet = 'wishes';
  return { sheet: sheet, payload: payload || {} };
}

function now_() {
  // Real Date object so the sheet can sort/filter it (shown in TIMEZONE)
  return new Date();
}

function clean_(value, maxLen) {
  if (value === null || value === undefined) return '';
  let s = String(value).trim();
  if (maxLen && s.length > maxLen) s = s.slice(0, maxLen);
  // Stop spreadsheet formula injection (=, +, -, @ at the start of a cell)
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function toNumber_(value) {
  const n = parseInt(value, 10);
  return isNaN(n) ? 0 : n;
}

function json_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
