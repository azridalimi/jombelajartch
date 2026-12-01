/**
 * jombelajartch · email reminders (Google Apps Script)
 * Standalone Apps Script project linked to the subscribers Google Sheet (SHEET_ID).
 * Run setup() once, then Deploy → Web app (Execute as: Me, Access: Anyone).
 * Stores subscribers in the "Subscribers" sheet. Never asks for or stores passwords.
 */
const SITE = 'https://azridalimi.github.io/jombelajartch/';
const TZ = 'Asia/Kuala_Lumpur';
const SHEET = 'Subscribers';
// The Google Sheet that stores subscribers (works for a standalone or a sheet-bound script)
const SHEET_ID = '1vVwxa5I2BzuJMmUDBw5FC1RLf2rVbyqMaV2bteyl61c';
const book = () => SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActive();
const HEAD = ['Masa', 'Username/ID', 'Nama', 'Email', 'Subjek', 'Bahasa', 'Status', 'Token', 'Pengesahan dihantar'];

function setup() {
  const ss = book();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) sh = ss.insertSheet(SHEET);
  sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
  sh.setFrozenRows(1);
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dailyDigest').timeBased().everyDays(1).atHour(8).inTimezone(TZ).create();
  // mark everything that exists today as already seen, so only truly new tasks are announced
  PropertiesService.getScriptProperties().setProperty('seen', JSON.stringify(loadItems().map(x => x.id)));
}

/* ---------- web endpoints ---------- */
function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents || '{}');
    if (b.action === 'subscribe') subscribe(b);
  } catch (err) { console.error(err); }
  return ContentService.createTextOutput('ok');
}

function doGet(e) {
  const a = e.parameter.a, t = e.parameter.t;
  const sh = sheet(), row = findRow(sh, 8, t);
  if (!t || !row) return page('Pautan tidak sah atau sudah tamat.', 'This link is invalid or has expired.');
  const r = sh.getRange(row, 1, 1, HEAD.length).getValues()[0];
  if (a === 'confirm') {
    sh.getRange(row, 7).setValue('active');
    welcome(rowObj(r));
    return HtmlService.createHtmlOutput(`<meta http-equiv="refresh" content="0;url=${SITE}?sub=ok"><p>OK</p>`);
  }
  if (a === 'unsub') {
    sh.getRange(row, 7).setValue('unsubscribed');
    return page('Anda telah berhenti langgan. Tiada lagi email akan dihantar.', 'You have unsubscribed. No more emails will be sent.');
  }
  return page('Tindakan tidak dikenali.', 'Unknown action.');
}

