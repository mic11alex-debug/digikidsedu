// Απουσιολόγιο σχολείου: κοινή βάση (D1). Ρόλοι: γραμματεία (admin), διεύθυνση (view), εκπαιδευτικός τάξης (class).
// Κλειδιά: αποθηκεύονται μόνο σε κατακερματισμένη μορφή (SHA-256). Δεδομένα μαθητών: μόνο ονοματεπώνυμο και απουσία.
const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rnd = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => A[x % A.length]).join('');
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const CODE = /^[A-Z2-9]{4,6}$/;
const str = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS abs_school(code TEXT PRIMARY KEY, name TEXT NOT NULL, akh TEXT NOT NULL, vkh TEXT NOT NULL, created INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS abs_class(school TEXT NOT NULL, cid TEXT NOT NULL, name TEXT NOT NULL, kh TEXT NOT NULL, roster TEXT NOT NULL, pos INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(school,cid))',
  'CREATE TABLE IF NOT EXISTS abs_day(school TEXT NOT NULL, cid TEXT NOT NULL, day TEXT NOT NULL, absent TEXT NOT NULL, sub INTEGER NOT NULL DEFAULT 0, upd INTEGER NOT NULL, PRIMARY KEY(school,cid,day))',
];
let ready = false;
async function init(env) { if (ready) return; for (const s of SCHEMA) await env.DB.prepare(s).run(); ready = true; }

function cleanRoster(list, old) {
  if (!Array.isArray(list) || list.length > 60) throw new Error('Έως 60 μαθητές ανά τάξη.');
  const used = new Set(old.map((x) => x.i));
  let next = old.reduce((m, x) => Math.max(m, x.i), 0) + 1;
  const seen = new Set(), out = [];
  for (const x of list) {
    const n = str(x && x.n != null ? x.n : x, 60);
    if (!n) continue;
    let i = Number.isInteger(x && x.i) && used.has(x.i) && !seen.has(x.i) ? x.i : next++;
    seen.add(i); out.push({ i, n });
  }
  return out;
}

