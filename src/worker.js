// DigiKidsEdu – λογαριασμοί χρηστών (Cloudflare Worker + D1)
import { absApi } from './absences.js';
import { behApi } from './behavior.js';
const J = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const unhex = (s) => Uint8Array.from(s.match(/../g).map((x) => parseInt(x, 16)));
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function pbk(pw, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, k, 256));
}
const GID = /^[A-Za-z0-9_-]{1,40}$/;
const now = () => Math.floor(Date.now() / 1000);
const cookie = (t, age) => `dke=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;

async function auth(req, env) {
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)dke=([a-f0-9]{64})/);
  if (!m) return null;
  const r = await env.DB.prepare('SELECT u.id,u.name,u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').bind(await sha(m[1]), now()).first();
  return r || null;
}
async function newSession(env, uid) {
  const t = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(await sha(t), uid, now() + 30 * 86400).run();
  return t;
}
async function limited(env, ip) {
  await env.DB.prepare('DELETE FROM attempts WHERE ts<?').bind(now() - 600).run();
  const r = await env.DB.prepare('SELECT COUNT(*) c FROM attempts WHERE ip=? AND ts>?').bind(ip, now() - 600).first();
  return r.c >= 10;
}
async function snapshot(env, u) {
  const [f, p, t] = await Promise.all([
    env.DB.prepare('SELECT game_id FROM favs WHERE user_id=?').bind(u.id).all(),
    env.DB.prepare('SELECT game_id,n,t FROM scores WHERE user_id=?').bind(u.id).all(),
    env.DB.prepare('SELECT id,title,game_id,done FROM tasks WHERE user_id=? ORDER BY done,id DESC LIMIT 200').bind(u.id).all(),
  ]);
  const prog = {};
  p.results.forEach((r) => (prog[r.game_id] = { n: r.n, t: r.t }));
  return { user: { name: u.name, email: u.email }, favs: f.results.map((r) => r.game_id), progress: prog, tasks: t.results };
}

// Κάρτες εξόδου: έλεγχος και καθαρισμός του συνόλου ερωτήσεων (έως 20, χωρίς ελεύθερο κείμενο από παιδιά)
function cleanCards(d) {
  const o = typeof d === 'string' ? JSON.parse(d) : d;
  if (!o || !Array.isArray(o.q) || o.q.length > 20) throw new Error('bad');
  const str = (x, n) => String(x == null ? '' : x).trim().slice(0, n);
  const q = o.q.map((x) => {
    const id = String(x.id || ''), k = x.k === 'sc' ? 'sc' : 'mc', t = str(x.t, 200);
    if (!/^q[0-9]{1,3}$/.test(id) || !t) throw new Error('bad');
    if (k === 'sc') return { id, k, t };
    const op = (Array.isArray(x.o) ? x.o : []).map((y) => str(y, 80)).filter(Boolean).slice(0, 5);
    if (op.length < 2) throw new Error('bad');
    const a = Number.isInteger(x.a) && x.a >= 0 && x.a < op.length ? x.a : -1;
    return { id, k, t, o: op, a };
  });
  const out = JSON.stringify({ t: str(o.t, 80), q });
  if (out.length > 8000) throw new Error('bad');
  return out;
}

function cleanEsc(o) {
  const str = (x, n) => String(x == null ? '' : x).trim().slice(0, n);
  const e = o.esc;
  if (!e || !Array.isArray(e.rooms) || e.rooms.length < 1 || e.rooms.length > 6) throw new Error('bad');
  const rooms = e.rooms.map((r, ri) => {
    const qs = (Array.isArray(r.qs) ? r.qs : []).map((x) => {
      const t = str(x.t, 300), h = str(x.h, 200);
      if (!t) throw new Error('bad');
      if (x.k === 'tx') {
        const an = (Array.isArray(x.an) ? x.an : []).map((y) => str(y, 60)).filter(Boolean).slice(0, 8);
        if (!an.length) throw new Error('bad');
        return { k: 'tx', t, an, h };
      }
      const op = (Array.isArray(x.o) ? x.o : []).map((y) => str(y, 100)).filter(Boolean).slice(0, 5);
      if (op.length < 2 || !Number.isInteger(x.a) || x.a < 0 || x.a >= op.length) throw new Error('bad');
      return { k: 'mc', t, o: op, a: x.a, h };
    });
    if (qs.length < 1 || qs.length > 5) throw new Error('bad');
    return { n: str(r.n, 60) || 'Δωμάτιο ' + (ri + 1), ic: str(r.ic, 8) || '🚪', qs };
  });
  const out = JSON.stringify({ t: str(o.t, 80), esc: { story: str(e.story, 500), rooms } });
  if (out.length > 20000) throw new Error('bad');
  return out;
}
function cleanData(d) {
  const o = typeof d === 'string' ? JSON.parse(d) : d;
  return o && o.esc ? cleanEsc(o) : cleanCards(o);
}


// ── Ζωντανά «δωμάτια τάξης» για τα παιχνίδια (Durable Object, χωρίς λογαριασμούς παιδιών) ──
const HEROES = ['🐶', '🐱', '🦊', '🐼', '🐸', '🦁', '🐵', '🐯', '🐰', '🐧', '🐙', '🦄'];
const ROOM_TTL = 6 * 3600 * 1000;
export class Room {
  constructor(state) { this.s = state; }
  async fetch(req) {
    if (req.headers.get('Upgrade') === 'websocket') return this.ws(req);
    const b = await req.json(), op = b.op, t = Date.now();
    let r = await this.s.storage.get('r');
    const pub = () => ({
      ok: true, now: t, phase: r.phase, game: r.game, seed: r.seed, startAt: r.startAt,
      players: Object.values(r.p).map((x) => ({ n: x.n, h: x.h, s: x.s, p: x.p || 0, t: x.t, d: x.d })),
    });
    if (op === 'create') {
      if (r) return J({ error: 'exists' }, 409);
      r = { kh: b.kh, phase: 'lobby', game: '', seed: 0, startAt: 0, p: {} };
      await this.s.storage.put('r', r);
      await this.s.storage.setAlarm(t + ROOM_TTL);
      return J({ ok: true });
    }
    if (!r) return J({ error: 'Δεν βρέθηκε αυτός ο κωδικός τάξης.' }, 404);
    if (op === 'join') {
      const n = String(b.n || '').replace(/\s+/g, ' ').trim().slice(0, 14), h = HEROES.includes(b.h) ? b.h : '🐶';
      if (n.length < 2) return J({ error: 'Γράψε ένα όνομα ή παρατσούκλι.' }, 400);
      const ex = Object.entries(r.p).find(([, x]) => x.n.toLowerCase() === n.toLowerCase());
      if (ex) { ex[1].h = h; await this.s.storage.put('r', r); return J({ ...pub(), pid: ex[0] }); }
      if (Object.keys(r.p).length >= 60) return J({ error: 'Το δωμάτιο γέμισε.' }, 429);
      const pid = [...crypto.getRandomValues(new Uint8Array(6))].map((x) => x.toString(16).padStart(2, '0')).join('');
      r.p[pid] = { n, h, s: 0, p: 0, t: 0, d: 0 };
      await this.s.storage.put('r', r);
      return J({ ...pub(), pid });
    }
    if (op === 'state') return J(pub());
    if (op === 'score') {
      const x = r.p[String(b.pid || '')];
      if (!x || r.phase !== 'run' || t < r.startAt - 500) return J(pub());
      if (!x.d) {
        const st = Number(b.s);
        if (b.d) { x.d = 1; x.t = Math.round(Math.max(0, t - r.startAt) / 100) / 10; x.s = Number.isInteger(st) && st >= 0 && st <= 3 ? st : 0; x.p = Number.isInteger(b.p) && b.p >= -5000 && b.p <= 50000 ? b.p : 0; }
        await this.s.storage.put('r', r);
      }
      return J(pub());
    }
    if (op === 'start' || op === 'reset') {
      if (b.kh !== r.kh) return J({ error: 'Λάθος κλειδί δασκάλου.' }, 403);
      for (const x of Object.values(r.p)) { x.s = 0; x.p = 0; x.t = 0; x.d = 0; }
      if (op === 'start') {
        if (!GID.test(b.game || '')) return J({ error: 'Μη έγκυρο παιχνίδι.' }, 400);
        r.phase = 'run'; r.game = b.game; r.seed = (crypto.getRandomValues(new Uint32Array(1))[0] >>> 0) || 1; r.startAt = t + 5000;
      } else { r.phase = 'lobby'; r.game = ''; r.startAt = 0; }
      await this.s.storage.put('r', r);
      await this.s.storage.setAlarm(t + ROOM_TTL);
      return J(pub());
    }
    if (op === 'kick') {
      if (b.kh !== r.kh) return J({ error: 'Λάθος κλειδί δασκάλου.' }, 403);
      for (const [k, x] of Object.entries(r.p)) if (x.n === b.n) delete r.p[k];
      await this.s.storage.put('r', r);
      return J(pub());
    }
    if (op.startsWith('v')) {
      const V = (r.v = r.v || { q: '', o: ['Ναι', 'Όχι'], open: true, votes: {} });
      const teacher = b.kh === r.kh;
      const pub = () => {
        const counts = V.o.map(() => 0);
        for (const i of Object.values(V.votes)) if (counts[i] !== undefined) counts[i]++;
        return { ok: true, now: t, q: V.q, o: V.o, open: V.open, np: Object.keys(r.p).length, teacher, counts, total: counts.reduce((a, x) => a + x, 0), mine: b.pid && V.votes[b.pid] !== undefined ? V.votes[b.pid] : -1 };
      };
      if (op === 'vstate') return J(pub());
      if (op === 'vcast') {
        if (!r.p[String(b.pid || '')]) return J({ error: 'Μπες πρώτα στην τάξη.' }, 403);
        if (!V.open) return J({ error: 'Η ψηφοφορία έκλεισε.' }, 403);
        const i = b.vi;
        if (!Number.isInteger(i) || i < 0 || i >= V.o.length) return J({ error: 'Διάλεξε μία επιλογή.' }, 400);
        V.votes[b.pid] = i;
        await this.s.storage.put('r', r);
        await this.s.storage.setAlarm(t + ROOM_TTL);
        return J(pub());
      }
      if (!teacher) return J({ error: 'Λάθος κλειδί δασκάλου.' }, 403);
      if (op === 'vset') {
        const cl = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u0008\u000b-\u001f<>]/g, ' ').trim().slice(0, n);
        if (typeof b.vq === 'string') V.q = cl(b.vq, 140);
        if (Array.isArray(b.vo)) {
          const o = b.vo.slice(0, 6).map((x) => cl(x, 40));
          if (o.length >= 2) { V.o = o; for (const k of Object.keys(V.votes)) if (V.votes[k] >= o.length) delete V.votes[k]; }
        }
        if (typeof b.vopen === 'boolean') V.open = b.vopen;
        await this.s.storage.put('r', r);
        await this.s.storage.setAlarm(t + ROOM_TTL);
        return J(pub());
      }
      if (op === 'vreset') { V.votes = {}; await this.s.storage.put('r', r); return J(pub()); }
      return J({ error: 'Δεν βρέθηκε.' }, 404);
    }
    if (op.startsWith('w')) {
      const W = (r.w = r.w || { q: '', lock: false, max: 3, seq: 0, notes: [] });
      const teacher = b.kh === r.kh;
      const pub = () => ({ ok: true, now: t, q: W.q, lock: W.lock, max: W.max, np: Object.keys(r.p).length, teacher, notes: W.notes.map((x) => ({ id: x.id, n: x.n, h: x.h, t: x.t, c: x.c, x: x.x, y: x.y, mine: !!b.pid && x.pid === b.pid })) });
      if (op === 'wstate') return J(pub());
      if (op === 'wadd') {
        const me = r.p[String(b.pid || '')];
        if (!me) return J({ error: 'Μπες πρώτα στην τάξη.' }, 403);
        if (W.lock) return J({ error: 'Ο δάσκαλος έκλεισε τη συμμετοχή.' }, 403);
        const txt = String(b.wt || '').replace(/[\u0000-\u0008\u000b-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
        if (!txt) return J({ error: 'Γράψε κάτι στο στικερ.' }, 400);
        if (W.notes.filter((x) => x.pid === b.pid).length >= W.max) return J({ error: 'Έφτασες το όριο στικερ (' + W.max + '). Σβήσε ένα δικό σου για να γράψεις άλλο.' }, 429);
        if (me.wl && t - me.wl < 1500) return J({ error: 'Λίγο πιο αργά.' }, 429);
        if (W.notes.length >= 150) return J({ error: 'Ο τοίχος γέμισε.' }, 429);
        const k = W.seq++;
        W.notes.push({ id: [...crypto.getRandomValues(new Uint8Array(4))].map((x) => x.toString(16).padStart(2, '0')).join(''), pid: b.pid, n: me.n, h: me.h, t: txt, c: /^#[0-9a-fA-F]{6}$/.test(b.wc || '') ? b.wc : '#fde68a', x: Math.min(0.95, 0.02 + (k % 4) * 0.25 + Math.floor(k / 12) * 0.02 + Math.random() * 0.02), y: Math.min(0.95, 0.03 + (Math.floor(k / 4) % 3) * 0.32 + Math.floor(k / 12) * 0.02 + Math.random() * 0.02) });
        me.wl = t;
        await this.s.storage.put('r', r);
        await this.s.storage.setAlarm(t + ROOM_TTL);
        return J(pub());
      }
      if (op === 'wdel') {
        const nt = W.notes.find((x) => x.id === b.wid);
        if (nt && (teacher || (b.pid && nt.pid === b.pid))) { W.notes = W.notes.filter((x) => x !== nt); await this.s.storage.put('r', r); }
        return J(pub());
      }
      if (!teacher) return J({ error: 'Λάθος κλειδί δασκάλου.' }, 403);
      if (op === 'wmove') {
        const nt = W.notes.find((x) => x.id === b.wid), cl = (v) => Math.max(0, Math.min(1, Number(v) || 0));
        if (nt) { nt.x = cl(b.wx); nt.y = cl(b.wy); await this.s.storage.put('r', r); }
        return J(pub());
      }
      if (op === 'wset') {
        if (typeof b.wq === 'string') W.q = b.wq.replace(/[\u0000-\u0008\u000b-\u001f<>]/g, ' ').trim().slice(0, 140);
        if (typeof b.wlock === 'boolean') W.lock = b.wlock;
        if (Number.isInteger(b.wmax) && b.wmax >= 1 && b.wmax <= 10) W.max = b.wmax;
        await this.s.storage.put('r', r);
        await this.s.storage.setAlarm(t + ROOM_TTL);
        return J(pub());
      }
      if (op === 'wlayout') {
        const cl = (v) => Math.max(0, Math.min(1, Number(v) || 0));
        for (const e of (Array.isArray(b.wl) ? b.wl : []).slice(0, 150)) { const nt = Array.isArray(e) && W.notes.find((x) => x.id === e[0]); if (nt) { nt.x = cl(e[1]); nt.y = cl(e[2]); } }
        await this.s.storage.put('r', r);
        return J(pub());
      }
      if (op === 'wclear') { W.notes = []; W.seq = 0; await this.s.storage.put('r', r); return J(pub()); }
    }
    return J({ error: 'Δεν βρέθηκε.' }, 404);
  }
  // ── Σκουληκομαχίες online: ρελέ μηνυμάτων (WebSocket) για παίκτες της ίδιας τάξης ──
  async ws(req) {
    const r = await this.s.storage.get('r');
    if (!r) return new Response('Δεν βρέθηκε η τάξη', { status: 404 });
    const [cl, sv] = Object.values(new WebSocketPair());
    sv.accept();
    const M = (this.M = this.M || new Map()), G = (this.G = this.G || { phase: 'lobby', carves: [], lf: null, lh: null, start: null });
    const send = (m, o) => { try { m.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch (e) {} };
    const lobby = () => {
      const o = JSON.stringify({ t: 'lobby', phase: G.phase, players: [...M.values()].map((m) => ({ pid: m.pid, n: m.n, h: m.h, on: m.on, play: m.play, team: m.team, host: m.host })) });
      for (const m of M.values()) if (m.on) send(m, o);
    };
    let me = null;
    sv.addEventListener('message', async (ev) => {
      try {
        const d = typeof ev.data === 'string' ? ev.data : '';
        if (d.length > 60000) return;
        const b = JSON.parse(d);
        if (b.t === 'hi') {
          const pid = String(b.pid || '').replace(/[^a-f0-9]/g, '').slice(0, 16);
          if (pid.length < 8) return;
          const host = !!b.key && (await sha(String(b.key))) === r.kh;
          let m = M.get(pid);
          if (m) { try { m.ws.close(); } catch (e) {} m.ws = sv; m.on = true; }
          else {
            if (M.size >= 40) { sv.send(JSON.stringify({ t: 'err', m: 'Η τάξη γέμισε.' })); return; }
            m = { pid, team: -1 }; M.set(pid, m);
          }
          m.ws = sv; m.on = true; m.host = host || !!m.host;
          m.n = String(b.n || 'Παίκτης').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Παίκτης';
          m.h = HEROES.includes(b.h) ? b.h : '🐶';
          if (G.phase === 'lobby') m.play = b.play !== false;
          me = m;
          send(m, { t: 'you', pid, host: m.host, team: m.team });
          if (G.phase !== 'lobby' && G.start) send(m, { t: 'sync', start: G.start, carves: G.carves, lh: G.lh, lf: G.lf, phase: G.phase });
          lobby();
          return;
        }
        if (!me) return;
        if (b.t === 'play') { if (G.phase === 'lobby') { me.play = !!b.v; lobby(); } return; }
        if (b.t === 'start' && me.host) {
          const pl = [...M.values()].filter((m) => m.on && m.play).slice(0, 5);
          if (pl.length < 2) { send(me, { t: 'err', m: 'Χρειάζονται τουλάχιστον 2 παίκτες.' }); return; }
          for (const m of M.values()) m.team = -1;
          pl.forEach((m, i) => (m.team = i));
          const seed = (crypto.getRandomValues(new Uint32Array(1))[0] >>> 0) || 1;
          G.start = { t: 'start', seed, stage: Math.max(0, Math.min(20, +b.stage | 0)), first: crypto.getRandomValues(new Uint8Array(1))[0] % pl.length, teams: pl.map((m) => ({ pid: m.pid, n: m.n, h: m.h })) };
          G.phase = 'run'; G.carves = []; G.lf = null; G.lh = null;
          const o = JSON.stringify(G.start);
          for (const m of M.values()) if (m.on) send(m, o);
          lobby();
          await this.s.storage.setAlarm(Date.now() + ROOM_TTL);
          return;
        }
        if (b.t === 'lobby' && me.host) { G.phase = 'lobby'; G.start = null; for (const m of M.values()) { m.team = -1; if (!m.on) M.delete(m.pid); } lobby(); return; }
        if (b.t === 'kick' && me.host) { const m = M.get(String(b.pid || '')); if (m && m !== me) { send(m, { t: 'err', m: 'Βγήκες από την τάξη.' }); try { m.ws.close(); } catch (e) {} M.delete(m.pid); lobby(); } return; }
        if (b.t === 'f' && G.phase === 'run') {
          if (!(me.host || me.team >= 0)) return;
          if (b.h) G.lh = b;
          G.lf = b;
          if (Array.isArray(b.c) && b.c.length) { G.carves.push(...b.c.slice(0, 200)); if (G.carves.length > 4000) G.carves.splice(0, G.carves.length - 4000); }
          if (b.st === 'over') G.phase = 'over';
          for (const m of M.values()) if (m !== me && m.on) send(m, d);
        }
      } catch (e) {}
    });
    sv.addEventListener('close', () => {
      if (!me || me.ws !== sv) return;
      me.on = false;
      if (G.phase === 'lobby') M.delete(me.pid);
      lobby();
    });
    return new Response(null, { status: 101, webSocket: cl });
  }
  async alarm() { await this.s.storage.deleteAll(); }
}
async function roomApi(env, path, url, b, ip) {
  if (!env.ROOMS) return J({ error: 'Η υπηρεσία τάξης δεν είναι ενεργή ακόμα.' }, 503);
  const op = path.slice('/api/room/'.length);
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', rnd = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => A[x % A.length]).join('');
  const call = (code, body) => env.ROOMS.get(env.ROOMS.idFromName(code)).fetch('https://room/x', { method: 'POST', body: JSON.stringify(body) });
  if (op === 'create') {
    if (await limited(env, ip)) return J({ error: 'Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγα λεπτά.' }, 429);
    await env.DB.prepare('INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)').bind(ip, now()).run();
    const key = rnd(10), kh = await sha(key);
    for (let i = 0; i < 10; i++) {
      const code = rnd(4);
      const r = await call(code, { op: 'create', kh });
      if (r.status === 200) return J({ ok: true, code, key });
    }
    return J({ error: 'Δοκίμασε ξανά.' }, 500);
  }
  const code = String(b.code || url.searchParams.get('code') || '').toUpperCase().trim();
  if (!/^[A-Z2-9]{4}$/.test(code)) return J({ error: 'Ο κωδικός τάξης έχει 4 χαρακτήρες.' }, 400);
  if (!['join', 'state', 'score', 'start', 'reset', 'kick', 'wstate', 'wadd', 'wdel', 'wmove', 'wset', 'wclear', 'wlayout', 'vstate', 'vset', 'vcast', 'vreset'].includes(op)) return J({ error: 'Δεν βρέθηκε.' }, 404);
  const body = { op, n: b.n, h: b.h, pid: b.pid || url.searchParams.get('pid'), s: b.s, d: b.d, game: b.game, wt: b.wt, wc: b.wc, wid: b.wid, wx: b.wx, wy: b.wy, wq: b.wq, wlock: b.wlock, wmax: b.wmax, wl: b.wl, vq: b.vq, vo: b.vo, vopen: b.vopen, vi: b.vi };
  if (b.key) body.kh = await sha(String(b.key));
  const r = await call(code, body);
  return new Response(r.body, { status: r.status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

async function api(req, env, url) {
  const path = url.pathname;
  if (req.method !== 'GET') {
    const o = req.headers.get('origin');
    if (o && new URL(o).host !== url.host) return J({ error: 'Μη επιτρεπτό αίτημα.' }, 403);
    if (!(req.headers.get('content-type') || '').includes('application/json')) return J({ error: 'Μη έγκυρο αίτημα.' }, 415);
  }
  let b = {};
  if (req.method !== 'GET') { try { b = await req.json(); } catch (e) { return J({ error: 'Μη έγκυρα δεδομένα.' }, 400); } }
  const ip = req.headers.get('cf-connecting-ip') || 'x';

  if (path === '/api/register') {
    const name = String(b.name || '').trim().slice(0, 60), email = String(b.email || '').trim().toLowerCase().slice(0, 120), pw = String(b.password || '');
    if (name.length < 2) return J({ error: 'Γράψε ένα όνομα.' }, 400);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return J({ error: 'Το email δεν είναι έγκυρο.' }, 400);
    if (pw.length < 8 || pw.length > 100) return J({ error: 'Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες.' }, 400);
    if (!b.consent) return J({ error: 'Χρειάζεται να αποδεχτείς τους όρους χρήσης.' }, 400);
    if (await limited(env, ip)) return J({ error: 'Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγα λεπτά.' }, 429);
    await env.DB.prepare('INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)').bind(ip, now()).run();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    try {
      const r = await env.DB.prepare('INSERT INTO users(email,name,salt,hash,created_at) VALUES(?,?,?,?,?)').bind(email, name, hex(salt), await pbk(pw, salt), now()).run();
      const t = await newSession(env, r.meta.last_row_id);
      return J({ ok: true }, 200, { 'set-cookie': cookie(t, 30 * 86400) });
    } catch (e) { return J({ error: 'Υπάρχει ήδη λογαριασμός με αυτό το email.' }, 409); }
  }
  if (path === '/api/login') {
    if (await limited(env, ip)) return J({ error: 'Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγα λεπτά.' }, 429);
    await env.DB.prepare('INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)').bind(ip, now()).run();
    const email = String(b.email || '').trim().toLowerCase();
    const u = await env.DB.prepare('SELECT id,salt,hash FROM users WHERE email=?').bind(email).first();
    const h = u ? await pbk(String(b.password || ''), unhex(u.salt)) : '';
    if (!u || h !== u.hash) return J({ error: 'Λάθος email ή κωδικός.' }, 401);
    const t = await newSession(env, u.id);
    return J({ ok: true }, 200, { 'set-cookie': cookie(t, 30 * 86400) });
  }
  if (path === '/api/logout') {
    const m = (req.headers.get('cookie') || '').match(/dke=([a-f0-9]{64})/);
    if (m) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha(m[1])).run();
    return J({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
  }
  if (path.startsWith('/api/abs/')) return absApi(env, path, b, ip, { J, sha, now, limited });
  if (path.startsWith('/api/beh/')) return behApi(env, path, b, ip, { J, sha, now, limited });
  if (path.startsWith('/api/room/')) return roomApi(env, path, url, b, ip);
  // ── Κοινή συλλογή ερωτηματολογίου (ανώνυμα, με κωδικό τάξης) ──
  if (path.startsWith('/api/class/')) {
    const CODE = /^[A-Z2-9]{4}$/, CL = ['Α΄', 'Β΄', 'Γ΄', 'Δ΄', 'Ε΄', 'ΣΤ΄', '-'];
    const code = String(b.code || url.searchParams.get('code') || '').toUpperCase().trim();
    const key = String(b.key || url.searchParams.get('key') || '');
    if (path === '/api/class/create') {
      if (await limited(env, ip)) return J({ error: 'Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγα λεπτά.' }, 429);
      await env.DB.prepare('INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)').bind(ip, now()).run();
      const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', rnd = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => A[x % A.length]).join('');
      const k = rnd(10);
      let data = null;
      if (b.data != null) { try { data = cleanData(b.data); } catch (e) { return J({ error: 'Μη έγκυρες ερωτήσεις.' }, 400); } }
      for (let i = 0; i < 20; i++) {
        const c = rnd(4);
        try { await env.DB.prepare('INSERT INTO classes(code,key_hash,subs,created_at,data) VALUES(?,?,0,?,?)').bind(c, await sha(k), now(), data).run(); return J({ ok: true, code: c, key: k }); } catch (e) {}
      }
      return J({ error: 'Δοκίμασε ξανά.' }, 500);
    }
    if (!CODE.test(code)) return J({ error: 'Ο κωδικός τάξης έχει 4 χαρακτήρες (γράμματα και αριθμούς).' }, 400);
    const c = await env.DB.prepare('SELECT key_hash,subs,data FROM classes WHERE code=?').bind(code).first();
    if (!c) return J({ error: 'Δεν βρέθηκε αυτός ο κωδικός τάξης.' }, 404);
    if (path === '/api/class/get') return J({ ok: true, data: c.data ? JSON.parse(c.data) : null });
    if (path === '/api/class/submit') {
      const cl = String(b.cl || ''), a = Array.isArray(b.a) ? b.a : [];
      if (!CL.includes(cl) || !a.length || a.length > 30) return J({ error: 'Μη έγκυρα δεδομένα.' }, 400);
      if (c.subs >= 3000) return J({ error: 'Ο κωδικός γέμισε. Φτιάξε νέο.' }, 429);
      const nm = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 40), nk = nm.toLowerCase();
      if (b.name != null && b.name !== '' && nm.length < 2) return J({ error: 'Γράψε το όνομά σου (τουλάχιστον 2 γράμματα).' }, 400);
      const items = [];
      for (const x of a) {
        const q = String(x[0] || ''), o = Number(x[1]);
        if (!/^[a-z0-9]{1,8}$/.test(q) || !Number.isInteger(o) || o < 0 || o > 20) return J({ error: 'Μη έγκυρα δεδομένα.' }, 400);
        items.push([q, o]);
      }
      const st = [];
      let isNew = true;
      for (const [q, o] of items) {
        let prev = null;
        if (nm) prev = await env.DB.prepare('SELECT cl,opt FROM class_who WHERE code=? AND nk=? AND qid=?').bind(code, nk, q).first();
        if (prev) {
          isNew = false;
          if (prev.opt === o && prev.cl === cl) continue;
          st.push(env.DB.prepare('UPDATE class_ans SET n=MAX(n-1,0) WHERE code=? AND cl=? AND qid=? AND opt=?').bind(code, prev.cl, q, prev.opt));
        }
        st.push(env.DB.prepare('INSERT INTO class_ans(code,cl,qid,opt,n) VALUES(?,?,?,?,1) ON CONFLICT(code,cl,qid,opt) DO UPDATE SET n=n+1').bind(code, cl, q, o));
        if (nm) st.push(env.DB.prepare('INSERT INTO class_who(code,nk,name,cl,qid,opt,ts) VALUES(?,?,?,?,?,?,?) ON CONFLICT(code,nk,qid) DO UPDATE SET name=excluded.name,cl=excluded.cl,opt=excluded.opt,ts=excluded.ts').bind(code, nk, nm, cl, q, o, now()));
      }
      if (isNew) st.push(env.DB.prepare('UPDATE classes SET subs=subs+1 WHERE code=?').bind(code));
      if (st.length) await env.DB.batch(st);
      return J({ ok: true, updated: !isNew });
    }
    if ((await sha(key)) !== c.key_hash) return J({ error: 'Λάθος κλειδί δασκάλου.' }, 403);
    if (path === '/api/class/results') {
      const r = await env.DB.prepare('SELECT cl,qid,opt,n FROM class_ans WHERE code=?').bind(code).all();
      const w = await env.DB.prepare('SELECT name,cl,qid,opt,ts FROM class_who WHERE code=? ORDER BY name LIMIT 3000').bind(code).all();
      return J({ ok: true, subs: c.subs, rows: r.results.map((x) => [x.cl, x.qid, x.opt, x.n]), who: w.results.map((x) => [x.name, x.cl, x.qid, x.opt, x.ts]) });
    }
    if (path === '/api/class/save') {
      let data; try { data = cleanData(b.data); } catch (e) { return J({ error: 'Μη έγκυρες ερωτήσεις.' }, 400); }
      await env.DB.prepare('UPDATE classes SET data=? WHERE code=?').bind(data, code).run();
      return J({ ok: true });
    }
    if (path === '/api/class/reset') {
      await env.DB.batch([env.DB.prepare('DELETE FROM class_ans WHERE code=?').bind(code), env.DB.prepare('DELETE FROM class_who WHERE code=?').bind(code), env.DB.prepare('UPDATE classes SET subs=0 WHERE code=?').bind(code)]);
      return J({ ok: true });
    }
    return J({ error: 'Δεν βρέθηκε.' }, 404);
  }

  const u = await auth(req, env);
  if (path === '/api/me') return u ? J(await snapshot(env, u)) : J({ user: null });
  if (!u) return J({ error: 'Χρειάζεται σύνδεση.' }, 401);

  if (path === '/api/fav') {
    if (!GID.test(b.game_id || '')) return J({ error: 'Μη έγκυρο παιχνίδι.' }, 400);
    const ex = await env.DB.prepare('SELECT 1 x FROM favs WHERE user_id=? AND game_id=?').bind(u.id, b.game_id).first();
    if (ex) await env.DB.prepare('DELETE FROM favs WHERE user_id=? AND game_id=?').bind(u.id, b.game_id).run();
    else await env.DB.prepare('INSERT INTO favs(user_id,game_id) VALUES(?,?)').bind(u.id, b.game_id).run();
    return J({ ok: true, fav: !ex });
  }
  if (path === '/api/progress') {
    const n = Number(b.n), t = Number(b.t);
    if (!GID.test(b.game_id || '') || !Number.isInteger(n) || !Number.isInteger(t) || t < 1 || t > 30 || n < 0 || n > t) return J({ error: 'Μη έγκυρα δεδομένα.' }, 400);
    await env.DB.prepare('INSERT INTO scores(user_id,game_id,n,t,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,game_id) DO UPDATE SET n=MAX(n,excluded.n),t=excluded.t,updated_at=excluded.updated_at').bind(u.id, b.game_id, n, t, now()).run();
    return J({ ok: true });
  }
  if (path === '/api/task') {
    const title = String(b.title || '').trim().slice(0, 120);
    if (!title) return J({ error: 'Γράψε μια εργασία.' }, 400);
    const g = GID.test(b.game_id || '') ? b.game_id : null;
    const n = await env.DB.prepare('SELECT COUNT(*) c FROM tasks WHERE user_id=?').bind(u.id).first();
    if (n.c >= 200) return J({ error: 'Έχεις πολλές εργασίες. Σβήσε μερικές.' }, 400);
    await env.DB.prepare('INSERT INTO tasks(user_id,title,game_id,done,created_at) VALUES(?,?,?,0,?)').bind(u.id, title, g, now()).run();
    return J({ ok: true });
  }
  if (path === '/api/task/done') {
    await env.DB.prepare('UPDATE tasks SET done=? WHERE id=? AND user_id=?').bind(b.done ? 1 : 0, Number(b.id) || 0, u.id).run();
    return J({ ok: true });
  }
  if (path === '/api/task/delete') {
    await env.DB.prepare('DELETE FROM tasks WHERE id=? AND user_id=?').bind(Number(b.id) || 0, u.id).run();
    return J({ ok: true });
  }
  // ── Βαθμολογία μαθητών (Dojo): ιδιωτική αποθήκευση ανά λογαριασμό ──
  if (path === '/api/dojo' || path === '/api/dojo/save' || path === '/api/dojo/delete') {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS dojo(user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL)').run();
    if (path === '/api/dojo') {
      const r = await env.DB.prepare('SELECT data,updated_at FROM dojo WHERE user_id=?').bind(u.id).first();
      return J({ ok: true, data: r ? JSON.parse(r.data) : null, updated_at: r ? r.updated_at : 0 });
    }
    if (path === '/api/dojo/delete') {
      await env.DB.prepare('DELETE FROM dojo WHERE user_id=?').bind(u.id).run();
      return J({ ok: true });
    }
    try {
      const o = b.data, str = (x, n) => String(x == null ? '' : x).trim().slice(0, n);
      if (!o || !Array.isArray(o.classes) || o.classes.length < 1 || o.classes.length > 30) throw new Error('bad');
      const classes = o.classes.map((c) => {
        if (!Array.isArray(c.students) || c.students.length > 120) throw new Error('bad');
        return {
          id: str(c.id, 30) || 'c', name: str(c.name, 60) || 'Τάξη',
          students: c.students.map((x) => ({ id: str(x.id, 30), n: str(x.n, 60), seed: Number.isFinite(+x.seed) ? Math.abs(Math.trunc(+x.seed)) % 1000000 : 1, p: Number.isFinite(+x.p) ? Math.max(-100000, Math.min(100000, Math.trunc(+x.p))) : 0 })).filter((x) => x.id && x.n),
        };
      });
      const cur = classes.some((c) => c.id === o.cur) ? o.cur : classes[0].id;
      const out = JSON.stringify({ cur, ts: Number.isFinite(+o.ts) ? Math.trunc(+o.ts) : 0, classes });
      if (out.length > 250000) throw new Error('bad');
      await env.DB.prepare('INSERT INTO dojo(user_id,data,updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at').bind(u.id, out, now()).run();
      return J({ ok: true });
    } catch (e) { return J({ error: 'Μη έγκυρα δεδομένα βαθμολογίας.' }, 400); }
  }
  if (path === '/api/account/delete') {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS dojo(user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL)').run();
    for (const t of ['favs', 'scores', 'tasks', 'dojo', 'sessions']) await env.DB.prepare(`DELETE FROM ${t} WHERE user_id=?`).bind(u.id).run();
    await env.DB.prepare('DELETE FROM users WHERE id=?').bind(u.id).run();
    return J({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
  }
  return J({ error: 'Δεν βρέθηκε.' }, 404);
}

// Βίντεο με υποστήριξη Range (για να δουλεύει η μπάρα μετακίνησης)
async function serveVideo(req, env, url) {
  const r = await env.ASSETS.fetch(new Request(url.toString(), { method: 'GET' }));
  if (!r.ok) return r;
  const buf = await r.arrayBuffer(), total = buf.byteLength;
  const h = { 'content-type': r.headers.get('content-type') || 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=3600' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m || (m[1] === '' && m[2] === '')) return new Response(req.method === 'HEAD' ? null : buf, { headers: { ...h, 'content-length': String(total) } });
  let s, e;
  if (m[1] === '') { s = Math.max(0, total - Number(m[2])); e = total - 1; }
  else { s = Number(m[1]); e = m[2] === '' ? total - 1 : Math.min(Number(m[2]), total - 1); }
  if (s >= total || s > e) return new Response(null, { status: 416, headers: { 'content-range': 'bytes */' + total } });
  return new Response(req.method === 'HEAD' ? null : buf.slice(s, e + 1), { status: 206, headers: { ...h, 'content-range': `bytes ${s}-${e}/${total}`, 'content-length': String(e - s + 1) } });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/worms/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Χρειάζεται WebSocket', { status: 426 });
      const o = req.headers.get('origin');
      if (o && new URL(o).host !== url.host) return new Response('Μη επιτρεπτό', { status: 403 });
      const code = String(url.searchParams.get('code') || '').toUpperCase();
      if (!/^[A-Z2-9]{4}$/.test(code) || !env.ROOMS) return new Response('Λάθος κωδικός', { status: 400 });
      return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
    }
    if (url.pathname.startsWith('/api/')) {
      try { return await api(req, env, url); } catch (e) { return J({ error: 'Σφάλμα διακομιστή. Δοκίμασε ξανά.' }, 500); }
    }
    if (/\.(mp4|webm)$/i.test(url.pathname) && (req.method === 'GET' || req.method === 'HEAD')) return serveVideo(req, env, url);
    return env.ASSETS.fetch(req);
  },
};
