// Καταγραφή συμπεριφορών: κοινή βάση (D1). Ρόλοι: διαχειριστής (admin) και εκπαιδευτικός (teacher).
// Κλειδιά: αποθηκεύονται μόνο σε κατακερματισμένη μορφή (SHA-256). Οι καταγραφές σβήνονται αυτόματα μετά από ~400 ημέρες.
const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rnd = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => A[x % A.length]).join('');
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const CODE = /^[A-Z2-9]{4}$/;
const str = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u0008\u000b-\u001f<>]/g, ' ').trim().slice(0, n);
const list = (x, n, m, len) => (Array.isArray(x) ? x : []).map((s) => str(s, len)).filter(Boolean).slice(0, m).filter((v, i, a) => a.indexOf(v) === i).slice(0, n);

const PER = [['07:45', '08:25', '1η περίοδος'], ['08:25', '09:05', '2η περίοδος'], ['09:05', '09:25', 'Διάλειμμα'], ['09:25', '10:05', '3η περίοδος'], ['10:05', '10:45', '4η περίοδος'], ['10:45', '10:55', 'Διάλειμμα'], ['10:55', '11:35', '5η περίοδος'], ['11:35', '12:15', '6η περίοδος'], ['12:15', '12:25', 'Διάλειμμα'], ['12:25', '13:05', '7η περίοδος'], ['13:05', '13:45', 'Σίτιση'], ['13:45', '14:25', '8η περίοδος'], ['14:25', '15:05', '9η περίοδος'], ['15:05', '15:20', 'Διάλειμμα'], ['15:20', '16:00', '10η περίοδος']];
export const DEFAULT_CFG = {
  periods: PER.map((p) => p[0] + '-' + p[1] + ' ' + p[2]),
  groups: [
    { n: 'Α΄-Β΄', classes: ['Α΄', 'Β΄', 'Α΄-Β΄'], students: [] },
    { n: 'Γ΄-Δ΄', classes: ['Γ΄', 'Δ΄', 'Γ΄-Δ΄'], students: [] },
    { n: 'Ε΄-Στ΄', classes: ['Ε΄', 'Στ΄', 'Ε΄-Στ΄'], students: [] },
  ],
  places: ['Αίθουσα διδασκαλίας', 'Αυλή', 'Εστιατόριο', 'Τουαλέτες'],
  kinds: ['Λεκτική βία', 'Σωματική βία', 'Άρνηση συμμόρφωσης σε κανόνες', 'Εκφοβισμός', 'Καταστροφή περιουσίας', 'Παράβαση κανονισμών', 'Ακατάλληλο λεξιλόγιο'],
  levels: ['Ήπια', 'Σοβαρή'],
  actions: ['Παρατήρηση', 'Παρατήρηση ενώπιον γονέα', 'Αγνόηση', 'Αναφορά στον/στην υπεύθυνη εκπαιδευτικό τάξης', 'Πρωτόκολλο σχολικού εκφοβισμού', 'Διαμεσολάβηση', 'Στέρηση δραστηριότητας', 'Αναφορά στη διεύθυνση', 'Μη διαχείριση', 'Ενημέρωση γονέων', 'Έντυπο αναστοχασμού'],
};

