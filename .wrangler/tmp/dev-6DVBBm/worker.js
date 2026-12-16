var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var J = /* @__PURE__ */ __name((o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...h } }), "J");
var enc = new TextEncoder();
var hex = /* @__PURE__ */ __name((b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""), "hex");
var unhex = /* @__PURE__ */ __name((s) => Uint8Array.from(s.match(/../g).map((x) => parseInt(x, 16))), "unhex");
var sha = /* @__PURE__ */ __name(async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s))), "sha");
async function pbk(pw, salt) {
  const k = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 1e5 }, k, 256));
}
__name(pbk, "pbk");
var GID = /^[A-Za-z0-9_-]{1,40}$/;
var now = /* @__PURE__ */ __name(() => Math.floor(Date.now() / 1e3), "now");
var cookie = /* @__PURE__ */ __name((t, age) => `dke=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`, "cookie");
async function auth(req, env) {
  const m = (req.headers.get("cookie") || "").match(/(?:^|;\s*)dke=([a-f0-9]{64})/);
  if (!m) return null;
  const r = await env.DB.prepare("SELECT u.id,u.name,u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?").bind(await sha(m[1]), now()).first();
  return r || null;
}
__name(auth, "auth");
async function newSession(env, uid) {
  const t = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)").bind(await sha(t), uid, now() + 30 * 86400).run();
  return t;
}
__name(newSession, "newSession");
async function limited(env, ip) {
  await env.DB.prepare("DELETE FROM attempts WHERE ts<?").bind(now() - 600).run();
  const r = await env.DB.prepare("SELECT COUNT(*) c FROM attempts WHERE ip=? AND ts>?").bind(ip, now() - 600).first();
  return r.c >= 10;
}
__name(limited, "limited");
async function snapshot(env, u) {
  const [f, p, t] = await Promise.all([
    env.DB.prepare("SELECT game_id FROM favs WHERE user_id=?").bind(u.id).all(),
    env.DB.prepare("SELECT game_id,n,t FROM scores WHERE user_id=?").bind(u.id).all(),
    env.DB.prepare("SELECT id,title,game_id,done FROM tasks WHERE user_id=? ORDER BY done,id DESC LIMIT 200").bind(u.id).all()
  ]);
  const prog = {};
  p.results.forEach((r) => prog[r.game_id] = { n: r.n, t: r.t });
  return { user: { name: u.name, email: u.email }, favs: f.results.map((r) => r.game_id), progress: prog, tasks: t.results };
}
__name(snapshot, "snapshot");
function cleanCards(d) {
  const o = typeof d === "string" ? JSON.parse(d) : d;
  if (!o || !Array.isArray(o.q) || o.q.length > 20) throw new Error("bad");
  const str = /* @__PURE__ */ __name((x, n) => String(x == null ? "" : x).trim().slice(0, n), "str");
  const q = o.q.map((x) => {
    const id = String(x.id || ""), k = x.k === "sc" ? "sc" : "mc", t = str(x.t, 200);
    if (!/^q[0-9]{1,3}$/.test(id) || !t) throw new Error("bad");
    if (k === "sc") return { id, k, t };
    const op = (Array.isArray(x.o) ? x.o : []).map((y) => str(y, 80)).filter(Boolean).slice(0, 5);
    if (op.length < 2) throw new Error("bad");
    const a = Number.isInteger(x.a) && x.a >= 0 && x.a < op.length ? x.a : -1;
    return { id, k, t, o: op, a };
  });
  const out = JSON.stringify({ t: str(o.t, 80), q });
  if (out.length > 8e3) throw new Error("bad");
  return out;
}
__name(cleanCards, "cleanCards");
function cleanEsc(o) {
  const str = /* @__PURE__ */ __name((x, n) => String(x == null ? "" : x).trim().slice(0, n), "str");
  const e = o.esc;
  if (!e || !Array.isArray(e.rooms) || e.rooms.length < 1 || e.rooms.length > 6) throw new Error("bad");
  const rooms = e.rooms.map((r, ri) => {
    const qs = (Array.isArray(r.qs) ? r.qs : []).map((x) => {
      const t = str(x.t, 300), h = str(x.h, 200);
      if (!t) throw new Error("bad");
      if (x.k === "tx") {
        const an = (Array.isArray(x.an) ? x.an : []).map((y) => str(y, 60)).filter(Boolean).slice(0, 8);
        if (!an.length) throw new Error("bad");
        return { k: "tx", t, an, h };
      }
      const op = (Array.isArray(x.o) ? x.o : []).map((y) => str(y, 100)).filter(Boolean).slice(0, 5);
      if (op.length < 2 || !Number.isInteger(x.a) || x.a < 0 || x.a >= op.length) throw new Error("bad");
      return { k: "mc", t, o: op, a: x.a, h };
    });
    if (qs.length < 1 || qs.length > 5) throw new Error("bad");
    return { n: str(r.n, 60) || "\u0394\u03C9\u03BC\u03AC\u03C4\u03B9\u03BF " + (ri + 1), ic: str(r.ic, 8) || "\u{1F6AA}", qs };
  });
  const out = JSON.stringify({ t: str(o.t, 80), esc: { story: str(e.story, 500), rooms } });
  if (out.length > 2e4) throw new Error("bad");
  return out;
}
__name(cleanEsc, "cleanEsc");
function cleanData(d) {
  const o = typeof d === "string" ? JSON.parse(d) : d;
  return o && o.esc ? cleanEsc(o) : cleanCards(o);
}
__name(cleanData, "cleanData");
var HEROES = ["\u{1F436}", "\u{1F431}", "\u{1F98A}", "\u{1F43C}", "\u{1F438}", "\u{1F981}", "\u{1F435}", "\u{1F42F}", "\u{1F430}", "\u{1F427}", "\u{1F419}", "\u{1F984}"];
var ROOM_TTL = 6 * 3600 * 1e3;
var Room = class {
  static {
    __name(this, "Room");
  }
  constructor(state) {
    this.s = state;
  }
  async fetch(req) {
    if (req.headers.get("Upgrade") === "websocket") return this.ws(req);
    const b = await req.json(), op = b.op, t = Date.now();
    let r = await this.s.storage.get("r");
    const pub = /* @__PURE__ */ __name(() => ({
      ok: true,
      now: t,
      phase: r.phase,
      game: r.game,
      seed: r.seed,
      startAt: r.startAt,
      players: Object.values(r.p).map((x) => ({ n: x.n, h: x.h, s: x.s, p: x.p || 0, t: x.t, d: x.d }))
    }), "pub");
    if (op === "create") {
      if (r) return J({ error: "exists" }, 409);
      r = { kh: b.kh, phase: "lobby", game: "", seed: 0, startAt: 0, p: {} };
      await this.s.storage.put("r", r);
      await this.s.storage.setAlarm(t + ROOM_TTL);
      return J({ ok: true });
    }
    if (!r) return J({ error: "\u0394\u03B5\u03BD \u03B2\u03C1\u03AD\u03B8\u03B7\u03BA\u03B5 \u03B1\u03C5\u03C4\u03CC\u03C2 \u03BF \u03BA\u03C9\u03B4\u03B9\u03BA\u03CC\u03C2 \u03C4\u03AC\u03BE\u03B7\u03C2." }, 404);
    if (op === "join") {
      const n = String(b.n || "").replace(/\s+/g, " ").trim().slice(0, 14), h = HEROES.includes(b.h) ? b.h : "\u{1F436}";
      if (n.length < 2) return J({ error: "\u0393\u03C1\u03AC\u03C8\u03B5 \u03AD\u03BD\u03B1 \u03CC\u03BD\u03BF\u03BC\u03B1 \u03AE \u03C0\u03B1\u03C1\u03B1\u03C4\u03C3\u03BF\u03CD\u03BA\u03BB\u03B9." }, 400);
      const ex = Object.entries(r.p).find(([, x]) => x.n.toLowerCase() === n.toLowerCase());
      if (ex) {
        ex[1].h = h;
        await this.s.storage.put("r", r);
        return J({ ...pub(), pid: ex[0] });
      }
      if (Object.keys(r.p).length >= 60) return J({ error: "\u03A4\u03BF \u03B4\u03C9\u03BC\u03AC\u03C4\u03B9\u03BF \u03B3\u03AD\u03BC\u03B9\u03C3\u03B5." }, 429);
      const pid = [...crypto.getRandomValues(new Uint8Array(6))].map((x) => x.toString(16).padStart(2, "0")).join("");
      r.p[pid] = { n, h, s: 0, p: 0, t: 0, d: 0 };
      await this.s.storage.put("r", r);
      return J({ ...pub(), pid });
    }
    if (op === "state") return J(pub());
    if (op === "score") {
      const x = r.p[String(b.pid || "")];
      if (!x || r.phase !== "run" || t < r.startAt - 500) return J(pub());
      if (!x.d) {
        const st = Number(b.s);
        if (b.d) {
          x.d = 1;
          x.t = Math.round(Math.max(0, t - r.startAt) / 100) / 10;
          x.s = Number.isInteger(st) && st >= 0 && st <= 3 ? st : 0;
          x.p = Number.isInteger(b.p) && b.p >= -5e3 && b.p <= 5e4 ? b.p : 0;
        }
        await this.s.storage.put("r", r);
      }
      return J(pub());
    }
    if (op === "start" || op === "reset") {
      if (b.kh !== r.kh) return J({ error: "\u039B\u03AC\u03B8\u03BF\u03C2 \u03BA\u03BB\u03B5\u03B9\u03B4\u03AF \u03B4\u03B1\u03C3\u03BA\u03AC\u03BB\u03BF\u03C5." }, 403);
      for (const x of Object.values(r.p)) {
        x.s = 0;
        x.p = 0;
        x.t = 0;
        x.d = 0;
      }
      if (op === "start") {
        if (!GID.test(b.game || "")) return J({ error: "\u039C\u03B7 \u03AD\u03B3\u03BA\u03C5\u03C1\u03BF \u03C0\u03B1\u03B9\u03C7\u03BD\u03AF\u03B4\u03B9." }, 400);
        r.phase = "run";
        r.game = b.game;
        r.seed = crypto.getRandomValues(new Uint32Array(1))[0] >>> 0 || 1;
        r.startAt = t + 5e3;
      } else {
        r.phase = "lobby";
        r.game = "";
        r.startAt = 0;
      }
      await this.s.storage.put("r", r);
      await this.s.storage.setAlarm(t + ROOM_TTL);
      return J(pub());
    }
    if (op === "kick") {
      if (b.kh !== r.kh) return J({ error: "\u039B\u03AC\u03B8\u03BF\u03C2 \u03BA\u03BB\u03B5\u03B9\u03B4\u03AF \u03B4\u03B1\u03C3\u03BA\u03AC\u03BB\u03BF\u03C5." }, 403);
      for (const [k, x] of Object.entries(r.p)) if (x.n === b.n) delete r.p[k];
      await this.s.storage.put("r", r);
      return J(pub());
    }
    return J({ error: "\u0394\u03B5\u03BD \u03B2\u03C1\u03AD\u03B8\u03B7\u03BA\u03B5." }, 404);
  }
  // ── Σκουληκομαχίες online: ρελέ μηνυμάτων (WebSocket) για παίκτες της ίδιας τάξης ──
  async ws(req) {
    const r = await this.s.storage.get("r");
    if (!r) return new Response("\u0394\u03B5\u03BD \u03B2\u03C1\u03AD\u03B8\u03B7\u03BA\u03B5 \u03B7 \u03C4\u03AC\u03BE\u03B7", { status: 404 });
    const [cl, sv] = Object.values(new WebSocketPair());
    sv.accept();
    const M = this.M = this.M || /* @__PURE__ */ new Map(), G = this.G = this.G || { phase: "lobby", carves: [], lf: null, lh: null, start: null };
    const send = /* @__PURE__ */ __name((m, o) => {
      try {
        m.ws.send(typeof o === "string" ? o : JSON.stringify(o));
      } catch (e) {
      }
    }, "send");
    const lobby = /* @__PURE__ */ __name(() => {
      const o = JSON.stringify({ t: "lobby", phase: G.phase, players: [...M.values()].map((m) => ({ pid: m.pid, n: m.n, h: m.h, on: m.on, play: m.play, team: m.team, host: m.host })) });
      for (const m of M.values()) if (m.on) send(m, o);
    }, "lobby");
    let me = null;
    sv.addEventListener("message", async (ev) => {
      try {
        const d = typeof ev.data === "string" ? ev.data : "";
        if (d.length > 6e4) return;
        const b = JSON.parse(d);
        if (b.t === "hi") {
          const pid = String(b.pid || "").replace(/[^a-f0-9]/g, "").slice(0, 16);
          if (pid.length < 8) return;
          const host = !!b.key && await sha(String(b.key)) === r.kh;
          let m = M.get(pid);
          if (m) {
            try {
              m.ws.close();
            } catch (e) {
            }
            m.ws = sv;
            m.on = true;
          } else {
            if (M.size >= 40) {
              sv.send(JSON.stringify({ t: "err", m: "\u0397 \u03C4\u03AC\u03BE\u03B7 \u03B3\u03AD\u03BC\u03B9\u03C3\u03B5." }));
              return;
            }
            m = { pid, team: -1 };
            M.set(pid, m);
          }
          m.ws = sv;
          m.on = true;
          m.host = host || !!m.host;
          m.n = String(b.n || "\u03A0\u03B1\u03AF\u03BA\u03C4\u03B7\u03C2").replace(/\s+/g, " ").trim().slice(0, 14) || "\u03A0\u03B1\u03AF\u03BA\u03C4\u03B7\u03C2";
          m.h = HEROES.includes(b.h) ? b.h : "\u{1F436}";
          if (G.phase === "lobby") m.play = b.play !== false;
          me = m;
          send(m, { t: "you", pid, host: m.host, team: m.team });
          if (G.phase !== "lobby" && G.start) send(m, { t: "sync", start: G.start, carves: G.carves, lh: G.lh, lf: G.lf, phase: G.phase });
          lobby();
          return;
        }
        if (!me) return;
        if (b.t === "play") {
          if (G.phase === "lobby") {
            me.play = !!b.v;
            lobby();
          }
          return;
        }
        if (b.t === "start" && me.host) {
          const pl = [...M.values()].filter((m) => m.on && m.play).slice(0, 5);
          if (pl.length < 2) {
            send(me, { t: "err", m: "\u03A7\u03C1\u03B5\u03B9\u03AC\u03B6\u03BF\u03BD\u03C4\u03B1\u03B9 \u03C4\u03BF\u03C5\u03BB\u03AC\u03C7\u03B9\u03C3\u03C4\u03BF\u03BD 2 \u03C0\u03B1\u03AF\u03BA\u03C4\u03B5\u03C2." });
            return;
          }
          for (const m of M.values()) m.team = -1;
          pl.forEach((m, i) => m.team = i);
          const seed = crypto.getRandomValues(new Uint32Array(1))[0] >>> 0 || 1;
          G.start = { t: "start", seed, stage: Math.max(0, Math.min(20, +b.stage | 0)), first: crypto.getRandomValues(new Uint8Array(1))[0] % pl.length, teams: pl.map((m) => ({ pid: m.pid, n: m.n, h: m.h })) };
          G.phase = "run";
          G.carves = [];
          G.lf = null;
          G.lh = null;
          const o = JSON.stringify(G.start);
          for (const m of M.values()) if (m.on) send(m, o);
          lobby();
          await this.s.storage.setAlarm(Date.now() + ROOM_TTL);
          return;
        }
        if (b.t === "lobby" && me.host) {
          G.phase = "lobby";
          G.start = null;
          for (const m of M.values()) {
            m.team = -1;
            if (!m.on) M.delete(m.pid);
          }
          lobby();
          return;
        }
        if (b.t === "kick" && me.host) {
          const m = M.get(String(b.pid || ""));
          if (m && m !== me) {
            send(m, { t: "err", m: "\u0392\u03B3\u03AE\u03BA\u03B5\u03C2 \u03B1\u03C0\u03CC \u03C4\u03B7\u03BD \u03C4\u03AC\u03BE\u03B7." });
            try {
              m.ws.close();
            } catch (e) {
            }
            M.delete(m.pid);
            lobby();
          }
          return;
        }
        if (b.t === "f" && G.phase === "run") {
          if (!(me.host || me.team >= 0)) return;
          if (b.h) G.lh = b;
          G.lf = b;
          if (Array.isArray(b.c) && b.c.length) {
            G.carves.push(...b.c.slice(0, 200));
            if (G.carves.length > 4e3) G.carves.splice(0, G.carves.length - 4e3);
          }
          if (b.st === "over") G.phase = "over";
          for (const m of M.values()) if (m !== me && m.on) send(m, d);
        }
      } catch (e) {
      }
    });
    sv.addEventListener("close", () => {
      if (!me || me.ws !== sv) return;
      me.on = false;
      if (G.phase === "lobby") M.delete(me.pid);
      lobby();
    });
    return new Response(null, { status: 101, webSocket: cl });
  }
  async alarm() {
    await this.s.storage.deleteAll();
  }
};
async function roomApi(env, path, url, b, ip) {
  if (!env.ROOMS) return J({ error: "\u0397 \u03C5\u03C0\u03B7\u03C1\u03B5\u03C3\u03AF\u03B1 \u03C4\u03AC\u03BE\u03B7\u03C2 \u03B4\u03B5\u03BD \u03B5\u03AF\u03BD\u03B1\u03B9 \u03B5\u03BD\u03B5\u03C1\u03B3\u03AE \u03B1\u03BA\u03CC\u03BC\u03B1." }, 503);
  const op = path.slice("/api/room/".length);
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", rnd = /* @__PURE__ */ __name((n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => A[x % A.length]).join(""), "rnd");
  const call = /* @__PURE__ */ __name((code2, body2) => env.ROOMS.get(env.ROOMS.idFromName(code2)).fetch("https://room/x", { method: "POST", body: JSON.stringify(body2) }), "call");
  if (op === "create") {
    if (await limited(env, ip)) return J({ error: "\u03A0\u03BF\u03BB\u03BB\u03AD\u03C2 \u03C0\u03C1\u03BF\u03C3\u03C0\u03AC\u03B8\u03B5\u03B9\u03B5\u03C2. \u0394\u03BF\u03BA\u03AF\u03BC\u03B1\u03C3\u03B5 \u03BE\u03B1\u03BD\u03AC \u03C3\u03B5 \u03BB\u03AF\u03B3\u03B1 \u03BB\u03B5\u03C0\u03C4\u03AC." }, 429);
    await env.DB.prepare("INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)").bind(ip, now()).run();
    const key = rnd(10), kh = await sha(key);
    for (let i = 0; i < 10; i++) {
      const code2 = rnd(4);
      const r2 = await call(code2, { op: "create", kh });
      if (r2.status === 200) return J({ ok: true, code: code2, key });
    }
    return J({ error: "\u0394\u03BF\u03BA\u03AF\u03BC\u03B1\u03C3\u03B5 \u03BE\u03B1\u03BD\u03AC." }, 500);
  }
  const code = String(b.code || url.searchParams.get("code") || "").toUpperCase().trim();
  if (!/^[A-Z2-9]{4}$/.test(code)) return J({ error: "\u039F \u03BA\u03C9\u03B4\u03B9\u03BA\u03CC\u03C2 \u03C4\u03AC\u03BE\u03B7\u03C2 \u03AD\u03C7\u03B5\u03B9 4 \u03C7\u03B1\u03C1\u03B1\u03BA\u03C4\u03AE\u03C1\u03B5\u03C2." }, 400);
  if (!["join", "state", "score", "start", "reset", "kick"].includes(op)) return J({ error: "\u0394\u03B5\u03BD \u03B2\u03C1\u03AD\u03B8\u03B7\u03BA\u03B5." }, 404);
  const body = { op, n: b.n, h: b.h, pid: b.pid || url.searchParams.get("pid"), s: b.s, d: b.d, game: b.game };
  if (b.key) body.kh = await sha(String(b.key));
  const r = await call(code, body);
  return new Response(r.body, { status: r.status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(roomApi, "roomApi");
async function api(req, env, url) {
  const path = url.pathname;
  if (req.method !== "GET") {
    const o = req.headers.get("origin");
    if (o && new URL(o).host !== url.host) return J({ error: "\u039C\u03B7 \u03B5\u03C0\u03B9\u03C4\u03C1\u03B5\u03C0\u03C4\u03CC \u03B1\u03AF\u03C4\u03B7\u03BC\u03B1." }, 403);
    if (!(req.headers.get("content-type") || "").includes("application/json")) return J({ error: "\u039C\u03B7 \u03AD\u03B3\u03BA\u03C5\u03C1\u03BF \u03B1\u03AF\u03C4\u03B7\u03BC\u03B1." }, 415);
  }
  let b = {};
  if (req.method !== "GET") {
    try {
      b = await req.json();
    } catch (e) {
      return J({ error: "\u039C\u03B7 \u03AD\u03B3\u03BA\u03C5\u03C1\u03B1 \u03B4\u03B5\u03B4\u03BF\u03BC\u03AD\u03BD\u03B1." }, 400);
    }
  }
  const ip = req.headers.get("cf-connecting-ip") || "x";
  if (path === "/api/register") {
    const name = String(b.name || "").trim().slice(0, 60), email = String(b.email || "").trim().toLowerCase().slice(0, 120), pw = String(b.password || "");
    if (name.length < 2) return J({ error: "\u0393\u03C1\u03AC\u03C8\u03B5 \u03AD\u03BD\u03B1 \u03CC\u03BD\u03BF\u03BC\u03B1." }, 400);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return J({ error: "\u03A4\u03BF email \u03B4\u03B5\u03BD \u03B5\u03AF\u03BD\u03B1\u03B9 \u03AD\u03B3\u03BA\u03C5\u03C1\u03BF." }, 400);
    if (pw.length < 8 || pw.length > 100) return J({ error: "\u039F \u03BA\u03C9\u03B4\u03B9\u03BA\u03CC\u03C2 \u03C0\u03C1\u03AD\u03C0\u03B5\u03B9 \u03BD\u03B1 \u03AD\u03C7\u03B5\u03B9 \u03C4\u03BF\u03C5\u03BB\u03AC\u03C7\u03B9\u03C3\u03C4\u03BF\u03BD 8 \u03C7\u03B1\u03C1\u03B1\u03BA\u03C4\u03AE\u03C1\u03B5\u03C2." }, 400);
    if (!b.consent) return J({ error: "\u03A7\u03C1\u03B5\u03B9\u03AC\u03B6\u03B5\u03C4\u03B1\u03B9 \u03BD\u03B1 \u03B1\u03C0\u03BF\u03B4\u03B5\u03C7\u03C4\u03B5\u03AF\u03C2 \u03C4\u03BF\u03C5\u03C2 \u03CC\u03C1\u03BF\u03C5\u03C2 \u03C7\u03C1\u03AE\u03C3\u03B7\u03C2." }, 400);
    if (await limited(env, ip)) return J({ error: "\u03A0\u03BF\u03BB\u03BB\u03AD\u03C2 \u03C0\u03C1\u03BF\u03C3\u03C0\u03AC\u03B8\u03B5\u03B9\u03B5\u03C2. \u0394\u03BF\u03BA\u03AF\u03BC\u03B1\u03C3\u03B5 \u03BE\u03B1\u03BD\u03AC \u03C3\u03B5 \u03BB\u03AF\u03B3\u03B1 \u03BB\u03B5\u03C0\u03C4\u03AC." }, 429);
    await env.DB.prepare("INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)").bind(ip, now()).run();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    try {
      const r = await env.DB.prepare("INSERT INTO users(email,name,salt,hash,created_at) VALUES(?,?,?,?,?)").bind(email, name, hex(salt), await pbk(pw, salt), now()).run();
      const t = await newSession(env, r.meta.last_row_id);
      return J({ ok: true }, 200, { "set-cookie": cookie(t, 30 * 86400) });
    } catch (e) {
      return J({ error: "\u03A5\u03C0\u03AC\u03C1\u03C7\u03B5\u03B9 \u03AE\u03B4\u03B7 \u03BB\u03BF\u03B3\u03B1\u03C1\u03B9\u03B1\u03C3\u03BC\u03CC\u03C2 \u03BC\u03B5 \u03B1\u03C5\u03C4\u03CC \u03C4\u03BF email." }, 409);
    }
  }
  if (path === "/api/login") {
    if (await limited(env, ip)) return J({ error: "\u03A0\u03BF\u03BB\u03BB\u03AD\u03C2 \u03C0\u03C1\u03BF\u03C3\u03C0\u03AC\u03B8\u03B5\u03B9\u03B5\u03C2. \u0394\u03BF\u03BA\u03AF\u03BC\u03B1\u03C3\u03B5 \u03BE\u03B1\u03BD\u03AC \u03C3\u03B5 \u03BB\u03AF\u03B3\u03B1 \u03BB\u03B5\u03C0\u03C4\u03AC." }, 429);
    await env.DB.prepare("INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)").bind(ip, now()).run();
    const email = String(b.email || "").trim().toLowerCase();
    const u2 = await env.DB.prepare("SELECT id,salt,hash FROM users WHERE email=?").bind(email).first();
    const h = u2 ? await pbk(String(b.password || ""), unhex(u2.salt)) : "";
    if (!u2 || h !== u2.hash) return J({ error: "\u039B\u03AC\u03B8\u03BF\u03C2 email \u03AE \u03BA\u03C9\u03B4\u03B9\u03BA\u03CC\u03C2." }, 401);
    const t = await newSession(env, u2.id);
    return J({ ok: true }, 200, { "set-cookie": cookie(t, 30 * 86400) });
  }
  if (path === "/api/logout") {
    const m = (req.headers.get("cookie") || "").match(/dke=([a-f0-9]{64})/);
    if (m) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha(m[1])).run();
    return J({ ok: true }, 200, { "set-cookie": cookie("", 0) });
  }
  if (path.startsWith("/api/room/")) return roomApi(env, path, url, b, ip);
  if (path.startsWith("/api/class/")) {
    const CODE = /^[A-Z2-9]{4}$/, CL = ["\u0391\u0384", "\u0392\u0384", "\u0393\u0384", "\u0394\u0384", "\u0395\u0384", "\u03A3\u03A4\u0384", "-"];
    const code = String(b.code || url.searchParams.get("code") || "").toUpperCase().trim();
    const key = String(b.key || url.searchParams.get("key") || "");
    if (path === "/api/class/create") {
      if (await limited(env, ip)) return J({ error: "\u03A0\u03BF\u03BB\u03BB\u03AD\u03C2 \u03C0\u03C1\u03BF\u03C3\u03C0\u03AC\u03B8\u03B5\u03B9\u03B5\u03C2. \u0394\u03BF\u03BA\u03AF\u03BC\u03B1\u03C3\u03B5 \u03BE\u03B1\u03BD\u03AC \u03C3\u03B5 \u03BB\u03AF\u03B3\u03B1 \u03BB\u03B5\u03C0\u03C4\u03AC." }, 429);
      await env.DB.prepare("INSERT INTO attempts(user_id,ip,ts) VALUES(0,?,?)").bind(ip, now()).run();
      const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", rnd = /* @__PURE__ */ __name((n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => A[x % A.length]).join(""), "rnd");
      const k = rnd(10);
      let data = null;
      if (b.data != null) {
        try {
          data = cleanData(b.data);
        } catch (e) {
          return J({ error: "\u039C\u03B7 \u03AD\u03B3\u03BA\u03C5\u03C1\u03B5\u03C2 \u03B5\u03C1\u03C9\u03C4\u03AE\u03C3\u03B5\u03B9\u03C2." }, 400);
        }
      }
      for (let i = 0; i < 20; i++) {
        const c2 = rnd(4);
        try {
          await env.DB.prepare("INSERT INTO classes(code,key_hash,subs,created_at,data) VALUES(?,?,0,?,?)").bind(c2, await sha(k), now(), data).run();
          return J({ ok: true, code: c2, key: k });
        } catch (e) {
        }
      }
      return J({ error: "\u0394\u03BF\u03BA\u03AF\u03BC\u03B1\u03C3\u03B5 \u03BE\u03B1\u03BD\u03AC." }, 500);
    }
    if (!CODE.test(code)) return J({ error: "\u039F \u03BA\u03C9\u03B4\u03B9\u03BA\u03CC\u03C2 \u03C4\u03AC\u03BE\u03B7\u03C2 \u03AD\u03C7\u03B5\u03B9 4 \u03C7\u03B1\u03C1\u03B1\u03BA\u03C4\u03AE\u03C1\u03B5\u03C2 (\u03B3\u03C1\u03AC\u03BC\u03BC\u03B1\u03C4\u03B1 \u03BA\u03B1\u03B9 \u03B1\u03C1\u03B9\u03B8\u03BC\u03BF\u03CD\u03C2)." }, 400);
    const c = await env.DB.prepare("SELECT key_hash,subs,data FROM classes WHERE code=?").bind(code).first();
    if (!c) return J({ error: "\u0394\u03B5\u03BD \u03B2\u03C1\u03AD\u03B8\u03B7\u03BA\u03B5 \u03B1\u03C5\u03C4\u03CC\u03C2 \u03BF \u03BA\u03C9\u03B4\u03B9\u03BA\u03CC\u03C2 \u03C4\u03AC\u03BE\u03B7\u03C2." }, 404);
    if (path === "/api/class/get") return J({ ok: true, data: c.data ? JSON.parse(c.data) : null });
    if (path === "/api/class/submit") {
      const cl = String(b.cl || ""), a = Array.isArray(b.a) ? b.a : [];
      if (!CL.includes(cl) || !a.length || a.length > 30) return J({ error: "\u039C\u03B7 \u03AD\u03B3\u03BA\u03C5\u03C1\u03B1 \u03B4\u03B5\u03B4\u03BF\u03BC\u03AD\u03BD\u03B1." }, 400);
      if (c.subs >= 3e3) return J({ error: "\u039F \u03BA\u03C9\u03B4\u03B9\u03BA\u03CC\u03C2 \u03B3\u03AD\u03BC\u03B9\u03C3\u03B5. \u03A6\u03C4\u03B9\u03AC\u03BE\u03B5 \u03BD\u03AD\u03BF." }, 429);
      const nm = String(b.name || "").replace(/\s+/g, " ").trim().slice(0, 40), nk = nm.toLowerCase();
      if (b.name != null && b.name !== "" && nm.length < 2) return J({ error: "\u0393\u03C1\u03AC\u03C8\u03B5 \u03C4\u03BF \u03CC\u03BD\u03BF\u03BC\u03AC \u03C3\u03BF\u03C5 (\u03C4\u03BF\u03C5\u03BB\u03AC\u03C7\u03B9\u03C3\u03C4\u03BF\u03BD 2 \u03B3\u03C1\u03AC\u03BC\u03BC\u03B1\u03C4\u03B1)." }, 400);
      const items = [];
      for (const x of a) {
        const q = String(x[0] || ""), o = Number(x[1]);
        if (!/^[a-z0-9]{1,8}$/.test(q) || !Number.isInteger(o) || o < 0 || o > 20) return J({ error: "\u039C\u03B7 \u03AD\u03B3\u03BA\u03C5\u03C1\u03B1 \u03B4\u03B5\u03B4\u03BF\u03BC\u03AD\u03BD\u03B1." }, 400);
        items.push([q, o]);
      }
      const st = [];
      let isNew = true;
      for (const [q, o] of items) {
        let prev = null;
        if (nm) prev = await env.DB.prepare("SELECT cl,opt FROM class_who WHERE code=? AND nk=? AND qid=?").bind(code, nk, q).first();
        if (prev) {
          isNew = false;
          if (prev.opt === o && prev.cl === cl) continue;
          st.push(env.DB.prepare("UPDATE class_ans SET n=MAX(n-1,0) WHERE code=? AND cl=? AND qid=? AND opt=?").bind(code, prev.cl, q, prev.opt));
        }
        st.push(env.DB.prepare("INSERT INTO class_ans(code,cl,qid,opt,n) VALUES(?,?,?,?,1) ON CONFLICT(code,cl,qid,opt) DO UPDATE SET n=n+1").bind(code, cl, q, o));
        if (nm) st.push(env.DB.prepare("INSERT INTO class_who(code,nk,name,cl,qid,opt,ts) VALUES(?,?,?,?,?,?,?) ON CONFLICT(code,nk,qid) DO UPDATE SET name=excluded.name,cl=excluded.cl,opt=excluded.opt,ts=excluded.ts").bind(code, nk, nm, cl, q, o, now()));
      }
      if (isNew) st.push(env.DB.prepare("UPDATE classes SET subs=subs+1 WHERE code=?").bind(code));
      if (st.length) await env.DB.batch(st);
      return J({ ok: true, updated: !isNew });
    }
    if (await sha(key) !== c.key_hash) return J({ error: "\u039B\u03AC\u03B8\u03BF\u03C2 \u03BA\u03BB\u03B5\u03B9\u03B4\u03AF \u03B4\u03B1\u03C3\u03BA\u03AC\u03BB\u03BF\u03C5." }, 403);
    if (path === "/api/class/results") {
      const r = await env.DB.prepare("SELECT cl,qid,opt,n FROM class_ans WHERE code=?").bind(code).all();
      const w = await env.DB.prepare("SELECT name,cl,qid,opt,ts FROM class_who WHERE code=? ORDER BY name LIMIT 3000").bind(code).all();
      return J({ ok: true, subs: c.subs, rows: r.results.map((x) => [x.cl, x.qid, x.opt, x.n]), who: w.results.map((x) => [x.name, x.cl, x.qid, x.opt, x.ts]) });
    }
    if (path === "/api/class/save") {
      let data;
      try {
        data = cleanData(b.data);
      } catch (e) {
        return J({ error: "\u039C\u03B7 \u03AD\u03B3\u03BA\u03C5\u03C1\u03B5\u03C2 \u03B5\u03C1\u03C9\u03C4\u03AE\u03C3\u03B5\u03B9\u03C2." }, 400);
      }
      await env.DB.prepare("UPDATE classes SET data=? WHERE code=?").bind(data, code).run();
      return J({ ok: true });
    }
    if (path === "/api/class/reset") {
      await env.DB.batch([env.DB.prepare("DELETE FROM class_ans WHERE code=?").bind(code), env.DB.prepare("DELETE FROM class_who WHERE code=?").bind(code), env.DB.prepare("UPDATE classes SET subs=0 WHERE code=?").bind(code)]);
      return J({ ok: true });
    }
    return J({ error: "\u0394\u03B5\u03BD \u03B2\u03C1\u03AD\u03B8\u03B7\u03BA\u03B5." }, 404);
  }
  const u = await auth(req, env);
  if (path === "/api/me") return u ? J(await snapshot(env, u)) : J({ user: null });
  if (!u) return J({ error: "\u03A7\u03C1\u03B5\u03B9\u03AC\u03B6\u03B5\u03C4\u03B1\u03B9 \u03C3\u03CD\u03BD\u03B4\u03B5\u03C3\u03B7." }, 401);
  if (path === "/api/fav") {
    if (!GID.test(b.game_id || "")) return J({ error: "\u039C\u03B7 \u03AD\u03B3\u03BA\u03C5\u03C1\u03BF \u03C0\u03B1\u03B9\u03C7\u03BD\u03AF\u03B4\u03B9." }, 400);
    const ex = await env.DB.prepare("SELECT 1 x FROM favs WHERE user_id=? AND game_id=?").bind(u.id, b.game_id).first();
    if (ex) await env.DB.prepare("DELETE FROM favs WHERE user_id=? AND game_id=?").bind(u.id, b.game_id).run();
    else await env.DB.prepare("INSERT INTO favs(user_id,game_id) VALUES(?,?)").bind(u.id, b.game_id).run();
    return J({ ok: true, fav: !ex });
  }
  if (path === "/api/progress") {
    const n = Number(b.n), t = Number(b.t);
    if (!GID.test(b.game_id || "") || !Number.isInteger(n) || !Number.isInteger(t) || t < 1 || t > 30 || n < 0 || n > t) return J({ error: "\u039C\u03B7 \u03AD\u03B3\u03BA\u03C5\u03C1\u03B1 \u03B4\u03B5\u03B4\u03BF\u03BC\u03AD\u03BD\u03B1." }, 400);
    await env.DB.prepare("INSERT INTO scores(user_id,game_id,n,t,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,game_id) DO UPDATE SET n=MAX(n,excluded.n),t=excluded.t,updated_at=excluded.updated_at").bind(u.id, b.game_id, n, t, now()).run();
    return J({ ok: true });
  }
  if (path === "/api/task") {
    const title = String(b.title || "").trim().slice(0, 120);
    if (!title) return J({ error: "\u0393\u03C1\u03AC\u03C8\u03B5 \u03BC\u03B9\u03B1 \u03B5\u03C1\u03B3\u03B1\u03C3\u03AF\u03B1." }, 400);
    const g = GID.test(b.game_id || "") ? b.game_id : null;
    const n = await env.DB.prepare("SELECT COUNT(*) c FROM tasks WHERE user_id=?").bind(u.id).first();
    if (n.c >= 200) return J({ error: "\u0388\u03C7\u03B5\u03B9\u03C2 \u03C0\u03BF\u03BB\u03BB\u03AD\u03C2 \u03B5\u03C1\u03B3\u03B1\u03C3\u03AF\u03B5\u03C2. \u03A3\u03B2\u03AE\u03C3\u03B5 \u03BC\u03B5\u03C1\u03B9\u03BA\u03AD\u03C2." }, 400);
    await env.DB.prepare("INSERT INTO tasks(user_id,title,game_id,done,created_at) VALUES(?,?,?,0,?)").bind(u.id, title, g, now()).run();
    return J({ ok: true });
  }
  if (path === "/api/task/done") {
    await env.DB.prepare("UPDATE tasks SET done=? WHERE id=? AND user_id=?").bind(b.done ? 1 : 0, Number(b.id) || 0, u.id).run();
    return J({ ok: true });
  }
  if (path === "/api/task/delete") {
    await env.DB.prepare("DELETE FROM tasks WHERE id=? AND user_id=?").bind(Number(b.id) || 0, u.id).run();
    return J({ ok: true });
  }
  if (path === "/api/dojo" || path === "/api/dojo/save" || path === "/api/dojo/delete") {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS dojo(user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL)").run();
    if (path === "/api/dojo") {
      const r = await env.DB.prepare("SELECT data,updated_at FROM dojo WHERE user_id=?").bind(u.id).first();
      return J({ ok: true, data: r ? JSON.parse(r.data) : null, updated_at: r ? r.updated_at : 0 });
    }
    if (path === "/api/dojo/delete") {
      await env.DB.prepare("DELETE FROM dojo WHERE user_id=?").bind(u.id).run();
      return J({ ok: true });
    }
    try {
      const o = b.data, str = /* @__PURE__ */ __name((x, n) => String(x == null ? "" : x).trim().slice(0, n), "str");
      if (!o || !Array.isArray(o.classes) || o.classes.length < 1 || o.classes.length > 30) throw new Error("bad");
      const classes = o.classes.map((c) => {
        if (!Array.isArray(c.students) || c.students.length > 120) throw new Error("bad");
        return {
          id: str(c.id, 30) || "c",
          name: str(c.name, 60) || "\u03A4\u03AC\u03BE\u03B7",
          students: c.students.map((x) => ({ id: str(x.id, 30), n: str(x.n, 60), seed: Number.isFinite(+x.seed) ? Math.abs(Math.trunc(+x.seed)) % 1e6 : 1, p: Number.isFinite(+x.p) ? Math.max(-1e5, Math.min(1e5, Math.trunc(+x.p))) : 0 })).filter((x) => x.id && x.n)
        };
      });
      const cur = classes.some((c) => c.id === o.cur) ? o.cur : classes[0].id;
      const out = JSON.stringify({ cur, ts: Number.isFinite(+o.ts) ? Math.trunc(+o.ts) : 0, classes });
      if (out.length > 25e4) throw new Error("bad");
      await env.DB.prepare("INSERT INTO dojo(user_id,data,updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at").bind(u.id, out, now()).run();
      return J({ ok: true });
    } catch (e) {
      return J({ error: "\u039C\u03B7 \u03AD\u03B3\u03BA\u03C5\u03C1\u03B1 \u03B4\u03B5\u03B4\u03BF\u03BC\u03AD\u03BD\u03B1 \u03B2\u03B1\u03B8\u03BC\u03BF\u03BB\u03BF\u03B3\u03AF\u03B1\u03C2." }, 400);
    }
  }
  if (path === "/api/account/delete") {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS dojo(user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL)").run();
    for (const t of ["favs", "scores", "tasks", "dojo", "sessions"]) await env.DB.prepare(`DELETE FROM ${t} WHERE user_id=?`).bind(u.id).run();
    await env.DB.prepare("DELETE FROM users WHERE id=?").bind(u.id).run();
    return J({ ok: true }, 200, { "set-cookie": cookie("", 0) });
  }
  return J({ error: "\u0394\u03B5\u03BD \u03B2\u03C1\u03AD\u03B8\u03B7\u03BA\u03B5." }, 404);
}
__name(api, "api");
var worker_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/api/worms/ws") {
      if (req.headers.get("Upgrade") !== "websocket") return new Response("\u03A7\u03C1\u03B5\u03B9\u03AC\u03B6\u03B5\u03C4\u03B1\u03B9 WebSocket", { status: 426 });
      const o = req.headers.get("origin");
      if (o && new URL(o).host !== url.host) return new Response("\u039C\u03B7 \u03B5\u03C0\u03B9\u03C4\u03C1\u03B5\u03C0\u03C4\u03CC", { status: 403 });
      const code = String(url.searchParams.get("code") || "").toUpperCase();
      if (!/^[A-Z2-9]{4}$/.test(code) || !env.ROOMS) return new Response("\u039B\u03AC\u03B8\u03BF\u03C2 \u03BA\u03C9\u03B4\u03B9\u03BA\u03CC\u03C2", { status: 400 });
      return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
    }
    if (url.pathname.startsWith("/api/")) {
      try {
        return await api(req, env, url);
      } catch (e) {
        return J({ error: "\u03A3\u03C6\u03AC\u03BB\u03BC\u03B1 \u03B4\u03B9\u03B1\u03BA\u03BF\u03BC\u03B9\u03C3\u03C4\u03AE. \u0394\u03BF\u03BA\u03AF\u03BC\u03B1\u03C3\u03B5 \u03BE\u03B1\u03BD\u03AC." }, 500);
      }
    }
    return env.ASSETS.fetch(req);
  }
};

// ../../../tmp/wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../tmp/wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-cP1Q42/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../tmp/wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-cP1Q42/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Room,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