/* ---------- subscribe flow ---------- */
function subscribe(b) {
  const email = String(b.email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return;
  const subs = (b.subs || []).map(String).filter(s => /^[A-Z]{4}\d{4}(-\d{1,3})?$/.test(s)).slice(0, 20).join(',');
  const sh = sheet();
  let row = findRow(sh, 4, email);
  const now = new Date();
  if (row) {
    const last = sh.getRange(row, 9).getValue();
    sh.getRange(row, 2, 1, 5).setValues([[String(b.id || '').slice(0, 60), String(b.name || '').slice(0, 40), email, subs, b.lang === 'en' ? 'en' : 'ms']]);
    if (sh.getRange(row, 7).getValue() === 'active') return;          // already confirmed: just update subjects
    if (last && now - new Date(last) < 10 * 60 * 1000) return;          // avoid repeat emails within 10 minutes
  } else {
    sh.appendRow([now, String(b.id || '').slice(0, 60), String(b.name || '').slice(0, 40), email, subs, b.lang === 'en' ? 'en' : 'ms', 'pending', Utilities.getUuid(), '']);
    row = sh.getLastRow();
  }
  const r = rowObj(sh.getRange(row, 1, 1, HEAD.length).getValues()[0]);
  const url = ScriptApp.getService().getUrl() + '?a=confirm&t=' + r.token;
  send(r, r.lang === 'en' ? 'Confirm your jombelajartch reminders' : 'Sahkan peringatan jombelajartch',
    r.lang === 'en'
      ? `<p>Hi ${esc(r.name || r.id)},</p><p>Someone (hopefully you) asked to get task and exam reminders from jombelajartch at this address.</p><p>${btn(url, 'Confirm reminders')}</p><p style="color:#666">If this wasn't you, ignore this email and nothing will be sent.</p>`
      : `<p>Hai ${esc(r.name || r.id)},</p><p>Seseorang (harapnya anda) minta peringatan tugasan dan exam dari jombelajartch ke alamat ini.</p><p>${btn(url, 'Sahkan peringatan')}</p><p style="color:#666">Jika bukan anda, abaikan email ini dan tiada apa akan dihantar.</p>`, false);
  sh.getRange(row, 9).setValue(now);
}

function welcome(r) {
  const items = loadItems().filter(x => mine(r, x) && x.d && x.d > new Date()).sort((a, b) => a.d - b.d).slice(0, 8);
  const en = r.lang === 'en';
  send(r, en ? 'Welcome to jombelajartch reminders' : 'Selamat datang ke peringatan jombelajartch',
    `<p>${en ? 'You are all set' : 'Langganan disahkan'}, ${esc(r.name || r.id)}! ${en ? 'Here is what is coming up:' : 'Ini yang akan datang:'}</p>${table(items, en)}<p>${btn(SITE, en ? 'Open jombelajartch' : 'Buka jombelajartch')}</p>`, true);
}

/* ---------- daily digest (trigger, 8am Malaysia time) ---------- */
function dailyDigest() {
  const props = PropertiesService.getScriptProperties();
  const seen = new Set(JSON.parse(props.getProperty('seen') || '[]'));
  const all = loadItems(), now = new Date();
  const dayDiff = d => Math.round((day(d) - day(now)) / 864e5);
  const fresh = all.filter(x => !seen.has(x.id) && x.d && x.d > now);
  const rows = sheet().getDataRange().getValues().slice(1).map(rowObj).filter(r => r.status === 'active');
  rows.forEach(r => {
    const en = r.lang === 'en';
    const mineItems = all.filter(x => mine(r, x) && x.d && x.d > now);
    const soon = mineItems.filter(x => x.type === 'exam' ? [1, 3, 7].includes(dayDiff(x.d)) : [1, 3].includes(dayDiff(x.d)));
    const neu = fresh.filter(x => mine(r, x) && !soon.includes(x));
    if (!soon.length && !neu.length) return;
    if (MailApp.getRemainingDailyQuota() < 1) return;
    let html = `<p>${en ? 'Good morning' : 'Selamat pagi'}, ${esc(r.name || r.id)}!</p>`;
    if (soon.length) html += `<h3 style="font-family:Arial">${en ? 'Coming up' : 'Akan datang'}</h3>` + table(soon, en);
    if (neu.length) html += `<h3 style="font-family:Arial">${en ? 'New on eLearning' : 'Baru di eLearning'}</h3>` + table(neu, en);
    html += `<p>${btn(SITE + '#tugasan', en ? 'See all tasks' : 'Lihat semua tugasan')}</p>`;
    const first = soon[0] || neu[0];
    send(r, `${first.s}: ${first.title} · ${rel(first.d, en)}`, html, true);
  });
  all.forEach(x => seen.add(x.id));
  props.setProperty('seen', JSON.stringify([...seen].slice(-2000)));
}

/* ---------- helpers ---------- */
function loadItems() {
  const get = u => { try { return JSON.parse(UrlFetchApp.fetch(SITE + u + '?t=' + Date.now(), { muteHttpExceptions: true }).getContentText()); } catch (e) { return {}; } };
  const J = get('data/jadual.json'), E = get('data/elearning.json');
  const key = x => (x.s + x.title).toLowerCase().replace(/[^a-z0-9]/g, '') + String(x.start || '').slice(0, 10);
  const have = new Set((J.items || []).map(key));
  const sec = {}; (J.subjects || []).forEach(s => sec[s.code] = s.sec);
  return [...(J.items || []), ...(E.items || []).filter(x => !have.has(key(x)))]
    .filter(x => x.status !== 'done')
    .map(x => Object.assign({}, x, { d: x.start ? new Date(x.start) : null, sec: sec[x.s] }));
}
function mine(r, x) { return !r.subs.length || r.subs.some(s => { const [c, sec] = s.split('-'); return c === x.s && (!sec || !x.sec || +sec === +x.sec); }); }
function sheet() { return book().getSheetByName(SHEET); }
function findRow(sh, col, val) {
  if (!val) return 0;
  const v = sh.getRange(2, col, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][0]).toLowerCase() === String(val).toLowerCase()) return i + 2;
  return 0;
}
function rowObj(r) { return { id: r[1], name: r[2], email: r[3], subs: String(r[4] || '').split(',').filter(Boolean), lang: r[5], status: r[6], token: r[7] }; }
function day(d) { return new Date(Utilities.formatDate(d, TZ, 'yyyy-MM-dd') + 'T00:00:00+08:00'); }
function rel(d, en) { const n = Math.round((day(d) - day(new Date())) / 864e5); return n <= 0 ? (en ? 'today' : 'hari ini') : n === 1 ? (en ? 'tomorrow' : 'esok') : (en ? `in ${n} days` : `${n} hari lagi`); }
function esc(s) { return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function btn(url, label) { return `<a href="${url}" style="display:inline-block;background:#166AEA;color:#fff;text-decoration:none;padding:12px 24px;border-radius:999px;font-family:Arial;font-weight:bold">${esc(label)}</a>`; }
function table(items, en) {
  if (!items.length) return `<p style="color:#666">${en ? 'Nothing scheduled.' : 'Tiada apa-apa dijadualkan.'}</p>`;
  return '<table style="border-collapse:collapse;font-family:Arial;font-size:14px">' + items.map(x =>
    `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #eee;white-space:nowrap"><b>${esc(x.s)}${x.sec ? '-' + x.sec : ''}</b></td><td style="padding:8px 12px 8px 0;border-bottom:1px solid #eee">${esc(x.title)}${x.venue ? '<br><span style="color:#666">' + esc(x.venue) + '</span>' : ''}</td><td style="padding:8px 0;border-bottom:1px solid #eee;white-space:nowrap">${Utilities.formatDate(x.d, TZ, 'd MMM, h:mm a')}<br><b style="color:#166AEA">${rel(x.d, en)}</b></td></tr>`).join('') + '</table>';
}
function send(r, subject, body, withUnsub) {
  const unsub = ScriptApp.getService().getUrl() + '?a=unsub&t=' + r.token;
  const foot = withUnsub ? `<p style="color:#888;font-size:12px;margin-top:24px">jombelajartch · <a href="${unsub}" style="color:#888">${r.lang === 'en' ? 'Unsubscribe' : 'Berhenti langgan'}</a></p>` : '';
  MailApp.sendEmail({ to: r.email, subject, name: 'jombelajartch', htmlBody: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#000;max-width:560px">${body}${foot}</div>` });
}
function page(ms, en) { return HtmlService.createHtmlOutput(`<div style="font-family:Arial;max-width:480px;margin:60px auto;text-align:center"><h2>jombelajartch</h2><p>${ms}</p><p style="color:#666">${en}</p><p><a href="${SITE}">${SITE}</a></p></div>`); }
