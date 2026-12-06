/**
 * RK Vridhi Digital - lead capture + leakage report.
 *
 * LEADS (visitor gave name + number): (1) emailed to Rakesh first, (2) saved in sheet "Leads".
 *   If either step fails, a "LEAD ALERT" email with the full raw lead is sent, so nothing is lost.
 * EVENTS (anonymous funnel steps, no contact data): saved in sheet "Events", never emailed.
 *   assessment_start, assessment_complete, assessment_whatsapp_click, click_whatsapp, click_phone, click_email
 * dailySummary(): emails a daily report: funnel counts vs leads, so any leak is visible.
 * Setup steps: docs/GOOGLE-SHEET-SETUP.md
 */
const NOTIFY_EMAIL = 'rakesh8972@gmail.com';
const SHEET_NAME   = 'Leads';
const EVENTS_NAME  = 'Events';
const HEADERS = ['Timestamp (IST)','Name','WhatsApp','Email','Business','Service','Package','Goal','Budget','Market','Recommended','Fee',
                 'Preferred Date','Preferred Time','Message','Source','Medium','Campaign','Term','Content','Click ID','Referrer','Landing','Page','Contact Method','Status'];
const EVENT_HEADERS = ['Timestamp (IST)','Event','Goal','Budget','Market','Recommended','Name (if typed)','Source','Medium','Campaign','Click ID','Page'];

const clean = v => String(v == null ? '' : v).slice(0, 2000).replace(/^[=+\-@]/, "'$&"); // block formula injection
const cleanPhone = v => String(v == null ? '' : v).replace(/[^\d+\-()\s]/g, '').slice(0, 25);   // digits only, so no formula guard needed
const nowIST = () => new Date();   // real Date; column is formatted + sheet time zone set to IST in getSheet_

function getSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.getRange(1,1,1,headers.length).setFontWeight('bold').setBackground('#C08A31').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.getRange(2,1,sh.getMaxRows()-1,1).setNumberFormat('dd MMM yyyy, hh:mm a');
    if (name === SHEET_NAME) sh.getRange(2,3,sh.getMaxRows()-1,1).setNumberFormat('@');   // WhatsApp column as plain text (keeps +91)
  }
  ss.setSpreadsheetTimeZone('Asia/Kolkata');
  return sh;
}

function doPost(e) {
  const raw = (e && e.postData && e.postData.contents) || '';
  let d = {}, errors = [];
  try { d = JSON.parse(raw); } catch (err) { errors.push('parse: ' + err); }
  if (d.uid) {                                   // drop an accidental repeat of the same submission
    const cache = CacheService.getScriptCache();
    if (cache.get('u' + d.uid)) return ContentService.createTextOutput(JSON.stringify({ ok: true, duplicate: true })).setMimeType(ContentService.MimeType.JSON);
    cache.put('u' + d.uid, '1', 21600);
  }
  if (d.kind === 'event') return handleEvent_(d, raw);
  return handleLead_(d, raw, errors);
}

function handleEvent_(d, raw) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    getSheet_(EVENTS_NAME, EVENT_HEADERS).appendRow([nowIST(), clean(d.event), clean(d.goal), clean(d.budget), clean(d.market), clean(d.recommended),
      clean(d.name), clean(d.source), clean(d.medium), clean(d.campaign), clean(d.click_id), clean(d.page)]);
  } catch (err) { /* events are best-effort */ }
  finally { try { lock.releaseLock(); } catch (x) {} }
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}

