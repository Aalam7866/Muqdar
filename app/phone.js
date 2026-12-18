/* Active – what the two phone pages (the owner's /admin/ and the workers' /w/) have in common: the link and the sign-in, reading the
   shop's own Firebase, and the list of changes sent to the shop. A change is only a request (cmd/{id}); the owner's PC checks and saves it.
   o = { ns: where this page keeps its things, par: the link's letter, mark: its first word, src: 'adm' | 'wrk', onQueue: called when the list changes,
         each: what is kept for every link by itself – several links on one device, each with its own sign-in } */
window.ActivePhone = function (o) {
  "use strict";
  var P = {};
  P.$ = function (id) { return document.getElementById(id); };

  // ---------------------------------------------------------------- what the phone keeps
  var mem = {};   // when the browser keeps nothing (private window)
  var LS = function () { return window.localStorage; }, SS = function () { return window.sessionStorage; };
  var each = o.each ? ["rt", "uid", "q"].concat(o.each) : [], slot = "";   // slot: the link that is open now
  function key(k) { return o.ns + "." + k + (slot && each.indexOf(k) >= 0 ? "@" + slot : ""); }
  function keep(store, k, v) {
    var n = key(k);
    if (v == null) { delete mem[n]; try { store().removeItem(n); } catch (e) { } return; }
    try { store().setItem(n, v); delete mem[n]; }
    catch (e) {   // full: the open orders are only a copy, the sign-in is not
      try { if (k !== "open") { store().removeItem(key("open")); store().setItem(n, v); delete mem[n]; return; } } catch (e2) { }
      mem[n] = v;
    }
  }
  function kept(store, k) { k = key(k); try { var v = store().getItem(k); return v == null ? (mem[k] || null) : v; } catch (e) { return mem[k] || null; } }
  P.keep = function (k, v) { keep(LS, k, v); };
  P.kept = function (k) { return kept(LS, k); };

  // ---------------------------------------------------------------- small things for the screens (text only, never HTML)
  function el(tag, cls) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null) continue; e.appendChild(typeof c === "object" ? c : document.createTextNode(String(c))); }
    return e;
  }
  P.el = el;
  P.frag = function () { var f = document.createDocumentFragment(); for (var i = 0; i < arguments.length; i++) { var c = arguments[i]; if (c != null && c !== "") f.appendChild(typeof c === "object" ? c : document.createTextNode(String(c))); } return f; };
  P.ltr = function (s) { var b = el("bdi", "", s); b.dir = "ltr"; return b; };
  P.btn = function (text, cls, click) { var b = el("button", cls, text); b.type = "button"; b.onclick = click; return b; };
  var nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
  P.txt = function (v) { return nf.format(Math.round((+v || 0) * 100) / 100); };
  P.num = function (v) { return P.ltr(P.txt(v)); };
  P.sum = function (a, f) { var t = 0; for (var i = 0; i < a.length; i++) t += +f(a[i]) || 0; return t; };
  // digits as typed on an Arabic / Urdu / Hindi keyboard
  P.digits = function (s) {
    return String(s == null ? "" : s).replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); }).replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 1776); })
      .replace(/[०-९]/g, function (c) { return String(c.charCodeAt(0) - 2406); }).replace(/٫/g, ".");
  };
  P.value = function (s) { s = P.digits(s).replace(/[,٬\s]/g, ""); return s === "" ? 0 : /^\d+(\.\d*)?$|^\.\d+$/.test(s) ? +s : NaN; };

  // the shop's day, wherever the phone is
  var dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" });
  P.today = function (minusHours) { var p = {}; dayFmt.formatToParts(new Date(Date.now() - (minusHours || 0) * 3600000)).forEach(function (x) { p[x.type] = x.value; }); return p.year + "-" + p.month + "-" + p.day; };
  P.add = function (day, n) { var d = new Date(day + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  P.dayOf = function (s) { return String(s || "").slice(0, 10).replace(/\//g, "-"); };
  P.show = function (day) { day = P.dayOf(day); return day.length === 10 ? P.ltr(day.slice(8) + "-" + day.slice(5, 7) + "-" + day.slice(0, 4)) : P.ltr("—"); };

  // ---------------------------------------------------------------- a small form on top of the page
  /* fields: {k, label, type: num | int | text | area | date | time | select | list (type to search in options) | check | info, value, options: [[v, text]]}; check(out) = null or what is wrong */
  P.ask = function (title, fields, words, check, done) {
    var d = el("dialog"), f = el("form"), boxes = {}, err = el("p", "err"), n = 0;
    function shut() { if (d.open && d.close) d.close(); d.remove(); }
    f.noValidate = true;
    f.appendChild(el("h2", "", title));
    fields.forEach(function (x) {
      if (x.type === "info") { f.appendChild(el("p", "m", x.label)); return; }
      var b = el(x.type === "select" ? "select" : x.type === "area" ? "textarea" : "input"), l = el("label", x.type === "check" ? "k" : "f");
      b.id = "ask" + (n++); l.htmlFor = b.id; b.name = x.k;
      if (x.type === "select") { x.options.forEach(function (y) { var p = el("option", "", y[1]); p.value = y[0]; b.appendChild(p); }); if (x.value != null) b.value = x.value; }
      else if (x.type === "check") { b.type = "checkbox"; b.checked = !!x.value; }
      else {
        if (x.type === "date" || x.type === "time") b.type = x.type; else if (x.type !== "area") b.type = "text";
        if (x.type === "list") {
          var dl = el("datalist"); dl.id = b.id + "l"; b.setAttribute("list", dl.id); b.autocomplete = "off"; f.appendChild(dl);
          x.options.forEach(function (y) { var p = el("option"); p.value = y[1]; dl.appendChild(p); });
        }
        if (x.type === "num" || x.type === "int") { b.inputMode = x.type === "int" ? "numeric" : "decimal"; b.dir = "ltr"; b.autocomplete = "off"; }
        if (x.type === "area") b.rows = 3;
        if (x.value != null) b.value = x.type === "list" ? (x.options.filter(function (y) { return String(y[0]) === String(x.value); })[0] || ["", ""])[1] : x.value;
      }
      boxes[x.k] = [b, x];
      if (x.type === "check") { l.appendChild(b); l.appendChild(el("span", "", x.label)); f.appendChild(l); }
      else { l.textContent = x.label; f.appendChild(l); f.appendChild(b); }
    });
    err.setAttribute("role", "alert"); err.hidden = true; f.appendChild(err);
    var ok = el("button", "go", words.ok); ok.type = "submit";
    f.appendChild(el("div", "bar", ok, P.btn(words.cancel, "", shut)));
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var out = {}, bad = null;
      Object.keys(boxes).forEach(function (k) {
        var b = boxes[k][0], t = boxes[k][1].type;
        if (t === "num" || t === "int") { out[k] = P.value(b.value); if (isNaN(out[k]) || (t === "int" && out[k] % 1)) bad = words.number; }
        else if (t === "list") { var z = P.digits(b.value).trim(), hit = boxes[k][1].options.filter(function (y) { return y[1] === b.value.trim() || String(y[0]) === z; })[0]; out[k] = hit ? String(hit[0]) : ""; if (z && !hit) bad = words.pick || words.number; }
        else out[k] = t === "check" ? (b.checked ? 1 : 0) : b.value.trim();
      });
      bad = bad || (check ? check(out) : null);
      if (bad) { err.textContent = bad; err.hidden = false; return; }
      shut(); done(out);
    });
    d.addEventListener("close", function () { d.remove(); });
    d.appendChild(f); document.body.appendChild(d);
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
    return d;
  };
  P.asking = function () { return !!document.querySelector("dialog[open]"); };

  // ---------------------------------------------------------------- the link and the sign-in
  var cfg = null, tok = null, until = 0;
  P.ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  P.standalone = function () { return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; };
  // what a link says: [mark, project, key, e-mail, name]; null = not a whole link
  function parts(raw) {
    try {
      var b = raw.replace(/-/g, "+").replace(/_/g, "/"), bin = atob(b + "===".slice((b.length + 3) % 4)), p;
      try { p = new TextDecoder().decode(Uint8Array.from(bin, function (c) { return c.charCodeAt(0); })).split("|"); } catch (e) { p = bin.split("|"); }
      return (p.length !== 4 && p.length !== 5) || p[0] !== o.mark || !/^[a-z0-9\-]{4,40}$/.test(p[1]) || !/^[A-Za-z0-9_\-]{20,80}$/.test(p[2]) || p[3].indexOf("@") < 1 ? null : p;
    } catch (e) { return null; }
  }
  function slotOf(p) { return p[3].split("@")[0]; }   // every link has an account of its own
  P.readLink = function () {
    var m = new RegExp("[#&]" + o.par + "=([A-Za-z0-9_\\-]+)").exec(location.hash || ""), raw = m ? m[1] : P.kept("link");
    cfg = P.cfg = null;
    if (!raw) return null;
    try {
      var p = parts(raw), was = P.kept("link");
      if (!p) return null;
      if (o.each) {   // every link keeps its own sign-in on this device until that link is stopped
        slot = "";
        if (!P.kept("many")) {   // before: one sign-in for the whole device – it belongs to the link opened last
          var pw = was && parts(was), had = each.map(function (k) { return P.kept(k); });
          each.forEach(function (k) { keep(LS, k, null); });
          if (pw) { slot = slotOf(pw); each.forEach(function (k, i) { if (had[i] != null) keep(LS, k, had[i]); }); }
          P.keep("many", "1");
        }
        slot = slotOf(p);
      } else if (m && was !== raw) { ["rt", "uid", "q"].forEach(function (k) { keep(LS, k, null); }); keep(SS, "rt", null); }   // another link: its own sign-in, nothing of the old one stays
      if (m && was !== raw) P.keep("link", raw);
      // iPhone: "Add to Home Screen" keeps the address as it is now – with the link in it
      if (!m && P.ios) try { history.replaceState(null, "", "#" + o.par + "=" + raw); } catch (e) { }
      cfg = P.cfg = { project: p[1], key: p[2], email: p[3], name: (p[4] || "").slice(0, 40) };
    } catch (e) { }
    return cfg;
  };
  P.signedIn = function () { return !!(kept(LS, "rt") || kept(SS, "rt")); };

  function Fail(code, text) { this.code = code; this.text = String(text || ""); }   // dead: Firebase has ended this sign-in, only the PIN / password helps
  async function call(url, opt) {
    var r, j = null;
    try { r = await fetch(url, opt); } catch (e) { throw new Fail(0, ""); }
    try { j = await r.json(); } catch (e) { j = null; }
    if (!r.ok) throw new Fail(r.status, j && j.error ? (j.error.message || j.error) : "");
    if (!j) throw new Fail(0, "");
    return j;
  }
  P.signIn = async function (pw, stay) {
    var r = await call("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + encodeURIComponent(cfg.key),
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: cfg.email, password: pw, returnSecureToken: true }) });
    tok = r.idToken; until = Date.now() + (+r.expiresIn - 120) * 1000;
    P.keep("uid", r.localId);
    keep(LS, "rt", stay ? r.refreshToken : null);
    keep(SS, "rt", stay ? null : r.refreshToken);
    flush();
  };
  async function token() {
    if (tok && Date.now() < until) return tok;
    var rt = kept(LS, "rt") || kept(SS, "rt"), r;
    if (!rt) { r = new Fail(401, ""); r.dead = true; throw r; }
    try {
      r = await call("https://securetoken.googleapis.com/v1/token?key=" + encodeURIComponent(cfg.key),
        { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(rt) });
    } catch (e) { if (e.code === 400 && /TOKEN|USER_|GRANT|CREDENTIAL/.test(e.text)) { e.code = 401; e.dead = true; } throw e; }   // anything else is for the moment: the sign-in stays
    tok = r.id_token; until = Date.now() + (+r.expires_in - 120) * 1000;
    if (r.user_id) P.keep("uid", r.user_id);
    keep(kept(LS, "rt") ? LS : SS, "rt", r.refresh_token);
    return tok;
  }
  P.signOut = function () { tok = null; keep(LS, "rt", null); keep(SS, "rt", null); };
  P.uid = function () { return P.kept("uid") || ""; };
  /* what to show for a failed sign-in: offline | many | wrong | stopped | the text */
  P.why = function (x) {
    var t = x.text || "";
    return x.code === 0 ? "offline" : /TOO_MANY/.test(t) ? "many" : /PASSWORD|CREDENTIAL|NOT_FOUND/.test(t) ? "wrong" : /DISABLED/.test(t) ? "stopped" : "";
  };

  // ---------------------------------------------------------------- documents
  function root() { return "projects/" + cfg.project + "/databases/(default)/documents"; }
  async function authed(url, opt) {
    var go = async function () { var h = Object.assign({ Authorization: "Bearer " + await token() }, opt && opt.headers); return call(url, Object.assign({}, opt, { headers: h })); };
    try { return await go(); } catch (e) { if (e.code !== 401 || !tok) throw e; tok = null; return go(); }
  }
  P.doc = async function (path) {
    var r = await authed("https://firestore.googleapis.com/v1/" + root() + "/" + path), out = {}, f = r.fields || {};
    Object.keys(f).forEach(function (k) { var v = f[k]; out[k] = "stringValue" in v ? v.stringValue : "timestampValue" in v ? v.timestampValue : "integerValue" in v ? +v.integerValue : "doubleValue" in v ? +v.doubleValue : "booleanValue" in v ? v.booleanValue : null; });
    return out;
  };

  // ---------------------------------------------------------------- the changes: kept on the phone until the shop has answered
  /* {id, k, v, label, t, st: wait (no internet yet) | sent (the owner's PC has not answered) | done | no, c, n, ar, en} */
  function load() { try { var q = JSON.parse(P.kept("q") || "[]"); return Array.isArray(q) ? q : []; } catch (e) { return []; } }
  function save(q) { P.keep("q", q.length ? JSON.stringify(q) : null); }
  function set(id, w) { var q = load(); q.forEach(function (x) { if (x.id === id) Object.assign(x, w); }); save(q); }
  P.queue = load;
  P.drop = function (id) { save(load().filter(function (x) { return x.id !== id; })); if (o.onQueue) o.onQueue(false); };
  P.send = function (k, v, label) {
    var b = new Uint8Array(20), abc = "abcdefghijklmnopqrstuvwxyz0123456789", id = "";
    crypto.getRandomValues(b); b.forEach(function (x) { id += abc[x % 36]; });
    var q = load(); q.push({ id: id, k: k, v: v, label: label, t: Date.now(), st: "wait" }); save(q);
    if (o.onQueue) o.onQueue(false);
    flush();
    return id;
  };
  function enc(s) { return { stringValue: String(s) }; }
  function create(x) {
    var w = {
      update: { name: root() + "/cmd/" + x.id, fields: { by: enc(P.uid()), src: enc(o.src), k: enc(x.k), v: enc(JSON.stringify(x.v)), st: enc("new") } },
      updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false }
    };
    return authed("https://firestore.googleapis.com/v1/" + root() + ":commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ writes: [w] }) });
  }
  var busy = false, again = false, asked = 0;
  async function flush(force) {
    if (busy) { again = true; return; }
    if (!cfg || !P.signedIn() || P.hold) return;   // hold: the shop refuses this link now, what waits goes on waiting
    busy = true;
    var changed = false, finished = false;
    try {
      do {
        again = false;
        var q = load(), fresh = q.some(function (x) { return x.st === "sent" && Date.now() - x.t < 180000; });
        var poll = force || Date.now() - asked > (fresh ? 3500 : 30000);
        for (var i = 0; i < q.length; i++) {
          var x = q[i];
          if (x.st === "wait") {
            try { await create(x); set(x.id, { st: "sent" }); changed = true; }
            catch (e) {
              if (e.code === 0 || e.code === 429 || e.code >= 500) break;   // later again
              if (e.code === 401) throw e;
              var there = null;   // the answer to an earlier try was lost: it is there already
              try { there = await P.doc("cmd/" + x.id); } catch (e2) { if (e2.code === 0) break; }
              if (there) set(x.id, { st: "sent" });
              else set(x.id, { st: "no", c: e.code === 403 ? "rules" : "error", en: "Firebase " + e.code + " " + e.text, ar: "Firebase " + e.code + " " + e.text });
              changed = true;
            }
          } else if (x.st === "sent" && poll) {
            asked = Date.now();
            try {
              var d = await P.doc("cmd/" + x.id);
              if (d.st === "done" || d.st === "no") { set(x.id, { st: d.st, c: d.c, n: d.n, ar: d.ar, en: d.en, e: Date.now() }); changed = finished = true; }
            } catch (e3) { if (e3.code === 401) throw e3; if (e3.code === 0) break; }
          }
        }
      } while (again);
    } catch (e4) { if (e4.code === 401 && e4.dead && o.onOut) { busy = false; o.onOut(); return; } }
    busy = false;
    // a saved one is shown for half a minute, a refused one until it is closed
    var all = load(), left = all.filter(function (y) { return y.st !== "done" || Date.now() - (y.e || 0) < 30000; });
    if (left.length !== all.length) { save(left); changed = true; }
    if (changed && o.onQueue) o.onQueue(finished);
  }
  P.flush = flush;
  setInterval(function () { if (load().length) flush(); }, 4000);
  window.addEventListener("online", function () { flush(true); });

  // ---------------------------------------------------------------- installing the page as an app
  var prompt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); prompt = e; if (o.onInstall) o.onInstall(); });
  window.addEventListener("appinstalled", function () { prompt = null; if (o.onInstall) o.onInstall(); });
  if (!P.ios) { var l = document.createElement("link"); l.rel = "manifest"; l.href = "manifest.json"; document.head.appendChild(l); }   // iPhone: without it, so the link stays in the app's address
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () { });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { }); } catch (e) { }
  /* "" = the phone asks by itself now; else which words to show: ios | menu */
  P.install = function () { if (!prompt) return P.ios ? "ios" : "menu"; var p = prompt; prompt = null; p.prompt(); return ""; };

  if (location.protocol === "http:" && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) location.replace("https:" + location.href.slice(5));   // the password only over https
  window.addEventListener("hashchange", function () { location.reload(); });
  return P;
};