function cleanCfg(c) {
  if (!c || typeof c !== 'object') throw new Error('Μη έγκυρες ρυθμίσεις.');
  const out = {
    periods: list(c.periods, 30, 60, 80),
    places: list(c.places, 20, 40, 60),
    kinds: list(c.kinds, 30, 60, 80),
    levels: list(c.levels, 6, 10, 40),
    actions: list(c.actions, 30, 60, 100),
    groups: (Array.isArray(c.groups) ? c.groups : []).slice(0, 12).map((g) => ({ n: str(g && g.n, 40), classes: list(g && g.classes, 12, 20, 30), students: list(g && g.students, 120, 160, 60) })).filter((g) => g.n),
  };
  if (!out.periods.length || !out.places.length || !out.kinds.length || !out.levels.length || !out.actions.length) throw new Error('Κάθε λίστα χρειάζεται τουλάχιστον μία επιλογή.');
  if (!out.groups.length) throw new Error('Χρειάζεται τουλάχιστον μία ομάδα τάξεων.');
  return out;
}
function cleanRec(r) {
  if (!r || typeof r !== 'object') throw new Error('Μη έγκυρη καταγραφή.');
  const day = String(r.day || '');
  if (!DAY.test(day)) throw new Error('Μη έγκυρη ημερομηνία.');
  const now = Date.now();
  if (Date.parse(day) > now + 2 * 864e5 || Date.parse(day) < now - 400 * 864e5) throw new Error('Η ημερομηνία είναι εκτός ορίων.');
  const o = {
    day,
    period: str(r.period, 100), cls: str(r.cls, 40),
    students: list(r.students, 25, 25, 60),
    place: str(r.place, 60), placeOther: str(r.placeOther, 100),
    text: str(r.text, 2000),
    kinds: list(r.kinds, 12, 12, 80), kindOther: str(r.kindOther, 100),
    level: str(r.level, 40),
    actions: list(r.actions, 15, 15, 100), actionOther: str(r.actionOther, 100),
  };
  if (!o.period || !o.cls || !o.students.length || !o.place || !o.text || !o.kinds.length || !o.level || !o.actions.length) throw new Error('Συμπλήρωσε όλα τα πεδία με *.');
  return o;
}

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS beh_school(code TEXT PRIMARY KEY, name TEXT NOT NULL, akh TEXT NOT NULL, cfg TEXT NOT NULL, created INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS beh_teacher(school TEXT NOT NULL, tid TEXT NOT NULL, name TEXT NOT NULL, kh TEXT NOT NULL, pos INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(school,tid))',
  'CREATE TABLE IF NOT EXISTS beh_rec(school TEXT NOT NULL, id TEXT NOT NULL, tid TEXT NOT NULL, tn TEXT NOT NULL, day TEXT NOT NULL, ts INTEGER NOT NULL, d TEXT NOT NULL, PRIMARY KEY(school,id))',
  'CREATE INDEX IF NOT EXISTS beh_rec_day ON beh_rec(school,day)',
];
let ready = false;
async function init(env) { if (ready) return; for (const s of SCHEMA) await env.DB.prepare(s).run(); ready = true; }

