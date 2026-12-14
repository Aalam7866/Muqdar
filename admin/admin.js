/* Active – the owner's page: the shop's orders, money, workers and goods (adm/* of the shop's own Firebase, read with the link's account), and
   the changes he asks for: each goes as a request to the owner's PC, which checks it with Active's rules and saves it (phone.js, PhoneJobs.cs).
   The link: /admin/#a=base64url("M1|project|apiKey|account") – the part after # never goes to a server.
   words.js = the words, this file = the data, the drawing and the first screens, more.js = the other screens. */
(function () {
  "use strict";
  if (!window.ActiveWords) { setTimeout(function () { location.reload(); }, 60000); return; }   // the new page is still on its way
  var AR = window.ActiveWords.AR, EN = window.ActiveWords.EN;
  var P = window.ActivePhone({ ns: "adm", par: "a", mark: "M1", src: "adm", onQueue: function (finished) { strip(); pins(); if (finished) load(); }, onOut: function () { signOut(); }, onInstall: function () { installBtn(); } });
  var $ = P.$, el = P.el, frag = P.frag, ltr = P.ltr, btn = P.btn, num = P.num, sum = P.sum, today = P.today, add = P.add, dayOf = P.dayOf, show = P.show;
  var A = window.ActiveAdmin = { P: P };

  // ---------------------------------------------------------------- words: Arabic, English or both
  var LANGS = { ar: "العربية", en: "English", both: "ع + EN" }, lang = LANGS[P.kept("lang")] ? P.kept("lang") : "ar";
  function T(k, n) {
    var a = AR[k], e = EN[k], s = lang === "en" ? e : lang === "both" && typeof a === "string" && n === undefined && a !== e && a.length + e.length < 44 ? a + " · " + e : a;
    if (s === undefined) s = k;
    return n === undefined ? s : s.replace("{n}", n);
  }
  function K(kind) { return lang === "en" ? EN.kinds[kind] || kind || "—" : lang === "both" && AR.kinds[kind] ? AR.kinds[kind] + " · " + EN.kinds[kind] : AR.kinds[kind] || kind || "—"; }
  function en() { return lang === "en"; }
  function nextLang() { var k = Object.keys(LANGS); return k[(k.indexOf(lang) + 1) % k.length]; }

  function doc(id) { return P.doc("adm/" + id); }
  function signOut(msg) { data = null; hashes = {}; want = {}; failed = ""; P.signOut(); login(msg); }

  // ---------------------------------------------------------------- the shop's numbers; the big lists only when a screen needs them
  var CORE = ["orders", "pays", "work", "pay"], EMPTY = { goods: { tex: [], buys: [], sellers: [], srv: [], emb: [], low: 0, yards: {} }, mon: { who: [], lines: [], att: [] } };
  var data = null, hashes = {}, want = {}, busy = false, failed = "", tried = 0;
  async function load() {
    if (busy) return;
    busy = true; tried = Date.now();
    var old = data;
    try {
      for (var t = 0; ; t++) {
        try { await fetchAll(); break; }
        catch (e) { if (e !== "changing" || t >= 4) throw e; await new Promise(function (r) { setTimeout(r, 1500); }); }   // the shop is sending right now
      }
      failed = "";
    } catch (e) {
      if (e === "changing") failed = "";
      else if (e.code === 401) { busy = false; signOut(); return; }
      else if (e.code === 403) { busy = false; signOut(T("stopped")); return; }
      else if (e.code === 404) failed = T("none");
      else if (e.code === 0) failed = T("offline");
      else failed = e.code ? "Firebase " + e.code + " " + e.text : String(e);
    }
    busy = false;
    if (data && !failed && Object.keys(want).some(function (n) { return !data[n]; })) { load(); return; }
    if (old && data !== old) news(old);
    draw();
  }
  async function fetchAll() {
    var m = await doc("meta"), meta = JSON.parse(m.v), next = { meta: meta, at: m.at }, names = CORE.concat(Object.keys(want));
    for (var i = 0; i < names.length; i++) {
      var n = names[i], s = meta.sets[n];
      if (!s) { next[n] = EMPTY[n] || []; continue; }   // an older Active does not send it
      if (data && data[n] && hashes[n] === s.h) { next[n] = data[n]; continue; }
      var ids = [];
      for (var k = 0; k < s.n; k++) ids.push(n + "." + k);
      var parts = await Promise.all(ids.map(doc));
      for (k = 0; k < parts.length; k++) if (parts[k].h !== s.h) throw "changing";
      next[n] = JSON.parse(parts.map(function (p) { return p.v; }).join(""));
    }
    names.forEach(function (x) { if (meta.sets[x]) hashes[x] = meta.sets[x].h; });
    data = next;
  }
  /* true = these lists are here; else they are fetched and the screen is drawn again */
  function need(list) {
    var miss = list.filter(function (n) { return !data[n]; });
    if (!miss.length) return true;
    miss.forEach(function (n) { want[n] = 1; });
    if (!failed || Date.now() - tried > 15000) setTimeout(load, 0);
    return false;
  }
  function waiting() { return el("p", "empty", failed || T("wait")); }
  function later(list, make) { return need(list) ? make() : waiting(); }

  // rows as Active sends them (AdminPage.cs, AdminMore.cs)
  var O = A.O = { no: 0, br: 1, date: 2, appt: 3, name: 4, mob: 5, net: 6, paid: 7, pcs: 8, cut: 9, sewn: 10, given: 11, st: 12, off: 13, items: 14, mea: 15, fin: 16, note: 17, sent: 18, cust: 19, prova: 20, pday: 21, pcut: 22, pdone: 23, psent: 24,
                  gift: 25, hinge: 26, zip: 27, sum: 28, win: 29, prio: 30, made: 31, fac: 32, by: 33, pq: 34, hasM: 35, hd: 36, emd: 37, emw: 38, disc: 39, ptex: 40 };
  var P2 = A.P2 = { no: 0, date: 1, br: 2, order: 3, name: 4, total: 5, cash: 6, card: 7, tr: 8, other: 9, disc: 10, type: 11, note: 12, kind: 13, by: 14, q: 15 };
  var W = A.W = { day: 0, emp: 1, kind: 2, qty: 3, order: 4, season: 5, min: 6 }, N = A.N = { emp: 0, order: 1, kind: 2, season: 3, qty: 4, at: 5 };
  var S = A.S = { ym: 0, emp: 1, name: 2, br: 3, type: 4, pcs: 5, work: 6, basic: 7, com: 8, bonus: 9, ded: 10, abs: 11, adv: 12, net: 13, paid: 14, left: 15, advLeft: 16, guess: 17 };
  var WAYS = A.WAYS = [["cash", P2.cash], ["card", P2.card], ["transfer", P2.tr], ["otherPay", P2.other]];
  var KINDS = A.KINDS = ["MEASURE", "CUT", "STITCH", "HINGE", "EMBROIDERY", "FINISH", "ARRIVE"];
  var ui = A.ui = { open: 0, group: "", log: "", tab: "home", branch: "", q: "", chip: "every", n: 40, ym: "", per: {} };

  function mine(a, i) { return ui.branch === "" ? a : a.filter(function (r) { return String(r[i]) === ui.branch; }); }
  function between(a, i, r) { return a.filter(function (x) { var d = dayOf(x[i]); return d >= r[0] && d <= r[1]; }); }
  function isOpen(o) { return !o[O.off] && o[O.given] < o[O.pcs]; }
  function owes(o) { return o[O.off] || o[O.gift] ? 0 : Math.max(0, o[O.net] - o[O.paid]); }
  function isDebt(o) { return owes(o) > 0.5; }
  function isLate(o) { var d = dayOf(o[O.appt]); return isOpen(o) && d.length === 10 && d < today(); }
  function isReady(o) { return isOpen(o) && o[O.pcs] > 0 && o[O.sewn] >= o[O.pcs] && !(data.meta.hingeFirst && o[O.hd] < o[O.hinge]); }
  function isWeek(o) { var d = dayOf(o[O.appt]), t = today(); return isOpen(o) && d >= t && d <= add(t, 7); }
  var FILTER = { late: isLate, week: isWeek, work: isOpen, ready: isReady, unpaidChip: isDebt, noMeas: function (o) { return isOpen(o) && !o[O.hasM] && !o[O.mea]; }, fitChip: function (o) { return isOpen(o) && o[O.prova] === 1; }, offChip: function (o) { return !!o[O.off]; } };
  function branchOf(id) { return data.meta.branches.filter(function (x) { return String(x[0]) === String(id); })[0]; }
  function branchName(id) { var b = branchOf(id); return b ? b[1] : id; }
  function factories() { return data.meta.branches.filter(function (b) { return b[2] === "factory" && b[4] !== 0; }); }
  function shops() { return data.meta.branches.filter(function (b) { return b[2] !== "factory" && b[4] !== 0; }); }
  function homeBranch() { var s = shops(); return ui.branch && s.some(function (b) { return String(b[0]) === ui.branch; }) ? +ui.branch : (s[0] || data.meta.branches[0])[0]; }
  function empName(id) {
    var e = data.meta.emps.filter(function (x) { return x[0] === id; })[0], p = e ? null : data.pay.filter(function (x) { return x[S.emp] === id; })[0];
    return e ? e[1] : p ? p[S.name] : "#" + id;
  }
  function orderOf(no) { return data.orders.filter(function (o) { return o[O.no] === no; })[0]; }
  function span(min) {   // 45 min | 2:15 h | 1 d 3 h
    min = Math.max(0, Math.round(min)); var u = en() ? EN.units : AR.units, h = Math.floor(min / 60);
    return min < 60 ? min + " " + u[0] : h < 24 ? h + ":" + ("0" + min % 60).slice(-2) + " " + u[1] : Math.floor(h / 24) + " " + u[2] + (h % 24 ? " " + h % 24 + " " + u[1] : "");
  }
  function seasons(rows) { return ["S", "W"].map(function (k) { var q = sum(rows, function (x) { return x[W.season] === k ? x[W.qty] : 0; }); return q ? T(k) + " " + P.txt(q) : ""; }).filter(Boolean).join(" · "); }
  function byDue(x, y) { var i = dayOf(x[O.appt]), j = dayOf(y[O.appt]); return i < j ? -1 : i > j ? 1 : (y[O.prio] || 0) - (x[O.prio] || 0) || x[O.no] - y[O.no]; }
  function go(tab, chip) { ui.tab = tab; ui.n = 40; if (chip) { ui.chip = chip; ui.q = ""; } document.body.classList.remove("menu"); draw(); window.scrollTo(0, 0); }
  function wide() { return window.innerWidth > 860; }
  function weekday(d, how) { return new Intl.DateTimeFormat(en() ? "en-GB" : "ar-SA-u-ca-gregory", { weekday: how || "long", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z")); }
  function clock(iso) { return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)); }

  // ---------------------------------------------------------------- pieces of the screens
  function tile(label, value, small, cls, click) {
    var t = el(click ? "button" : "div", "tile " + (cls || ""), el("span", "", label), el("b", "", value), small ? el("small", "", small) : null);
    if (click) { t.type = "button"; t.onclick = click; }
    return t;
  }
  function grid(list) { var g = el("div", "grid"); list.forEach(function (x) { if (x) g.appendChild(x); }); return g; }
  function table(head, rows, foot, click) {   // head: [text, is a number | "t" = long text]
    var t = el("table"), tr = el("tr"), b = el("tbody"), cls = function (h) { return h[1] === "t" ? "t" : h[1] ? "n" : ""; };
    head.forEach(function (h) { var c = el("th", cls(h), h[0]); c.scope = "col"; tr.appendChild(c); });
    t.appendChild(el("thead", "", tr));
    rows.concat(foot ? [foot] : []).forEach(function (r, n) {
      var x = el("tr"); r.forEach(function (c, i) { x.appendChild(el(r === foot ? "th" : "td", cls(head[i]), c)); });
      if (click && r !== foot) { x.className = "row"; x.onclick = function (e) { if (!e.target.closest("button, a, input")) click(n); }; }
      b.appendChild(x);
    });
    t.appendChild(b);
    return el("div", "wrap", t);
  }
  function chips(list, now, pick) {   // a word's key, or [value, text]
    var b = el("div", "bar");
    list.forEach(function (k) {
      var v = typeof k === "string" ? k : k[0], c = btn(typeof k === "string" ? T(k) : k[1], "chip", function () { pick(v); });
      c.setAttribute("aria-pressed", String(v === now));
      b.appendChild(c);
    });
    return b;
  }
  function range(k) {
    var t = today(), m = t.slice(0, 8) + "01";
    if (k === "yesterday") return [add(t, -1), add(t, -1)];
    if (k === "d7") return [add(t, -6), t];
    if (k === "month") return [m, t];
    if (k === "last") { var e = add(m, -1); return [e.slice(0, 8) + "01", e]; }
    if (k === "next7") return [t, add(t, 7)];
    if (k === "year") return [t.slice(0, 5) + "01-01", t];
    return [t, t];
  }
  // from – to, with the usual days as buttons; every screen remembers its own
  function perOf(key, first) { var p = ui.per[key] = ui.per[key] || { k: first || "today" }; return p.k === "own" ? [p.a, p.b] : range(p.k); }
  function period(key, list) {
    var p = ui.per[key], r = perOf(key), b = chips(list || ["today", "yesterday", "d7", "month", "last"], p.k, function (k) { p.k = k; ui.n = 40; draw(); });
    ["from", "to"].forEach(function (w, i) {
      var d = el("input"); d.type = "date"; d.value = r[i]; d.setAttribute("aria-label", T(w));
      d.onchange = function () { if (d.value.length !== 10) return; p.a = i ? r[0] : d.value; p.b = i ? d.value : r[1]; if (p.a > p.b) p[i ? "a" : "b"] = d.value; p.k = "own"; ui.n = 40; draw(); };
      b.appendChild(el("label", "", T(w), d));
    });
    return b;
  }
  function select(list, now, pick, label) {
    var s = el("select"); list.forEach(function (x) { var o = el("option", "", x[1]); o.value = x[0]; s.appendChild(o); });
    s.value = now; s.setAttribute("aria-label", label); s.onchange = function () { pick(s.value); }; return s;
  }
  function search(key, label, fill) {
    var q = el("input"); q.type = "search"; q.value = ui[key] || ""; q.placeholder = label; q.setAttribute("aria-label", label);
    q.oninput = function () { ui[key] = q.value; ui.n = 40; fill(); };
    return q;
  }
  function title(text) { var h = el("div", "bar", el("h2", "", text)); h.firstChild.style.margin = "0"; h.firstChild.style.flex = "1"; for (var i = 1; i < arguments.length; i++) if (arguments[i]) h.appendChild(arguments[i]); return h; }
  function print(head, node) {
    var p = $("print"); p.textContent = "";
    var all = node.cloneNode(true); all.querySelectorAll("input, textarea").forEach(function (x) { x.setAttribute("value", x.value); });
    if (head) p.appendChild(el("h1", "", head)); if (head) p.appendChild(el("p", "", data.meta.shop + " – ", show(today())));
    p.appendChild(all); window.print();
  }
  function csv(name, box) {
    var rows = [].map.call(box.querySelectorAll("tr"), function (tr) { return [].map.call(tr.children, function (c) { var s = c.textContent.replace(/(\d),(?=\d{3})/g, "$1"); if (/^[=+@\t]|^-(?!\d)/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }).join(","); });
    var a = el("a"); a.href = URL.createObjectURL(new Blob(["﻿" + rows.join("\r\n")], { type: "text/csv" })); a.download = name + "_" + today() + ".csv"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 20000);
  }
  function tools(name, box) { return el("div", "bar", btn(T("print"), "", function () { print(name, box); }), btn("Excel (CSV)", "", function () { csv(name, box); })); }
  function sums(p) {
    var r = p.filter(function (x) { return x[P2.type] === 1; }), v = p.filter(function (x) { return x[P2.type] !== 1; }), tot = function (x) { return x[P2.total]; };
    return { recv: sum(r, tot), spent: sum(v, tot), r: r, v: v };
  }
  function netOf(o) { return o[O.net]; }
  // one bar a day; the touched day's sum stands above (← → on a keyboard)
  function bars(title, days, vals) {
    var n = days.length, at = n - 1, top = Math.max.apply(null, vals.concat([1])), box = el("div", "chart"), say = el("div", "say"), plot = el("div", "bars"), cols = [];
    function pick(i) {
      at = Math.max(0, Math.min(n - 1, i));
      cols.forEach(function (c, k) { c.className = k === at ? "on" : ""; });
      say.textContent = ""; say.appendChild(frag(show(days[at]), " ", el("b", "", num(vals[at]))));
    }
    vals.forEach(function (v) { var c = el("div"), b = el("i"); b.style.height = v > 0 ? Math.max(2, v / top * 100) + "%" : "0"; c.appendChild(b); plot.appendChild(c); cols.push(c); });
    function rtl() { return document.documentElement.dir === "rtl"; }
    function touch(e) { var r = plot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; pick(Math.floor((rtl() ? 1 - x : x) * n)); }
    plot.addEventListener("pointermove", touch); plot.addEventListener("pointerdown", touch);
    plot.tabIndex = 0; plot.setAttribute("role", "img"); plot.setAttribute("aria-label", title + ": " + P.txt(sum(vals, function (v) { return v; })));
    plot.addEventListener("keydown", function (e) { var d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (d) { e.preventDefault(); pick(at + (rtl() ? -d : d)); } });
    say.setAttribute("aria-live", "polite");
    box.appendChild(say); box.appendChild(plot);
    box.appendChild(el("div", "ends", el("span", "", show(days[0])), el("span", "", show(days[n - 1]))));
    pick(at);
    return box;
  }
  // [name, value, words at the end]: the longest first
  function hbars(rows, n) {
    var p = el("div", "panel"), top = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
    rows.slice(0, n || 12).forEach(function (r) { var u = el("u"); u.style.width = Math.max(1, r[1] / top * 100) + "%"; p.appendChild(el("div", "hb", el("span", "", r[0]), el("b", "", r[2] || num(r[1])), el("i", "", u))); });
    if (!rows.length) p.appendChild(el("p", "empty", T("empty")));
    return p;
  }
  function group(rows, key, val) { var m = {}; rows.forEach(function (x) { var k = key(x); m[k] = (m[k] || 0) + (+val(x) || 0); }); return Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }

  // ---------------------------------------------------------------- the first screen
  function pcsOf(a) { return frag(num(sum(a, function (o) { return o[O.pcs]; })), " " + T("pcs")); }
  function toOrders(k) { return function () { go("orders", k); }; }
  function home(main) {
    var t = today(), os = mine(data.orders, O.br), ps = mine(data.pays, P2.br), td = sums(between(ps, P2.date, [t, t])), mo = sums(between(ps, P2.date, range("month")));
    var live = os.filter(function (o) { return !o[O.off]; }), newT = between(live, O.date, [t, t]), newM = between(live, O.date, range("month"));
    var due = live.filter(function (o) { return isOpen(o) && dayOf(o[O.appt]) === t; }), late = live.filter(isLate), work = live.filter(isOpen), ready = live.filter(isReady), debt = live.filter(isDebt);
    var toMoney = function (k) { return function () { ui.per.money = { k: k }; go("money"); }; };
    if (can()) main.appendChild(el("div", "bar", btn("+ " + T("newOrder"), "go", function () { go("new"); }), btn(T("till"), "", function () { go("till"); }), btn(T("plan"), "", function () { go("plan"); }), btn(T("msgs"), "", function () { go("msgs"); })));
    main.appendChild(el("h2", "", T("today")));
    main.appendChild(grid([
      tile(T("recv"), num(td.recv), frag(T("cash") + " ", num(sum(td.r, function (x) { return x[P2.cash]; })), " · " + T("card") + " ", num(sum(td.r, function (x) { return x[P2.card]; }))), "good", toMoney("today")),
      tile(T("spent"), num(td.spent), null, td.spent > 0 ? "bad" : "", toMoney("today")),
      tile(T("newOrders"), num(newT.length), pcsOf(newT), "gold"),
      tile(T("due"), num(due.length), pcsOf(due), "", toOrders("week"))]));
    main.appendChild(el("h2", "", T("orders")));
    main.appendChild(grid([
      tile(T("late"), num(late.length), pcsOf(late), late.length ? "bad" : "", toOrders("late")),
      tile(T("work"), num(work.length), pcsOf(work), "", toOrders("work")),
      tile(T("ready"), num(ready.length), pcsOf(ready), "good", toOrders("ready")),
      tile(T("unpaid"), num(sum(debt, owes)), frag(num(debt.length), " " + T("ordersN")), "gold", toOrders("unpaidChip"))]));
    // the open orders' pieces, step by step
    var all = sum(work, function (o) { return o[O.pcs]; }), pipe = el("div", "pipe"); pipe.style.marginTop = "10px";
    [["measured", O.mea], ["cut", O.cut], ["sewn", O.sewn], ["finished", O.fin], ["hingeZip", -1], ["given", O.given]].forEach(function (x) {
      var want = x[1] < 0 ? sum(work, function (o) { return o[O.hinge]; }) : all, v = x[1] < 0 ? sum(work, function (o) { return Math.min(o[O.hd], o[O.hinge]); }) : sum(work, function (o) { return Math.min(o[x[1]], o[O.pcs]); }), u = el("u");
      u.style.width = (want ? v / want * 100 : 0) + "%";
      pipe.appendChild(btn("", "", function () { go("board"); })); pipe.lastChild.appendChild(frag(el("span", "", T(x[0])), el("b", "", num(v), el("small", "", " / " + P.txt(want))), el("i", "", u)));
    });
    main.appendChild(pipe);
    main.appendChild(el("h2", "", T("d30")));
    var got = {}, days = [];
    ps.forEach(function (x) { if (x[P2.type] === 1) { var d = dayOf(x[P2.date]); got[d] = (got[d] || 0) + x[P2.total]; } });
    for (var b = 29; b >= 0; b--) days.push(add(t, -b));
    main.appendChild(bars(T("d30"), days, days.map(function (d) { return got[d] || 0; })));
    main.appendChild(el("h2", "", T("month")));
    main.appendChild(grid([
      tile(T("sales"), num(sum(newM, netOf)), frag(num(newM.length), " " + T("ordersN")), "gold"),
      tile(T("recv"), num(mo.recv), null, "good", toMoney("month")),
      tile(T("spent"), num(mo.spent), null, "", toMoney("month")),
      tile(T("net"), num(mo.recv - mo.spent), null, mo.recv < mo.spent ? "bad" : "")]));
    var rows = [], two = el("div", "cols"), left = el("div"), right = el("div");
    for (var i = 0; i < 7; i++) { var d = add(t, -i), x = sums(between(ps, P2.date, [d, d])); rows.push([show(d), num(between(live, O.date, [d, d]).length), num(x.recv), num(x.spent)]); }
    left.appendChild(el("h2", "", T("d7")));
    left.appendChild(table([[T("date")], [T("newOrders"), 1], [T("recv"), 1], [T("spent"), 1]], rows));
    if (ui.branch === "" && shops().length > 1) {
      right.appendChild(el("h2", "", T("branch") + " – " + T("month")));
      right.appendChild(table([[T("branch")], [T("newOrders"), 1], [T("sales"), 1], [T("recv"), 1]], shops().map(function (b) {
        var bo = newM.filter(function (o) { return o[O.br] === b[0]; }), bp = sums(mo.r.filter(function (p) { return p[P2.br] === b[0]; }));
        return [b[1], num(bo.length), num(sum(bo, netOf)), num(bp.recv)];
      })));
    }
    two.appendChild(left); two.appendChild(right); main.appendChild(two);
  }

  // ---------------------------------------------------------------- one order
  function stateTag(o) {
    return o[O.off] ? el("span", "tag r", T("cancelled")) : isLate(o) ? el("span", "tag r", T("late")) : isReady(o) ? el("span", "tag g", T("ready")) : isOpen(o) ? el("span", "tag", T("work")) : el("span", "tag g", T("delivered"));
  }
  function mobOf(v) { return String(v || "").replace(/[^\d+]/g, ""); }
  function stamp(s) { return frag(show(s), " ", ltr(String(s).slice(11, 16))); }
  function orderIn(o) {
    var left = owes(o), l = el("dl"), row = function (k, v) { l.appendChild(el("dt", "", T(k))); l.appendChild(el("dd", "", v)); };
    var mob = mobOf(o[O.mob]), of = function (v, n) { return frag(num(v), " / ", num(n === undefined ? o[O.pcs] : n)); };
    row("status", data.meta.status[o[O.st]] || "—");
    row("date", stamp(o[O.date])); row("appt", o[O.appt] ? frag(show(o[O.appt]), " " + weekday(dayOf(o[O.appt]))) : "—");
    if (mob) { var a = el("a", "", mob); a.href = "tel:" + mob; a.dir = "ltr"; row("mobile", a); }
    if (data.meta.branches.length > 1) row("branch", branchName(o[O.br]));
    if (o[O.made]) row("madeAt", frag(branchName(o[O.made]), " ", o[O.fac] ? el("span", "tag a", T(o[O.fac] === "sent" ? "facSent" : "facBack")) : null));
    row("total", frag(num(o[O.net]), o[O.gift] ? el("span", "tag y", T("gift")) : "")); if (o[O.disc]) row("discount", num(o[O.disc])); row("paid", num(o[O.paid])); row("left", num(left));
    row("measured", of(o[O.mea])); row("cut", of(o[O.cut])); row("sewn", of(o[O.sewn])); if (o[O.hinge]) row("hinge", of(o[O.hd] || 0, o[O.hinge])); if (o[O.zip]) row("zip", num(o[O.zip])); if (o[O.emw]) row("embroidery", of(o[O.emd], o[O.emw]));
    row("finished", of(o[O.fin])); row("given", of(o[O.given]));
    if (o[O.sum] && o[O.win]) row("season", T("S") + " " + P.txt(o[O.sum]) + " · " + T("W") + " " + P.txt(o[O.win]));
    if (o[O.prova] === 1) row("fitPiece", frag(ltr("×" + (o[O.pq] || 1)), " ", show(o[O.pday]), " ", el("span", "tag " + (o[O.pdone] ? "g" : "a"), T(o[O.pdone] ? "fitDone" : o[O.pcut] ? "fitCut" : "fitWait")), o[O.psent] ? frag(" ✉ ", show(o[O.psent])) : ""));
    var did = {}, who = el("div");
    data.work.forEach(function (w) { if (w[W.order] === o[O.no]) { var k = w[W.kind] + "|" + w[W.emp]; (did[k] = did[k] || { kind: w[W.kind], emp: w[W.emp], q: 0, m: 0, d: w[W.day] }).q += w[W.qty]; did[k].m += w[W.min]; } });
    (data.meta.now || []).forEach(function (w) { if (w[N.order] === o[O.no]) who.appendChild(el("div", "", T("nowWork") + ": " + K(w[N.kind]) + " – " + empName(w[N.emp]) + " ", ltr("×" + P.txt(w[N.qty])), " (" + span((Date.now() - Date.parse(w[N.at])) / 60000) + ")")); });
    KINDS.concat([""]).forEach(function (k) { Object.keys(did).forEach(function (x) { var w = did[x]; if (w.kind === k || (!k && KINDS.indexOf(w.kind) < 0)) who.appendChild(el("div", "", K(w.kind) + ": " + empName(w.emp) + " ", ltr("×" + P.txt(w.q)), " (", show(w.d), w.m ? " · " + span(w.m) : "", ")")); }); });
    if (who.children.length) row("byWho", who);
    if (o[O.sent]) row("readySent", stamp(o[O.sent]));
    if (o[O.items]) row("items", o[O.items]);
    if (o[O.note]) row("notes", o[O.note]);
    if (o[O.by]) row("madeBy", o[O.by]);
    return el("div", "in", l, A.lines ? A.lines(o) : null, orderActs(o, mob));
  }
  function orderCard(o) {
    var left = owes(o), d = el("details");
    d.appendChild(el("summary", "", el("span", "", ltr("#" + o[O.no]), " ", el("b", "", o[O.name] || "—")), el("span", "e", stateTag(o)),
      el("span", "m", show(o[O.appt]), " · ", num(o[O.pcs]), " " + T("pcs")), el("span", "e m", left > 0.5 ? frag(T("left") + " ", num(left)) : o[O.off] ? "" : T("done"))));
    function fill() { if (d.children.length < 2) d.appendChild(orderIn(o)); }
    // an opened order stays open when the page is drawn again
    if (ui.open === o[O.no]) { fill(); d.open = true; }
    d.addEventListener("toggle", function () { if (d.open) { ui.open = o[O.no]; fill(); } else if (ui.open === o[O.no]) ui.open = 0; });
    return d;
  }
  /* the same on top of any screen; drawn again when something changed */
  var top = null;
  function openOrder(no) {
    var d = top && top.d.open ? top.d : el("dialog", "mid");
    top = { no: no, d: d };
    if (!d.open) { d.addEventListener("close", function () { d.remove(); if (top && top.d === d) top = null; }); document.body.appendChild(d); d.showModal(); }
    fillTop();
  }
  function fillTop() {
    if (!top) return;
    var o = orderOf(top.no), d = top.d; d.textContent = "";
    d.appendChild(el("div", "head", el("h2", "", ltr("#" + top.no), " " + (o ? o[O.name] : "")), o ? stateTag(o) : null, btn("✕", "x", function () { d.close(); })));
    d.lastChild.lastChild.setAttribute("aria-label", T("close"));
    d.appendChild(o ? orderIn(o) : el("p", "empty", T("pickOrder")));
  }
  function orderLink(no) { return btn("#" + no, "lk", function () { openOrder(no); }); }
  function orderTable(a, click) {
    var many = data.meta.branches.length > 1;
    return table([[T("orderNo")], [T("custName")], [T("mobile")], [T("date")], [T("appt")], [T("pcs"), 1], [T("cut"), 1], [T("sewn"), 1], [T("total"), 1], [T("left"), 1], [T("status")]].concat(many ? [[T("branch")]] : []), a.map(function (o) {
      return [orderLink(o[O.no]), o[O.name] || "—", ltr(o[O.mob]), show(o[O.date]), show(o[O.appt]), num(o[O.pcs]), num(o[O.cut]), num(o[O.sewn]), num(o[O.net]), num(owes(o)), stateTag(o)].concat(many ? [branchName(o[O.br])] : []);
    }), null, function (i) { (click || openOrder)(a[i][O.no]); });
  }

  // ---------------------------------------------------------------- changes: a small form, then a request to the owner's PC
  function can() { return data && data.meta.edit === 1; }
  function W2() { return { ok: T("ok"), cancel: T("cancel"), number: T("badNumber"), pick: T("fromList") }; }
  function money4(v) { return [{ k: "c", label: T("cash"), type: "num", value: v || "" }, { k: "p", label: T("card"), type: "num" }, { k: "t", label: T("transfer"), type: "num" }, { k: "x", label: T("otherPay"), type: "num" }]; }
  function total(v) { return Math.round((v.c + v.p + v.t + v.x) * 100) / 100; }
  function ask(title, fields, check, k, more, label) {
    var d = P.ask(title, fields, W2(), check, function (v) { P.send(k, Object.assign(more || {}, v), title + " – " + label(v)); });
    d.className = "ask"; return d;
  }
  function emps(kinds) { return data.meta.emps.filter(function (e) { return !kinds || kinds.indexOf(e[3]) >= 0; }).map(function (e) { return [String(e[0]), e[1]]; }); }
  // the shop's own WhatsApp words (Wa.cs), with this order's name, number, pieces and money
  function waText(o, code) {
    var t = data.meta.wa[code] || "", pcs = o[O.pcs], rest = Math.max(1, pcs - o[O.given]), n = Math.min(rest, Math.max(1, o[O.sewn] - o[O.given])), line = "", d = dayOf(o[O.appt]);
    if (code === "ready") {
      if (pcs > 1) line = n >= pcs ? "جميع القطع جاهزة (" + pcs + " قطع)" : "عدد القطع الجاهزة: " + n + " من أصل " + pcs + " قطع";
      var cut = t.indexOf("\n\n");
      t = t.indexOf("{ready_pcs}") >= 0 ? t.split("{ready_pcs}").join(line) : !line ? t : cut >= 0 ? t.slice(0, cut) + "\n" + line + t.slice(cut) : t + "\n" + line;
    }
    if (d.length === 10) t = t.split("{day_ar}").join(["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"][new Date(d + "T12:00:00Z").getUTCDay()]).split("{date}").join(d.replace(/-/g, "/"));
    [["{order}", o[O.no]], ["{pcs}", pcs], ["{amount}", Math.round(owes(o) * 100) / 100], ["{name}", o[O.name] || ""]].forEach(function (x) { t = t.split(x[0]).join(String(x[1])); });
    return t;
  }
  function waLink(mob, text, label, done) {
    var w = el("a", "btn wa", label);
    w.href = "https://wa.me/" + mobOf(mob).replace(/^\+|^00/, "").replace(/^0(?=5\d{8}$)/, "966") + (text ? "?text=" + encodeURIComponent(text) : "");
    w.target = "_blank"; w.rel = "noopener noreferrer";
    if (done) w.addEventListener("click", done);
    return w;
  }
  function waSend(o, code) {   // the message of one kind, noted on the PC when it is opened
    var label = T("w_" + code);
    return waLink(o[O.mob], waText(o, code), label, can() ? function () { P.send("wa", { o: o[O.no], t: code }, label + " #" + o[O.no]); } : null);
  }
  function payForm(o) {
    var left = owes(o), no = o[O.no];
    ask(T("aPay") + " #" + no, [{ type: "info", label: T("leftIs", P.txt(left)) }].concat(money4(), [{ k: "d", label: T("discount"), type: "num" }, { k: "n", label: T("note"), type: "text" }]),
      function (v) { var s = total(v) + v.d; return s <= 0 ? T("typeAmount") : s > left + 0.01 ? T("tooMuch", P.txt(left)) : null; },
      "pay", { o: no }, function (v) { return P.txt(total(v)) + (v.d ? " + " + T("discount") + " " + P.txt(v.d) : ""); });
  }
  function giveForm(o) {
    var left = owes(o), rest = o[O.pcs] - o[O.given];
    ask(T("aDeliver") + " #" + o[O.no], [{ k: "q", label: T("pieces"), type: "int", value: rest }].concat(left > 0.5 ? [{ type: "info", label: T("leftIs", P.txt(left)) }].concat(money4(), [{ k: "f", label: T("owesOk"), type: "check" }]) : []),
      function (v) { if (left <= 0.5) return v.q <= 0 ? T("typeQty") : v.q > rest ? T("onlyLeft", rest) : null;
        return v.q <= 0 ? T("typeQty") : v.q > rest ? T("onlyLeft", rest) : total(v) > left + 0.01 ? T("tooMuch", P.txt(left)) : left - total(v) > 0.5 && !v.f ? T("owesNow", P.txt(left - total(v))) : null; },
      "deliver", { o: o[O.no] }, function (v) { return "×" + v.q + (v.c !== undefined && total(v) > 0 ? " + " + P.txt(total(v)) : ""); });
  }
  function orderActs(o, mob) {
    var b = el("div", "bar acts"), no = o[O.no], tag = "#" + no, left = owes(o), pcs = o[O.pcs];
    if (mob) {
      var wa = data.meta.wa;
      b.appendChild(waLink(mob, "", T("aWhats")));
      if (wa && !o[O.off]) {
        if (isReady(o)) b.appendChild(waSend(o, "ready"));
        if (left > 0.5) b.appendChild(waSend(o, "due"));
        if (wa.sample && o[O.prova] === 1 && o[O.pdone] && isOpen(o)) { b.appendChild(waSend(o, "sample")); b.appendChild(waSend(o, "feedback")); }
        if (wa.delay && isOpen(o) && !isReady(o) && dayOf(o[O.appt]) >= today()) b.appendChild(waSend(o, "delay"));
      }
    }
    if (can() && !o[O.off]) {
      if (left > 0.5) b.appendChild(btn(T("aPay"), "", function () { payForm(o); }));
      if (isOpen(o)) {
        b.appendChild(btn(T("aStep"), "", function () {
          var st = [[2, "measured", O.mea], [3, "cut", O.cut], [4, "sewn", O.sewn], [7, "finished", O.fin]].filter(function (x) { return pcs - o[x[2]] > 0; });
          if (!st.length) return;
          ask(T("aStep") + " " + tag, [{ k: "s", label: T("step"), type: "select", options: st.map(function (x) { return [String(x[0]), T(x[1]) + " (" + P.txt(pcs - o[x[2]]) + ")"]; }) },
            { k: "q", label: T("pieces"), type: "int", value: pcs - o[st[0][2]] }, { k: "e", label: T("who"), type: "select", options: [["", T("noOne")]].concat(emps()) }],
            function (v) { var x = st.filter(function (y) { return String(y[0]) === v.s; })[0]; return !x || v.q <= 0 ? T("typeQty") : v.q > pcs - o[x[2]] ? T("onlyLeft", pcs - o[x[2]]) : null; },
            "step", { o: no }, function (v) { return T(st.filter(function (y) { return String(y[0]) === v.s; })[0][1]) + " ×" + v.q; });
        }));
        b.appendChild(btn(T("aDeliver"), "", function () { giveForm(o); }));
      }
      b.appendChild(btn(T("aDue"), "", function () { ask(T("aDue") + " " + tag, [{ k: "d", label: T("appt"), type: "date", value: dayOf(o[O.appt]) }], function (v) { return v.d.length === 10 ? null : T("badNumber"); }, "due", { o: no }, function (v) { return v.d; }); }));
      b.appendChild(btn(T("aCust"), "", function () {
        ask(T("aCust") + " " + tag, [{ k: "name", label: T("custName"), type: "text", value: o[O.name] }, { k: "mob", label: T("mobile"), type: "text", value: o[O.mob] }, { k: "f", label: T("sameMobile"), type: "check" }],
          function (v) { v.mob = P.digits(v.mob); return v.name ? null : T("typeName"); }, "cust", { o: no }, function (v) { return v.name + " " + v.mob; });
      }));
      b.appendChild(btn(T("aNote"), "", function () { ask(T("aNote") + " " + tag, [{ k: "n", label: T("notes"), type: "area" }], function (v) { return v.n ? null : T("typeNote"); }, "note", { o: no }, function (v) { return v.n.slice(0, 40); }); }));
    }
    if (A.moreActs) A.moreActs(o, b);
    return b;
  }
  function moneyActs(main) {
    if (!can()) return;
    main.appendChild(el("div", "bar", btn(T("aExp"), "", function () {
      var br = data.meta.branches.length > 1 ? [{ k: "b", label: T("branch"), type: "select", value: ui.branch || String(data.meta.branches[0][0]), options: data.meta.branches.map(function (b) { return [String(b[0]), b[1]]; }) }] : [];
      ask(T("aExp"), br.concat([{ k: "cat", label: T("cat"), type: "select", options: data.meta.cats.map(function (c) { return [c, c]; }) }, { k: "payee", label: T("payee"), type: "text" }], money4().slice(0, 3), [{ k: "n", label: T("note"), type: "text" }]),
        function (v) { v.x = 0; return total(v) <= 0 ? T("typeAmount") : null; }, "exp", { b: data.meta.branches[0][0] }, function (v) { return v.cat + " " + P.txt(total(v)); });
    })));
  }
  function cancelBtn(x) {
    var b = btn("✕", "x", function () {
      ask(T("aCancel") + " " + x[P2.no], [{ type: "info", label: T(x[P2.type] === 1 ? "receipt" : "voucher") + " – " + P.txt(x[P2.total]) + " – " + x[P2.name] }, { k: "why", label: T("why"), type: "text" }],
        function (v) { return v.why ? null : T("typeWhy"); }, "cancel", { id: x[P2.no] }, function () { return P.txt(x[P2.total]); });
    });
    b.setAttribute("aria-label", T("aCancel") + " " + x[P2.no]);
    return b;
  }
  function ways3() { return [["Cash", T("cash")], ["Span", T("card")], ["Bank Transfer", T("transfer")]]; }
  /* who = only this worker (his own page) */
  function workerActs(main, who) {
    if (!can()) return;
    var bar = el("div", "bar"), t = today(), m = t.slice(0, 7), kinds = ["MEASURE", "CUT", "STITCH", "HINGE", "EMBROIDERY", "ARRIVE"];
    var name = function (e) { return (data.meta.emps.filter(function (x) { return String(x[0]) === e; })[0] || ["", e])[1]; };
    var months = [0, -1].map(function (n) { return add(m + "-01", n * 15).slice(0, 7); }), way = ways3();
    var after = [m]; for (var i = 0; i < 5; i++) after.push(add(after[i] + "-28", 6).slice(0, 7));
    var his = function (id) { return !who || String(id) === String(who); };
    var sel = function (list) { list = list.filter(function (x) { return his(x[0].split(":")[0]); }); return { k: "e", label: T("worker"), type: "select", options: who ? list : [["", "—"]].concat(list) }; };
    var good = function (v) { return !v.e ? T("pickWorker") : v.a <= 0 ? T("typeAmount") : null; }, says = function (v) { return name(v.e) + " " + P.txt(v.a); };
    var a = { k: "a", label: T("amount"), type: "num" }, n = { k: "n", label: T("note"), type: "text" }, ym = { k: "ym", label: T("monthOf"), type: "select", options: months.map(function (x) { return [x, x]; }) }, how = { k: "m", label: T("method"), type: "select", options: way };
    bar.appendChild(btn(T("aWork"), "", function () {
      ask(T("aWork"), [sel([].concat.apply([], data.meta.emps.map(function (e) { return (e[4] || [e[3]]).filter(function (k) { return kinds.indexOf(k) >= 0; }).map(function (k) { return [e[0] + ":" + k, e[1] + " – " + K(k)]; }); }))),
        { k: "o", label: T("orderNo"), type: "int" }, { k: "q", label: T("pieces"), type: "num" }, { k: "d", label: T("dayDone"), type: "date", value: today(5) }, { k: "s", label: T("season"), type: "select", options: [["", "—"], ["S", T("S")], ["W", T("W")]] }, { k: "fit", label: T("fitting"), type: "check" }],
        function (v) { var p = v.e.split(":"); v.e = p[0]; v.k = p[1] || ""; return !v.e ? T("pickWorker") : !data.orders.some(function (o) { return o[O.no] === v.o; }) ? T("pickOrder") : v.q <= 0 && !v.fit ? T("typeQty") : null; }, "work", {}, function (v) { return name(v.e) + " #" + v.o + " ×" + P.txt(v.q); });
    }));
    bar.appendChild(btn(T("aSal"), "", function () { ask(T("aSal"), [sel(emps()), ym, a, how, n], good, "sal", {}, says); }));
    bar.appendChild(btn(T("aAdv"), "", function () {
      ask(T("aAdv"), [sel(emps()), a, { k: "ym", label: T("firstMonth"), type: "select", options: after.map(function (x) { return [x, x]; }) }, { k: "mo", label: T("months"), type: "int", value: 1 }, how, n],
        function (v) { return good(v) || (v.mo < 1 || v.mo > 24 ? T("badNumber") : null); }, "adv", {}, says);
    }));
    bar.appendChild(btn(T("aBonus"), "", function () { ask(T("aBonus"), [sel(emps()), ym, a, n], good, "bonus", {}, says); }));
    bar.appendChild(btn(T("aDed"), "", function () { ask(T("aDed"), [sel(emps()), ym, a, n], good, "ded", {}, says); }));
    main.appendChild(bar);
  }
  // a worker's new link: the PIN comes back once, with the answer; it is shown here and sent to him in a message of its own (more.js)
  var shownPins = {};
  function pins() {
    P.queue().forEach(function (x) {
      if (x.k !== "app" || x.st !== "done" || !(x.n > 0) || shownPins[x.id] || !data || !window.ActiveAdmin.appPin) return;
      shownPins[x.id] = 1; window.ActiveAdmin.appPin(+x.v.e, ("000000" + x.n).slice(-6));
    });
  }
  // who worked on an order: what is saved, and what is in work now
  function whoDid(main) {
    var i = el("input"), box = el("div"), t = 0; i.type = "search"; i.inputMode = "numeric"; i.placeholder = T("whoDid"); i.setAttribute("aria-label", T("whoDid")); i.id = "whodid"; i.value = ui.wd || "";
    function fill() {
      var no = P.value(i.value); ui.wd = i.value; box.textContent = ""; if (!(no > 0)) return;
      var o = orderOf(no), rows = data.work.filter(function (x) { return x[W.order] === no; }).sort(function (a, b) { return KINDS.indexOf(a[W.kind]) - KINDS.indexOf(b[W.kind]) || (a[W.day] < b[W.day] ? -1 : 1); }).map(function (x) { return [K(x[W.kind]), empName(x[W.emp]), num(x[W.qty]), show(x[W.day]), el("span", "tag g", T("saved"))]; })
        .concat((data.meta.now || []).filter(function (x) { return x[N.order] === no; }).map(function (x) { return [K(x[N.kind]), empName(x[N.emp]), num(x[N.qty]), ltr(clock(x[N.at])), el("span", "tag b", T("nowWork"))]; }));
      if (o) box.appendChild(el("p", "", orderLink(no), " ", el("b", "", o[O.name]), " · ", num(o[O.pcs]), " " + T("pcs")));
      box.appendChild(rows.length ? table([[T("step")], [T("worker")], [T("pieces"), 1], [T("date")], [""]], rows) : el("p", "empty", T("noWorkOn")));
    }
    i.oninput = function () { clearTimeout(t); t = setTimeout(fill, 250); };
    main.appendChild(el("div", "bar", i)); main.appendChild(box); fill();
  }
  // what was sent and what the shop said
  function strip() {
    var s = $("strip"); s.textContent = "";
    P.queue().forEach(function (x) {
      var said = x.c === "rules" ? T("rules") : (en() ? x.en : x.ar) || "";
      var d = el("div", "job " + x.st, el("span", "", x.st === "done" ? "✔ " + (said || T("pDone")) : x.st === "no" ? "✘ " + T("pNo") + ": " + x.label + " – " + said : "… " + x.label + " – " + T(x.st === "wait" ? "pWait" : "pSent")));
      if (x.st === "done" && x.k === "order" && data) d.appendChild(btn(T("openIt"), "", function () { if (orderOf(x.n)) openOrder(x.n); else load(); }));
      if (x.st === "done" || x.st === "no") { var b = btn("✕", "x", function () { P.drop(x.id); }); b.setAttribute("aria-label", T("close")); d.appendChild(b); }
      s.appendChild(d);
    });
  }
  function installBtn() { var b = $("install"); b.hidden = P.standalone(); b.textContent = T("install"); }
  // Arabic digits and letter forms typed on a phone find the same names
  function plain(s) { return P.digits(s).toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim(); }
  function finder(text) {   // (number, name, mobiles …) → fits what was typed
    var s = plain(text), dig = s.replace(/\D/g, "").replace(/^0/, "");
    return !s ? null : function (no, name) {
      if (String(no) === s.replace("#", "") || plain(name).indexOf(s) >= 0) return true;
      if (dig.length >= 4) for (var i = 2; i < arguments.length; i++) if (String(arguments[i] || "").replace(/\D/g, "").indexOf(dig) >= 0) return true;
      return false;
    };
  }
  function orders(main) {
    var list = el("div"), bar = el("div", "bar", search("q", T("search"), fill));
    if (can()) bar.appendChild(btn("+ " + T("newOrder"), "go", function () { go("new"); }));
    main.appendChild(bar);
    main.appendChild(chips(["every", "late", "week", "work", "ready", "unpaidChip", "noMeas", "fitChip", "offChip"], ui.chip, function (k) { ui.chip = k; ui.n = 40; draw(); }));
    var when = ui.when || "", days = el("div", "bar", select([["", T("anyDay")], ["date", T("byDate")], ["appt", T("byAppt")]], when, function (v) { ui.when = v; ui.n = 40; draw(); }, T("byDate")));
    main.appendChild(days);
    if (when) { perOf("orders", "month"); main.appendChild(period("orders", when === "appt" ? ["today", "next7", "month"] : ["today", "yesterday", "d7", "month", "last"])); }
    main.appendChild(list);
    function fill() {
      var f = finder(ui.q), a = mine(data.orders, O.br);
      if (f) a = a.filter(function (o) { return f(o[O.no], o[O.name], o[O.mob]); });
      if (FILTER[ui.chip]) a = a.filter(FILTER[ui.chip]);
      if (when) a = between(a, O[when], perOf("orders"));
      if (ui.chip === "late" || ui.chip === "week" || when === "appt") a = a.slice().sort(byDue);
      list.textContent = "";
      if (!a.length) { list.appendChild(el("p", "empty", T("empty"))); return; }
      var live = a.filter(function (o) { return !o[O.off]; });
      list.appendChild(el("p", "hint", T("found", a.length), " · ", pcsOf(live), " · " + T("total") + " ", num(sum(live, netOf)), " · " + T("left") + " ", num(sum(live, owes))));
      var some = a.slice(0, wide() ? ui.n * 2 : ui.n), box;
      if (wide()) { box = orderTable(some); list.appendChild(tools(T("orders"), box)); list.appendChild(box); }
      else some.forEach(function (o) { list.appendChild(orderCard(o)); });
      if (a.length > some.length) list.appendChild(btn(T("more"), "", function () { ui.n += 60; fill(); }));
    }
    fill();
  }

  // the open orders by delivery day: the late ones, then day by day; a day opens to its orders
  function plan(main) {
    var t = today(), list = mine(data.orders, O.br).filter(isOpen).sort(byDue), groups = [], by = {}, per = +(data.meta.cap || [0])[0], fac = factories().length > 0;
    list.forEach(function (o) {
      var d = dayOf(o[O.appt]), k = d.length !== 10 ? "none" : d < t ? "late" : d;
      if (!by[k]) { by[k] = []; groups.push(k); }
      by[k].push(o);
    });
    groups.sort(function (a, b) { var f = function (k) { return k === "late" ? "0" : k === "none" ? "9" : k; }; return f(a) < f(b) ? -1 : 1; });
    if (!groups.length) { main.appendChild(el("p", "empty", T("nothingDue"))); return; }
    main.appendChild(el("p", "hint", pcsOf(list), " · ", num(list.length), " " + T("ordersN"), per ? " · " + T("cap_p") + ": " + per : ""));
    groups.forEach(function (k) {
      var a = by[k], d = el("details", "group"), pcs = sum(a, function (o) { return o[O.pcs]; }), part = function (key, i) { return frag(T(key) + " ", num(sum(a, function (o) { return Math.min(o[i], o[O.pcs]); })), " / ", num(pcs)); };
      var name = k === "late" ? T("late") : k === "none" ? T("noDate") : (k === t ? T("today") + " – " : "") + weekday(k) + " ";
      d.appendChild(el("summary", "", el("b", k === "late" ? "bad" : "", name, k === "late" || k === "none" ? null : show(k)),
        el("span", "e", num(a.length), " " + T("ordersN"), " · ", num(pcs), " " + T("pcs")), el("span", "m", part("cut", O.cut), " · ", part("sewn", O.sewn)), el("span", "e m", a.some(isReady) ? frag(T("ready") + ": ", num(a.filter(isReady).length)) : "")));
      function fill() {
        if (d.children.length > 1) return;
        var l = el("div", "in"), bar = el("div", "bar"); l.appendChild(bar);
        bar.appendChild(btn(T("print"), "", function () {
          print(T("plan") + " – " + name + (k === "late" || k === "none" ? "" : k), table([[T("orderNo")], [T("custName")], [T("mobile")], [T("appt")], [T("pcs"), 1], [T("cut"), 1], [T("sewn"), 1], [T("hinge"), 1], [T("left"), 1], [T("notes"), "t"]],
            a.map(function (o) { return ["#" + o[O.no], o[O.name], ltr(o[O.mob]), show(o[O.appt]), num(o[O.pcs]), num(o[O.cut]), num(o[O.sewn]), o[O.hinge] ? num(o[O.hinge]) : "—", num(owes(o)), o[O.note]]; })));
        }));
        if (fac && can()) {
          var send = a.filter(function (o) { return o[O.made] && !o[O.fac]; }), back = a.filter(function (o) { return o[O.fac] === "sent"; }), nos = function (x) { return x.map(function (o) { return o[O.no]; }); };
          if (send.length) bar.appendChild(btn(T("toFac") + " (" + send.length + ")", "", function () { P.send("fac", { os: nos(send), st: "sent" }, T("toFac") + " ×" + send.length); }));
          if (back.length) bar.appendChild(btn(T("fromFac") + " (" + back.length + ")", "", function () { P.send("fac", { os: nos(back), st: "back" }, T("fromFac") + " ×" + back.length); }));
        }
        a.forEach(function (o) {
          var c = orderCard(o);
          if (can() && k !== "none" && a.length > 1) {
            var up = btn("▲", "x", function () { P.send("prio", { o: o[O.no], d: -1 }, "▲ #" + o[O.no]); }), dn = btn("▼", "x", function () { P.send("prio", { o: o[O.no], d: 1 }, "▼ #" + o[O.no]); });
            up.setAttribute("aria-label", T("earlier") + " #" + o[O.no]); dn.setAttribute("aria-label", T("later2") + " #" + o[O.no]);
            var r = el("div", "nowjob"); r.style.cssText = "padding:0;border:0;background:none;gap:2px;align-items:start"; c.style.cssText = "flex:1;min-width:0;margin:0"; r.appendChild(c); r.appendChild(up); r.appendChild(dn); c = r;
          }
          l.appendChild(c);
        });
        d.appendChild(l);
      }
      if (ui.group === k) { fill(); d.open = true; }
      d.addEventListener("toggle", function () { if (d.open) { ui.group = k; fill(); } else if (ui.group === k) ui.group = ""; });
      main.appendChild(d);
    });
  }

  function payRows(a, more) {
    return table([[T("date")], [T("kind")], [T("total"), 1], [T("note"), "t"]].concat(can() ? [[""]] : []), a.map(function (x) {
      var way = WAYS.filter(function (w) { return x[w[1]]; }), back = x[P2.kind] === "RETURN"; way = way.map(function (w) { return T(w[0]); }).join(" + ");
      return [stamp(x[P2.date]), el("span", "tag " + (x[P2.type] === 1 && !back ? "g" : "r"), T(back ? "ret" : x[P2.type] === 1 ? "receipt" : "voucher")), num(x[P2.total]),
              frag(x[P2.name], x[P2.order] ? frag(" ", orderLink(x[P2.order])) : "", x[P2.note] ? " – " + x[P2.note] : "", way ? " (" + way + ")" : "")].concat(can() ? [cancelBtn(x)] : []);
    }), more);
  }
  function wayTable(s) { return table([[T("kind")], [T("recv"), 1], [T("spent"), 1], [T("net"), 1]], WAYS.map(function (w) { var f = function (x) { return x[w[1]]; }, a = sum(s.r, f), b = sum(s.v, f); return [T(w[0]), num(a), num(b), num(a - b)]; }), [T("total"), num(s.recv), num(s.spent), num(s.recv - s.spent)]); }
  function money(main) {
    var r = perOf("money"); main.appendChild(period("money"));
    var a = between(mine(data.pays, P2.br), P2.date, r), s = sums(a);
    main.appendChild(grid([tile(T("recv"), num(s.recv), null, "good"), tile(T("spent"), num(s.spent), null, s.spent > 0 ? "bad" : ""), tile(T("net"), num(s.recv - s.spent), null, s.recv < s.spent ? "bad" : "")]));
    var two = el("div", "cols"), cats = group(s.v, function (x) { return x[P2.kind] || "—"; }, function (x) { return x[P2.total]; });
    two.appendChild(el("div", "", el("h2", "", T("total")), wayTable(s)));
    if (cats.length) two.appendChild(el("div", "", el("h2", "", T("byCat")), hbars(cats)));
    main.appendChild(two);
    moneyActs(main);
    main.appendChild(el("h2", "", T("moves")));
    var now = ui.mk || "every"; main.appendChild(chips(["every", "receipt", "voucher"], now, function (k) { ui.mk = k; draw(); }));
    if (now !== "every") a = now === "receipt" ? s.r : s.v;
    if (!a.length) { main.appendChild(el("p", "empty", T("empty"))); return; }
    var box = payRows(a.slice(0, ui.n)); main.appendChild(tools(T("moves"), box)); main.appendChild(box);
    if (a.length > ui.n) main.appendChild(btn(T("more"), "", function () { ui.n += 100; draw(); }));
  }

  function nowList(main) {
    var br = {}; data.meta.emps.forEach(function (x) { br[x[0]] = x[2]; });
    var now = (data.meta.now || []).filter(function (x) { return ui.branch === "" || String(br[x[N.emp]]) === ui.branch; });
    if (now.length) main.appendChild(el("h2", "", T("nowWork")));
    now.forEach(function (x) {
      main.appendChild(el("div", "nowjob", el("div", "", el("b", "", empName(x[N.emp])), " – ", orderLink(x[N.order]), " ", ltr("×" + P.txt(x[N.qty])),
          orderOf(x[N.order]) ? el("div", "", orderOf(x[N.order])[O.name]) : null,
          el("div", "hint", K(x[N.kind]) + (x[N.season] ? " " + T(x[N.season]) : "") + " · " + T("since") + " " + span((Date.now() - Date.parse(x[N.at])) / 60000) + " (", ltr(clock(x[N.at])), ")")),
        can() ? btn(T("free"), "", function () { ask(T("freeAsk"), [{ type: "info", label: empName(x[N.emp]) + " – #" + x[N.order] + " ×" + P.txt(x[N.qty]) }], null, "free", { e: x[N.emp], o: x[N.order], k: x[N.kind], s: x[N.season] }, function () { return empName(x[N.emp]) + " #" + x[N.order]; }); }) : null));
    });
    return now.length;
  }
  function pivot(work) {   // workers down, kinds of work across
    var kinds = [], per = {};
    work.forEach(function (x) { if (kinds.indexOf(x[W.kind]) < 0) kinds.push(x[W.kind]); var e = per[x[W.emp]] = per[x[W.emp]] || {}; e[x[W.kind]] = (e[x[W.kind]] || 0) + x[W.qty]; });
    kinds.sort(function (a, b) { return KINDS.indexOf(a) - KINDS.indexOf(b); });
    var ids = Object.keys(per);
    if (!ids.length) return el("p", "empty", T("empty"));
    return table([[T("worker")]].concat(kinds.map(function (k) { return [K(k), 1]; })),
      ids.map(function (id) { return [empName(+id)].concat(kinds.map(function (k) { return per[id][k] ? num(per[id][k]) : "—"; })); }),
      [T("total")].concat(kinds.map(function (k) { return num(sum(ids, function (id) { return per[id][k] || 0; })); })));
  }
  function empBranch(id) { var e = data.meta.emps.filter(function (x) { return x[0] === id; })[0] || null, p = e ? null : data.pay.filter(function (x) { return x[S.emp] === id; })[0]; return e ? e[2] : p ? p[S.br] : 0; }
  function workers(main) {
    workerActs(main);
    whoDid(main);
    nowList(main);
    main.appendChild(el("h2", "", T("doneWork")));
    var r = perOf("work"); main.appendChild(period("work"));
    var did = between(data.work, W.day, r).filter(function (x) { return ui.branch === "" || String(empBranch(x[W.emp])) === ui.branch; }), ids = [];
    did.forEach(function (x) { if (ids.indexOf(x[W.emp]) < 0) ids.push(x[W.emp]); });
    main.appendChild(pivot(did));
    if (ids.length) { main.appendChild(el("h2", "", T("log"))); main.appendChild(el("p", "hint", T("logHint"))); }
    ids.forEach(function (id) {
      var a = did.filter(function (x) { return x[W.emp] === id; }), d = el("details"), n = 100;
      d.appendChild(el("summary", "", el("span", "", empName(id)), el("b", "e", num(sum(a, function (x) { return x[W.qty]; }))),
        el("span", "m", seasons(a)), el("span", "e m", sum(a, function (x) { return x[W.min]; }) ? T("took") + ": " + span(sum(a, function (x) { return x[W.min]; })) : "")));
      function fill() {
        if (d.children.length > 1) d.lastChild.remove();
        var box = el("div", "in", table([[T("date")], [T("order")], [T("step")], [T("pieces"), 1], [T("season")], [T("took")]], a.slice(0, n).map(function (x) { return [show(x[W.day]), orderLink(x[W.order]), K(x[W.kind]), num(x[W.qty]), x[W.season] ? T(x[W.season]) : "—", x[W.min] ? span(x[W.min]) : "—"]; })));
        if (a.length > n) box.appendChild(btn(T("more"), "", function () { n += 200; fill(); }));
        d.appendChild(box);
      }
      if (ui.log === id) { fill(); d.open = true; }
      d.addEventListener("toggle", function () { if (d.open) { ui.log = id; if (d.children.length < 2) fill(); } else if (ui.log === id) ui.log = ""; });
      main.appendChild(d);
    });

    var months = data.pay.map(function (x) { return x[S.ym]; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    if (months.indexOf(ui.ym) < 0) ui.ym = months[0] || "";
    main.appendChild(el("h2", "", T("pay")));
    if (months.length > 1) main.appendChild(chips(months.map(function (m) { return [m, ltr(m.slice(5) + "-" + m.slice(0, 4))]; }), ui.ym, function (m) { ui.ym = m; draw(); }));
    var p = mine(data.pay, S.br).filter(function (x) { return x[S.ym] === ui.ym; });
    if (!p.length) { main.appendChild(el("p", "empty", T("empty"))); return; }
    var cols = [["basic", S.basic], ["commission", S.com], ["bonus", S.bonus], ["deduct", S.ded], ["absent", S.abs], ["adv", S.adv], ["netPay", S.net], ["paid", S.paid], ["left", S.left], ["advLeft", S.advLeft]]
      .filter(function (c) { return c[0] === "netPay" || c[0] === "paid" || c[0] === "left" || p.some(function (x) { return x[c[1]]; }); });
    var box = table([[T("worker")]].concat(cols.map(function (c) { return [T(c[0]), 1]; })),
      p.map(function (x) { return [x[S.name] + (x[S.guess] ? " *" : "")].concat(cols.map(function (c) { return num(x[c[1]]); })); }),
      [T("total")].concat(cols.map(function (c) { return num(sum(p, function (x) { return x[c[1]]; })); })));
    main.appendChild(tools(T("pay") + " " + ui.ym, box)); main.appendChild(box);
    if (p.some(function (x) { return x[S.guess]; })) main.appendChild(el("p", "empty", T("guessed")));
  }

  // ---------------------------------------------------------------- news: a word and a sound when an order or money came in
  var bells = [], unread = 0;
  function news(old) {
    var had = {}, out = [];
    old.orders.forEach(function (o) { had[o[O.no]] = o; });
    var paid = {}; old.pays.forEach(function (x) { paid[x[P2.no]] = 1; });
    data.orders.forEach(function (o) {
      var h = had[o[O.no]];
      if (!h) out.push([T("newOrder") + " #" + o[O.no] + " – " + o[O.name] + " ×" + o[O.pcs], o[O.no]]);
      else if (isReady(o) && h[O.sewn] < h[O.pcs]) out.push([T("ready") + ": #" + o[O.no] + " – " + o[O.name], o[O.no]]);
      else if (o[O.given] > h[O.given]) out.push([T("given") + ": #" + o[O.no] + " ×" + (o[O.given] - h[O.given]), o[O.no]]);
    });
    data.pays.forEach(function (x) { if (!paid[x[P2.no]]) out.push([T(x[P2.type] === 1 ? "receipt" : "voucher") + " " + P.txt(x[P2.total]) + " – " + x[P2.name], x[P2.order]]); });
    var was = {}; old.work.forEach(function (w) { was[w.slice(0, 3).join() + w[W.order] + w[W.season]] = w[W.qty]; });
    data.work.slice(0, 400).forEach(function (w) { var q = w[W.qty] - (was[w.slice(0, 3).join() + w[W.order] + w[W.season]] || 0); if (q > 0 && w[W.day] >= add(today(), -1)) out.push([empName(w[W.emp]) + ": " + K(w[W.kind]) + " #" + w[W.order] + " ×" + P.txt(q), w[W.order]]); });
    if (!out.length || out.length > 60) return;
    var now = Date.now(); bells = out.map(function (x) { return [x[0], x[1], now]; }).concat(bells).slice(0, 60); unread += out.length;
    toast(out.slice(0, 3).map(function (x) { return x[0]; }).concat(out.length > 3 ? ["+ " + (out.length - 3)] : []));
    if (P.kept("sound") !== "off") beep();
  }
  function toast(list) { list.forEach(function (x) { var d = el("div", "", x); $("toast").appendChild(d); setTimeout(function () { d.remove(); }, 7000); }); }
  function beep() {
    try {
      var C = window.AudioContext || window.webkitAudioContext, c = beep.c = beep.c || new C();
      [880, 1175].forEach(function (f, i) { var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.16; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.32); });
    } catch (e) { }
  }
  function bellList() {
    unread = 0; bellBtn();
    var d = el("dialog", "mid"), late = mine(data.orders, O.br).filter(isLate), ready = mine(data.orders, O.br).filter(function (o) { return isReady(o) && !o[O.sent]; });
    d.appendChild(el("div", "head", el("h2", "", T("news")), btn("✕", "x", function () { d.close(); }))); d.lastChild.lastChild.setAttribute("aria-label", T("close"));
    var bar = el("div", "bar"); bar.style.marginTop = "10px";
    if (late.length) bar.appendChild(btn(T("late") + ": " + late.length, "", function () { d.close(); go("orders", "late"); }));
    if (ready.length) bar.appendChild(btn(T("notTold") + ": " + ready.length, "", function () { d.close(); go("msgs"); }));
    d.appendChild(bar);
    bells.forEach(function (x) { d.appendChild(el("div", "nowjob", el("div", "", x[0], el("div", "hint", ltr(clock(new Date(x[2]).toISOString())))), x[1] ? btn(T("openIt"), "", function () { d.close(); openOrder(x[1]); }) : null)); });
    if (!bells.length) d.appendChild(el("p", "empty", T("noNews")));
    d.addEventListener("close", function () { d.remove(); }); document.body.appendChild(d); d.showModal();
  }

  // ---------------------------------------------------------------- the frame
  var ICON = {
    home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z", today: "M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3 2", orders: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6", "new": "M12 5v14M5 12h14", plan: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", cust: "M9 11a4 4 0 100-8 4 4 0 000 8M2 21c0-4 3-7 7-7s7 3 7 7M17 4a4 4 0 010 7M18 14c2 1 4 3 4 7", alts: "M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3",
    msgs: "M4 5h16v11H9l-5 4z", till: "M4 10h16v10H4zM7 10V4h10v6M8 15h4", money: "M3 6h18v12H3zM12 9a3 3 0 100 6 3 3 0 000-6", daily: "M6 3h9l4 4v14H6zM9 12h7M9 16h7", reports: "M4 20h16M7 16v-5M12 16V6M17 16v-8", workers: "M14 6l4 4M4 20l9-9 3 3-9 9zM15 3l6 6-3 1-4-4z", team: "M12 11a4 4 0 100-8 4 4 0 000 8M4 21c0-4 4-7 8-7s8 3 8 7",
    log: "M5 5h14M5 10h14M5 15h9M5 20h6", board: "M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z", fabrics: "M4 7l8-4 8 4-8 4zM4 7v10l8 4 8-4V7M12 11v10", sellers: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 16a2 2 0 100 4 2 2 0 000-4M17 16a2 2 0 100 4 2 2 0 000-4", branches: "M4 21V8l8-5 8 5v13M9 21v-6h6v6", setup: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4", menu: "M4 6h16M4 12h16M4 18h16", bell: "M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4", reload: "M20 11a8 8 0 10-2 6M20 5v6h-6"
  };
  function icon(k) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "i"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", ICON[k] || ICON.orders); s.appendChild(p); return s; }
  var GROUPS = A.GROUPS = [["gShop", ["home", "today", "orders", "new", "plan", "cust", "alts", "msgs"]], ["gMoney", ["till", "money", "daily", "reports"]], ["gWork", ["workers", "team", "log", "board"]], ["gGoods", ["fabrics", "sellers"]], ["gSet", ["branches", "setup"]]];
  var SCREENS = A.SCREENS = { home: home, orders: orders, plan: plan, money: money, workers: workers };
  function navBtn(k) { var b = btn("", "", function () { go(k); }); b.setAttribute("data-k", k); b.setAttribute("aria-selected", String(ui.tab === k)); b.appendChild(icon(k)); b.appendChild(el("span", "", T(k))); return b; }

  function freshLine() {
    var f = $("fresh"), m = data && data.at ? Math.max(0, Math.round((Date.now() - Date.parse(data.at)) / 60000)) : -1, old = m > 30;
    var ago = m < 2 ? T("now") : m < 90 ? T("min", m) : m < 2880 ? T("hour", Math.round(m / 60)) : T("day", Math.round(m / 1440));
    f.textContent = ""; f.appendChild(el("b", "", T(ui.tab) + " · "));
    f.appendChild(document.createTextNode((m >= 0 ? T("fresh") + ago + (old ? T("oldNote") : "") + (failed ? " · " : "") : "") + failed));
    f.className = old || failed ? "old" : "";
  }
  function theme() { var k = P.kept("theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); document.documentElement.setAttribute("data-theme", k); return k; }
  function words() {
    document.documentElement.lang = en() ? "en" : "ar";
    document.documentElement.dir = en() ? "ltr" : "rtl";
    document.querySelectorAll("[data-t]").forEach(function (e) { e.textContent = T(e.getAttribute("data-t")); });
    document.querySelectorAll(".lang").forEach(function (e) { e.textContent = LANGS[nextLang()]; });
    $("theme").textContent = T(theme() === "dark" ? "light" : "dark");
    $("sound").textContent = T(P.kept("sound") === "off" ? "soundOn" : "soundOff");
  }
  function bellBtn() { var b = $("bell"); b.textContent = ""; b.setAttribute("aria-label", T("news")); b.appendChild(icon("bell")); if (unread) b.appendChild(el("i", "", unread > 99 ? "99+" : unread)); }
  function draw() {
    words();
    if ($("app").hidden) return;
    freshLine(); strip(); installBtn(); bellBtn();
    $("shop").textContent = $("brand").textContent = data ? data.meta.shop : T("title");
    var r = $("reload"); r.textContent = ""; r.setAttribute("aria-label", T("reload")); r.appendChild(icon("reload")); r.appendChild(el("span", "w", T("reload")));
    var sel = $("branch"), tabs = $("tabs"), nav = $("nav"), main = $("main");
    sel.hidden = !data || data.meta.branches.length < 2;
    sel.setAttribute("aria-label", T("branch"));
    sel.textContent = "";
    if (data) [["", T("all")]].concat(data.meta.branches).forEach(function (b) { var o = el("option", "", b[1]); o.value = String(b[0]); sel.appendChild(o); });
    sel.value = ui.branch;
    nav.textContent = ""; tabs.textContent = "";
    GROUPS.forEach(function (g) {
      nav.appendChild(el("h3", "", T(g[0])));
      g[1].forEach(function (k) { if (!SCREENS[k] || (k === "new" && data && !can())) return; var b = navBtn(k), n = data && A.count ? A.count(k) : 0; if (n) b.appendChild(el("span", "n", n)); nav.appendChild(b); });
    });
    (can() ? ["home", "orders", "new", "till"] : ["home", "orders", "plan", "money"]).forEach(function (k) { if (SCREENS[k]) tabs.appendChild(navBtn(k)); });
    var more = btn("", "", function () { document.body.classList.toggle("menu"); }); more.appendChild(icon("menu")); more.appendChild(el("span", "", T("menuAll"))); more.setAttribute("aria-selected", String(["home", "orders", "new", "till"].indexOf(ui.tab) < 0)); tabs.appendChild(more);
    fillTop();
    // a form being filled in stays as it is
    if (data && SCREENS[ui.tab].hold && main.getAttribute("data-on") === ui.tab + lang) return;
    main.textContent = ""; main.removeAttribute("data-on");
    if (!data) main.appendChild(el("p", "empty", failed || T("wait")));
    else if (SCREENS[ui.tab](main) !== false && SCREENS[ui.tab].hold) main.setAttribute("data-on", ui.tab + lang);
  }
  function redraw() { $("main").removeAttribute("data-on"); draw(); }
  function login(msg) {
    $("app").hidden = true; $("main").textContent = ""; $("login").hidden = false; document.querySelectorAll("dialog").forEach(function (d) { d.remove(); });
    words();
    $("lerr").hidden = !msg; $("lerr").textContent = msg || "";
    $("lform").hidden = $("lhint").hidden = !P.cfg;
    if (P.cfg) { $("lname").value = P.cfg.email; $("lpw").focus(); }
  }
  function enter() { $("login").hidden = true; $("app").hidden = false; draw(); load(); P.flush(true); }

  Object.assign(A, { $: $, T: T, K: K, en: en, data: function () { return data; }, need: need, later: later, waiting: waiting, mine: mine, between: between, isOpen: isOpen, owes: owes, isDebt: isDebt, isLate: isLate, isReady: isReady, isWeek: isWeek, branchOf: branchOf, branchName: branchName, factories: factories, shops: shops,
    homeBranch: homeBranch, empName: empName, empBranch: empBranch, orderOf: orderOf, span: span, seasons: seasons, byDue: byDue, go: go, wide: wide, weekday: weekday, clock: clock, tile: tile, grid: grid, table: table, chips: chips, range: range, perOf: perOf, period: period, select: select, search: search, title: title,
    load: load, print: print, csv: csv, tools: tools, sums: sums, bars: bars, hbars: hbars, group: group, pcsOf: pcsOf, stateTag: stateTag, stamp: stamp, orderCard: orderCard, openOrder: openOrder, orderLink: orderLink, orderTable: orderTable, can: can, W2: W2, money4: money4, total: total, ask: ask, emps: emps, waText: waText, waLink: waLink, waSend: waSend,
    payForm: payForm, giveForm: giveForm, moneyActs: moneyActs, ways3: ways3, workerActs: workerActs, plain: plain, finder: finder, payRows: payRows, wayTable: wayTable, nowList: nowList, pivot: pivot, draw: draw, redraw: redraw, mobOf: mobOf, netOf: netOf });

  // ---------------------------------------------------------------- start (from more.js, when every screen is there)
  A.start = function () {
    $("lform").addEventListener("submit", async function (e) {
      e.preventDefault();
      var b = $("lgo"), pw = $("lpw").value;
      b.disabled = true; $("lerr").hidden = true;
      try { await P.signIn(pw, $("lkeep").checked); $("lpw").value = ""; enter(); }
      catch (x) {
        var w = P.why(x);
        $("lerr").textContent = w ? T(w) : "Firebase " + x.code + " " + x.text;
        $("lerr").hidden = false;
      }
      b.disabled = false;
    });
    document.querySelectorAll(".lang").forEach(function (b) { b.onclick = function () { lang = nextLang(); P.keep("lang", lang); if ($("app").hidden) login(P.cfg ? "" : T("badLink")); else redraw(); }; });
    $("theme").onclick = function () { P.keep("theme", theme() === "dark" ? "light" : "dark"); words(); };
    $("sound").onclick = function () { P.keep("sound", P.kept("sound") === "off" ? "on" : "off"); words(); if (P.kept("sound") === "on") beep(); };
    $("shade").onclick = function () { document.body.classList.remove("menu"); };
    $("branch").onchange = function () { ui.branch = this.value; ui.n = 40; redraw(); };
    $("bell").onclick = function () { if (data) bellList(); };
    $("reload").onclick = function () { load(); P.flush(true); };
    $("install").onclick = function () { var w = P.install(); if (w) { document.body.classList.remove("menu"); $("fresh").textContent = T(w); $("fresh").className = "old"; window.scrollTo(0, 0); } };
    $("out").onclick = function () { signOut(); };
    var was = wide(); window.addEventListener("resize", function () { if (wide() !== was) { was = wide(); document.body.classList.remove("menu"); draw(); } });
    if (!P.readLink()) login(T("badLink"));
    else if (P.signedIn()) enter();
    else login();
    // while the page is looked at: every minute; someone reading an opened order or typing is not disturbed
    function reading() { return P.asking() || document.querySelector("main details[open]") || (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && document.activeElement.value !== ""); }
    setInterval(function () { if ($("app").hidden || document.hidden) return; if (reading()) freshLine(); else load(); }, 60000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden && !$("app").hidden && !reading()) load(); });
  };
})();