function handleLead_(d, raw, errors) {
  let emailOk = false, sheetOk = false;

  // 1) EMAIL FIRST - the inbox copy never depends on the sheet
  try {
    const body =
      'New lead\n\n' +
      'Name: ' + clean(d.name) + '\nWhatsApp: ' + cleanPhone(d.whatsapp) + (d.email ? '\nEmail: ' + clean(d.email) : '') +
      (d.business ? '\nBusiness: ' + clean(d.business) : '') +
      '\nService: ' + clean(d.service) + (d.package ? '\nPackage: ' + clean(d.package) : '') +
      (d.goal ? '\nNeed: ' + clean(d.goal) + '\nAd budget: ' + clean(d.budget) + '\nMarket: ' + clean(d.market) + '\nSuggested: ' + clean(d.recommended) + ' (' + clean(d.fee) + ')' : '') +
      ((d.date || d.time) ? '\nPreferred: ' + clean(d.date) + ' ' + clean(d.time) : '') +
      '\n\nMessage:\n' + clean(d.message) +
      '\n\nSource: ' + clean(d.source) + (d.campaign ? ' / ' + clean(d.campaign) : '') + (d.medium ? ' / ' + clean(d.medium) : '') +
      '\nPage: ' + clean(d.page) + '\nLanding: ' + clean(d.landing) +
      '\n\nWhatsApp them: https://wa.me/' + String(d.whatsapp || '').replace(/\D/g, '');
    const opts = { to: NOTIFY_EMAIL, subject: 'New Lead: ' + clean(d.name) + ' - ' + clean(d.service), body: body };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email || ''))) opts.replyTo = String(d.email);
    MailApp.sendEmail(opts);
    emailOk = true;
  } catch (err) { errors.push('email: ' + err); }

  // 2) SHEET
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    getSheet_(SHEET_NAME, HEADERS).appendRow([nowIST(), clean(d.name), cleanPhone(d.whatsapp), clean(d.email), clean(d.business), clean(d.service), clean(d.package),
      clean(d.goal), clean(d.budget), clean(d.market), clean(d.recommended), clean(d.fee),
      clean(d.date), clean(d.time), clean(d.message), clean(d.source), clean(d.medium), clean(d.campaign), clean(d.term),
      clean(d.content), clean(d.click_id), clean(d.referrer), clean(d.landing), clean(d.page), clean(d.contact_method), 'New']);
    sheetOk = true;
  } catch (err) { errors.push('sheet: ' + err); }
  finally { try { lock.releaseLock(); } catch (x) {} }

  // 3) BACKUP ALERT if anything failed - full raw lead included
  if (!emailOk || !sheetOk) {
    try {
      MailApp.sendEmail({ to: NOTIFY_EMAIL, subject: 'LEAD ALERT: save problem (' + (emailOk ? 'email ok' : 'email FAILED') + ', ' + (sheetOk ? 'sheet ok' : 'sheet FAILED') + ')',
                          body: 'Errors:\n' + errors.join('\n') + '\n\nRAW LEAD:\n' + raw });
    } catch (x) { /* nothing more possible */ }
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: emailOk || sheetOk, email: emailOk, sheet: sheetOk })).setMimeType(ContentService.MimeType.JSON);
}

function doGet() { return ContentService.createTextOutput('RK Vridhi lead endpoint is live.'); }

/** Daily leakage report. Add a time-driven trigger once (Triggers > Add trigger > dailySummary > Day timer). */
function dailySummary() {
  const since = Date.now() - 24 * 3600 * 1000;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const count = (name, col) => {
    const sh = ss.getSheetByName(name); const out = {};
    if (!sh || sh.getLastRow() < 2) return out;
    const rows = sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues();
    rows.forEach(r => { const t = (r[0] instanceof Date) ? r[0].getTime() : NaN; if (!isNaN(t) && t >= since) { const k = r[col] || '-'; out[k] = (out[k] || 0) + 1; } });
    return out;
  };
  const ev = count(EVENTS_NAME, 1), leads = count(SHEET_NAME, 15);
  const n = o => Object.keys(o).reduce((a, k) => a + o[k], 0);
  const body = 'Last 24 hours\n\nFUNNEL (anonymous events)\n' +
    Object.keys(ev).map(k => '  ' + k + ': ' + ev[k]).join('\n') +
    '\n\nLEADS received (name + number): ' + n(leads) + '\nBy source: ' + (Object.keys(leads).map(k => k + '=' + leads[k]).join(', ') || 'none') +
    '\n\nHow to read it:\n- assessment_complete much higher than leads = people see the result but do not share details.\n' +
    '- click_whatsapp higher than WhatsApp messages you actually received = people open WhatsApp but do not press Send.\n' +
    '- 0 events but ad clicks in Google/Meta = tracking or page problem.\n\nSheet: ' + ss.getUrl();
  MailApp.sendEmail({ to: NOTIFY_EMAIL, subject: 'Daily lead report', body: body });
}

// Run once manually from the editor to authorise Sheets + Gmail permissions. Check: 1 row in "Leads" + 1 email + 1 row in "Events".
function testLead() {
  doPost({postData:{contents:JSON.stringify({name:'Test Lead',whatsapp:'+91 00000 00000',email:'test@example.com',business:'Test Co',service:'Test',message:'Test submission',source:'test',page:'manual test'})}});
  doPost({postData:{contents:JSON.stringify({kind:'event',event:'test_event',source:'test',page:'manual test'})}});
}