export async function behApi(env, path, b, ip, h) {
  const { J, sha, now, limited } = h;
  await init(env);
  const op = path.slice('/api/beh/'.length);
  const fail = async (msg, st = 403) => { const t = now(); await env.DB.prepare('INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)').bind(ip, t).run(); await env.DB.prepare('INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)').bind('beh:' + String(b.code || '').toUpperCase().slice(0, 4), t).run(); return J({ error: msg }, st); };

  if (op === 'school/create') {
    if (await limited(env, ip)) return J({ error: 'Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγα λεπτά.' }, 429);
    const name = str(b.name, 80);
    if (name.length < 2) return J({ error: 'Γράψε το όνομα του σχολείου.' }, 400);
    if (!b.consent) return J({ error: 'Χρειάζεται να επιβεβαιώσεις ότι το σχολείο έχει την ευθύνη των δεδομένων.' }, 400);
    await env.DB.prepare('INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)').bind(ip, now()).run();
    const ak = rnd(8);
    for (let i = 0; i < 20; i++) {
      const code = rnd(4);
      try {
        await env.DB.prepare('INSERT INTO beh_school(code,name,akh,cfg,created) VALUES(?,?,?,?,?)').bind(code, name, await sha(ak), JSON.stringify(DEFAULT_CFG), now()).run();
        return J({ ok: true, code, akey: ak });
      } catch (e) {}
    }
    return J({ error: 'Δοκίμασε ξανά.' }, 500);
  }

  const code = String(b.code || '').toUpperCase().trim();
  const key = String(b.key || '').toUpperCase().trim();
  if (!CODE.test(code) || key.length < 6 || key.length > 40) return J({ error: 'Ο κωδικός δεν είναι σωστός.' }, 400);
  if (await limited(env, ip)) return J({ error: 'Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγα λεπτά.' }, 429);
  const lk = await env.DB.prepare('SELECT COUNT(*) c FROM attempts WHERE ip=? AND ts>?').bind('beh:' + code, now() - 600).first();
  if (lk.c >= 30) return J({ error: 'Πολλές λάθος προσπάθειες για αυτό το σχολείο. Δοκίμασε ξανά σε 10 λεπτά.' }, 429);
  const sc = await env.DB.prepare('SELECT name,akh,cfg FROM beh_school WHERE code=?').bind(code).first();
  if (!sc) return fail('Ο κωδικός δεν είναι σωστός.');
  const kh = await sha(key);
  let role = null, me = null;
  if (kh === sc.akh) role = 'admin';
  else {
    const t = await env.DB.prepare('SELECT tid,name FROM beh_teacher WHERE school=? AND kh=?').bind(code, kh).first();
    if (t) { role = 'teacher'; me = { tid: t.tid, name: t.name }; }
  }
  if (!role) return fail('Ο κωδικός δεν είναι σωστός.');
  const cfg = JSON.parse(sc.cfg);
  const recOf = (r) => ({ id: r.id, tid: r.tid, tn: r.tn, ts: r.ts, ...JSON.parse(r.d) });

  if (op === 'get') {
    let teachers = [];
    if (role === 'admin') teachers = (await env.DB.prepare('SELECT tid,name FROM beh_teacher WHERE school=? ORDER BY pos,name').bind(code).all()).results;
    return J({ ok: true, role, me, school: sc.name, cfg, teachers });
  }
  if (op === 'rec/list') {
    const from = String(b.from || ''), to = String(b.to || '');
    if (!DAY.test(from) || !DAY.test(to) || to < from || (Date.parse(to) - Date.parse(from)) / 864e5 > 400) return J({ error: 'Μη έγκυρο διάστημα.' }, 400);
    const r = role === 'admin'
      ? await env.DB.prepare('SELECT id,tid,tn,ts,d FROM beh_rec WHERE school=? AND day>=? AND day<=? ORDER BY day DESC,ts DESC LIMIT 3000').bind(code, from, to).all()
      : await env.DB.prepare('SELECT id,tid,tn,ts,d FROM beh_rec WHERE school=? AND tid=? AND day>=? AND day<=? ORDER BY day DESC,ts DESC LIMIT 1000').bind(code, me.tid, from, to).all();
    return J({ ok: true, recs: r.results.map(recOf) });
  }
  if (op === 'rec/save') {
    let rec;
    try { rec = cleanRec(b.rec); } catch (e) { return J({ error: e.message }, 400); }
    const id = String(b.id || '');
    if (id) {
      const old = await env.DB.prepare('SELECT tid,tn,ts FROM beh_rec WHERE school=? AND id=?').bind(code, id).first();
      if (!old) return J({ error: 'Δεν βρέθηκε η καταγραφή.' }, 404);
      if (role === 'teacher' && (old.tid !== me.tid || now() - old.ts > 7 * 86400)) return J({ error: 'Μπορείς να αλλάξεις μόνο δικές σου καταγραφές των τελευταίων 7 ημερών.' }, 403);
      await env.DB.prepare('UPDATE beh_rec SET day=?,d=? WHERE school=? AND id=?').bind(rec.day, JSON.stringify(rec), code, id).run();
      return J({ ok: true, id });
    }
    const n = await env.DB.prepare('SELECT COUNT(*) c FROM beh_rec WHERE school=?').bind(code).first();
    if (n.c >= 20000) return J({ error: 'Το όριο καταγραφών του σχολείου συμπληρώθηκε.' }, 400);
    const nid = rnd(10);
    const tid = role === 'admin' ? '' : me.tid;
    const tn = role === 'admin' ? str(b.tn, 80) || 'Διεύθυνση' : me.name;
    await env.DB.prepare('INSERT INTO beh_rec(school,id,tid,tn,day,ts,d) VALUES(?,?,?,?,?,?,?)').bind(code, nid, tid, tn, rec.day, now(), JSON.stringify(rec)).run();
    await env.DB.prepare('DELETE FROM beh_rec WHERE school=? AND day<?').bind(code, new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10)).run();
    return J({ ok: true, id: nid });
  }
  if (op === 'rec/delete') {
    const id = String(b.id || '');
    const old = await env.DB.prepare('SELECT tid,ts FROM beh_rec WHERE school=? AND id=?').bind(code, id).first();
    if (!old) return J({ error: 'Δεν βρέθηκε η καταγραφή.' }, 404);
    if (role === 'teacher' && (old.tid !== me.tid || now() - old.ts > 7 * 86400)) return J({ error: 'Μπορείς να σβήσεις μόνο δικές σου καταγραφές των τελευταίων 7 ημερών.' }, 403);
    await env.DB.prepare('DELETE FROM beh_rec WHERE school=? AND id=?').bind(code, id).run();
    return J({ ok: true });
  }

  if (role !== 'admin') return J({ error: 'Αυτή η ενέργεια γίνεται μόνο από τον διαχειριστή.' }, 403);
  if (op === 'cfg/save') {
    try { const c = cleanCfg(b.cfg); await env.DB.prepare('UPDATE beh_school SET cfg=? WHERE code=?').bind(JSON.stringify(c), code).run(); return J({ ok: true, cfg: c }); }
    catch (e) { return J({ error: e.message }, 400); }
  }
  if (op === 'teacher/save') {
    const name = str(b.name, 60);
    if (!name) return J({ error: 'Γράψε το όνομα του εκπαιδευτικού.' }, 400);
    const tid = String(b.tid || '');
    if (tid) {
      const r = await env.DB.prepare('UPDATE beh_teacher SET name=? WHERE school=? AND tid=?').bind(name, code, tid).run();
      if (!r.meta || !r.meta.changes) return J({ error: 'Δεν βρέθηκε ο εκπαιδευτικός.' }, 404);
      return J({ ok: true, tid });
    }
    const n = await env.DB.prepare('SELECT COUNT(*) c FROM beh_teacher WHERE school=?').bind(code).first();
    if (n.c >= 80) return J({ error: 'Έως 80 εκπαιδευτικοί ανά σχολείο.' }, 400);
    const ntid = rnd(6), tk = rnd(6);
    await env.DB.prepare('INSERT INTO beh_teacher(school,tid,name,kh,pos) VALUES(?,?,?,?,?)').bind(code, ntid, name, await sha(tk), n.c).run();
    return J({ ok: true, tid: ntid, tkey: tk });
  }
  if (op === 'teacher/rekey') {
    const tk = rnd(6);
    const r = await env.DB.prepare('UPDATE beh_teacher SET kh=? WHERE school=? AND tid=?').bind(await sha(tk), code, String(b.tid || '')).run();
    if (!r.meta || !r.meta.changes) return J({ error: 'Δεν βρέθηκε ο εκπαιδευτικός.' }, 404);
    return J({ ok: true, tkey: tk });
  }
  if (op === 'teacher/delete') {
    await env.DB.prepare('DELETE FROM beh_teacher WHERE school=? AND tid=?').bind(code, String(b.tid || '')).run();
    return J({ ok: true });
  }
  if (op === 'rec/erase') {
    const s = str(b.student, 60);
    if (!s) return J({ error: 'Γράψε το όνομα του μαθητή.' }, 400);
    const r = await env.DB.prepare('SELECT id,d FROM beh_rec WHERE school=?').bind(code).all();
    const ids = r.results.filter((x) => (JSON.parse(x.d).students || []).includes(s)).map((x) => x.id);
    for (const id of ids) await env.DB.prepare('DELETE FROM beh_rec WHERE school=? AND id=?').bind(code, id).run();
    return J({ ok: true, deleted: ids.length });
  }
  if (op === 'school/rekey') {
    const nk = rnd(8);
    await env.DB.prepare('UPDATE beh_school SET akh=? WHERE code=?').bind(await sha(nk), code).run();
    return J({ ok: true, key: nk });
  }
  if (op === 'school/delete') {
    if (b.confirm !== 'ΔΙΑΓΡΑΦΗ') return J({ error: 'Λείπει η επιβεβαίωση.' }, 400);
    await env.DB.prepare('DELETE FROM beh_rec WHERE school=?').bind(code).run();
    await env.DB.prepare('DELETE FROM beh_teacher WHERE school=?').bind(code).run();
    await env.DB.prepare('DELETE FROM beh_school WHERE code=?').bind(code).run();
    return J({ ok: true });
  }
  return J({ error: 'Δεν βρέθηκε.' }, 404);
}