export async function absApi(env, path, b, ip, h) {
  const { J, sha, now, limited } = h;
  await init(env);
  const op = path.slice('/api/abs/'.length);
  const fail = async (msg, st = 403) => { const t = now(); await env.DB.prepare('INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)').bind(ip, t).run(); await env.DB.prepare('INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)').bind('abs:' + String(b.code || '').toUpperCase().slice(0, 6), t).run(); return J({ error: msg }, st); };

  if (op === 'school/create') {
    if (await limited(env, ip)) return J({ error: 'Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγα λεπτά.' }, 429);
    const name = str(b.name, 80);
    if (name.length < 2) return J({ error: 'Γράψε το όνομα του σχολείου.' }, 400);
    if (!b.consent) return J({ error: 'Χρειάζεται να επιβεβαιώσεις ότι το σχολείο έχει την ευθύνη των δεδομένων.' }, 400);
    await env.DB.prepare('INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)').bind(ip, now()).run();
    const ak = rnd(6), vk = rnd(6);
    for (let i = 0; i < 20; i++) {
      const code = rnd(4);
      try {
        await env.DB.prepare('INSERT INTO abs_school(code,name,akh,vkh,created) VALUES(?,?,?,?,?)').bind(code, name, await sha(ak), await sha(vk), now()).run();
        return J({ ok: true, code, akey: ak, vkey: vk });
      } catch (e) {}
    }
    return J({ error: 'Δοκίμασε ξανά.' }, 500);
  }

  const code = String(b.code || '').toUpperCase().trim();
  const key = String(b.key || '').toUpperCase().trim();
  if (!CODE.test(code) || key.length < 6 || key.length > 40) return J({ error: 'Ο κωδικός δεν είναι σωστός.' }, 400);
  if (await limited(env, ip)) return J({ error: 'Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγα λεπτά.' }, 429);
  const lk = await env.DB.prepare('SELECT COUNT(*) c FROM attempts WHERE ip=? AND ts>?').bind('abs:' + code, now() - 600).first();
  if (lk.c >= 30) return J({ error: 'Πολλές λάθος προσπάθειες για αυτό το σχολείο. Δοκίμασε ξανά σε 10 λεπτά.' }, 429);
  const sc = await env.DB.prepare('SELECT name,akh,vkh FROM abs_school WHERE code=?').bind(code).first();
  if (!sc) return fail('Ο κωδικός δεν είναι σωστός.');
  const kh = await sha(key);
  let role = null, own = null;
  if (kh === sc.akh) role = 'admin';
  else if (kh === sc.vkh) role = 'view';
  else {
    const c = await env.DB.prepare('SELECT cid FROM abs_class WHERE school=? AND kh=?').bind(code, kh).first();
    if (c) { role = 'class'; own = c.cid; }
  }
  if (!role) return fail('Ο κωδικός δεν είναι σωστός.');

  const loadClasses = async () => {
    const r = await env.DB.prepare('SELECT cid,name,roster,pos FROM abs_class WHERE school=? ORDER BY pos,name').bind(code).all();
    return r.results.filter((c) => role !== 'class' || c.cid === own).map((c) => ({ cid: c.cid, name: c.name, roster: JSON.parse(c.roster) }));
  };
  const rangeRows = async (from, to) => {
    const r = await env.DB.prepare('SELECT cid,day,absent,sub FROM abs_day WHERE school=? AND day>=? AND day<=? ORDER BY day').bind(code, from, to).all();
    return r.results.filter((x) => role !== 'class' || x.cid === own).map((x) => ({ cid: x.cid, day: x.day, absent: JSON.parse(x.absent), sub: x.sub }));
  };

  if (op === 'get') {
    const day = String(b.day || '');
    if (!DAY.test(day)) return J({ error: 'Μη έγκυρη ημερομηνία.' }, 400);
    return J({ ok: true, role, own, school: sc.name, classes: await loadClasses(), days: await rangeRows(day, day) });
  }
  if (op === 'stats') {
    const from = String(b.from || ''), to = String(b.to || '');
    if (!DAY.test(from) || !DAY.test(to) || to < from || (Date.parse(to) - Date.parse(from)) / 864e5 > 400) return J({ error: 'Μη έγκυρο διάστημα.' }, 400);
    return J({ ok: true, role, school: sc.name, classes: await loadClasses(), days: await rangeRows(from, to) });
  }
  if (op === 'set') {
    const cid = String(b.cid || ''), day = String(b.day || '');
    if (!DAY.test(day)) return J({ error: 'Μη έγκυρη ημερομηνία.' }, 400);
    if (role === 'view') return J({ error: 'Αυτός ο κωδικός επιτρέπει μόνο προβολή.' }, 403);
    if (role === 'class' && cid !== own) return J({ error: 'Δεν έχεις πρόσβαση σε αυτή την τάξη.' }, 403);
    const now_ = Date.now();
    if (Date.parse(day) > now_ + 2 * 864e5 || Date.parse(day) < now_ - 400 * 864e5) return J({ error: 'Η ημερομηνία είναι εκτός ορίων.' }, 400);
    if (role === 'class' && Date.parse(day) < now_ - 31 * 864e5) return J({ error: 'Παλαιότερες ημέρες αλλάζει μόνο η γραμματεία.' }, 403);
    const c = await env.DB.prepare('SELECT roster FROM abs_class WHERE school=? AND cid=?').bind(code, cid).first();
    if (!c) return J({ error: 'Δεν βρέθηκε η τάξη.' }, 404);
    const ids = new Set(JSON.parse(c.roster).map((x) => x.i));
    const absent = [...new Set((Array.isArray(b.absent) ? b.absent : []).filter((x) => Number.isInteger(x) && ids.has(x)))].sort((x, y) => x - y);
    const old = await env.DB.prepare('SELECT sub FROM abs_day WHERE school=? AND cid=? AND day=?').bind(code, cid, day).first();
    const sub = b.submit ? now() : old ? old.sub : 0;
    await env.DB.prepare('INSERT INTO abs_day(school,cid,day,absent,sub,upd) VALUES(?,?,?,?,?,?) ON CONFLICT(school,cid,day) DO UPDATE SET absent=excluded.absent,sub=excluded.sub,upd=excluded.upd').bind(code, cid, day, JSON.stringify(absent), sub, now()).run();
    await env.DB.prepare('DELETE FROM abs_day WHERE school=? AND day<?').bind(code, new Date(now_ - 400 * 864e5).toISOString().slice(0, 10)).run();
    return J({ ok: true, sub });
  }

  if (role !== 'admin') return J({ error: 'Αυτή η ενέργεια γίνεται μόνο από τη γραμματεία.' }, 403);
  if (op === 'class/save') {
    const name = str(b.name, 40);
    if (!name) return J({ error: 'Γράψε το όνομα της τάξης.' }, 400);
    let cid = String(b.cid || '');
    let old = [];
    let ckey = null;
    try {
      if (cid) {
        const c = await env.DB.prepare('SELECT roster FROM abs_class WHERE school=? AND cid=?').bind(code, cid).first();
        if (!c) return J({ error: 'Δεν βρέθηκε η τάξη.' }, 404);
        old = JSON.parse(c.roster);
        const roster = cleanRoster(b.roster, old);
        await env.DB.prepare('UPDATE abs_class SET name=?,roster=?,pos=? WHERE school=? AND cid=?').bind(name, JSON.stringify(roster), Number.isInteger(b.pos) ? b.pos : 0, code, cid).run();
        return J({ ok: true, cid });
      }
      const n = await env.DB.prepare('SELECT COUNT(*) c FROM abs_class WHERE school=?').bind(code).first();
      if (n.c >= 40) return J({ error: 'Έως 40 τάξεις ανά σχολείο.' }, 400);
      const roster = cleanRoster(b.roster, []);
      cid = rnd(6); ckey = rnd(6);
      await env.DB.prepare('INSERT INTO abs_class(school,cid,name,kh,roster,pos) VALUES(?,?,?,?,?,?)').bind(code, cid, name, await sha(ckey), JSON.stringify(roster), n.c).run();
      return J({ ok: true, cid, ckey });
    } catch (e) { return J({ error: String(e.message || 'Μη έγκυρα δεδομένα.') }, 400); }
  }
  if (op === 'class/rekey') {
    const cid = String(b.cid || ''), ck = rnd(6);
    const r = await env.DB.prepare('UPDATE abs_class SET kh=? WHERE school=? AND cid=?').bind(await sha(ck), code, cid).run();
    if (!r.meta || !r.meta.changes) return J({ error: 'Δεν βρέθηκε η τάξη.' }, 404);
    return J({ ok: true, ckey: ck });
  }
  if (op === 'class/delete') {
    const cid = String(b.cid || '');
    await env.DB.prepare('DELETE FROM abs_day WHERE school=? AND cid=?').bind(code, cid).run();
    await env.DB.prepare('DELETE FROM abs_class WHERE school=? AND cid=?').bind(code, cid).run();
    return J({ ok: true });
  }
  if (op === 'school/rekey') {
    const nk = rnd(6), which = b.which === 'admin' ? 'akh' : 'vkh';
    await env.DB.prepare('UPDATE abs_school SET ' + which + '=? WHERE code=?').bind(await sha(nk), code).run();
    return J({ ok: true, key: nk, which: b.which === 'admin' ? 'admin' : 'view' });
  }
  if (op === 'school/delete') {
    if (b.confirm !== 'ΔΙΑΓΡΑΦΗ') return J({ error: 'Λείπει η επιβεβαίωση.' }, 400);
    await env.DB.prepare('DELETE FROM abs_day WHERE school=?').bind(code).run();
    await env.DB.prepare('DELETE FROM abs_class WHERE school=?').bind(code).run();
    await env.DB.prepare('DELETE FROM abs_school WHERE code=?').bind(code).run();
    return J({ ok: true });
  }
  return J({ error: 'Δεν βρέθηκε.' }, 404);
}
