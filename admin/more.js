/* Active – the owner's page, the other screens: today, measurements, customers, alterations, WhatsApp, cashier, reports,
   workers, work log, production, fabrics and stock, sellers, branches, settings. What they share is in admin.js (window.ActiveAdmin). */
(function () {
  "use strict";
  var A = window.ActiveAdmin, P = A.P, T = A.T, K = A.K, O = A.O, P2 = A.P2, W = A.W, N = A.N, S = A.S, ui = A.ui, SCREENS = A.SCREENS, KINDS = A.KINDS;
  var el = P.el, frag = P.frag, ltr = P.ltr, btn = P.btn, num = P.num, txt = P.txt, sum = P.sum, today = P.today, add = P.add, dayOf = P.dayOf, show = P.show;
  var data = A.data, ask = A.ask, can = A.can, table = A.table, tile = A.tile, grid = A.grid, mine = A.mine, between = A.between, owes = A.owes, isOpen = A.isOpen;

  // rows of the big lists (AdminMore.cs)
  var C = { no: 0, name: 1, mob: 2, mob2: 3, br: 4, first: 5, last: 6, n: 7, net: 8, pcs: 9, block: 10, made: 11, addr: 12, vat: 13, note: 14 };
  var F = { order: 0, tex: 1, q: 2, price: 3, s: 4, emb: 5, model: 6 }, X = { no: 0, code: 1, name: 2, price: 3, s: 4, stock: 5, roll: 6, on: 7 }, B = { id: 0, day: 1, tex: 2, sel: 3, yards: 4, each: 5, q: 6, rate: 7, value: 8, ref: 9 };
  var E = { no: 0, name: 1, br: 2, role: 3, also: 4, ph: 5, pt: 6, bs: 7, tg: 8, bp: 9, pr: 10, st: 11, nat: 12, jd: 13, link: 14 }, L = { id: 0, day: 1, ym: 2, emp: 3, kind: 4, a: 5, why: 6, order: 7, v: 8 };
  var AL = { no: 0, day: 1, br: 2, order: 3, cust: 4, name: 5, mob: 6, q: 7, what: 8, ready: 9, st: 10, fb: 11, fp: 12, price: 13 };

  function hint(t) { return el("p", "hint", t); }
  function season(s) { return s === "S" || /صيف/.test(s) ? T("S") : s === "W" || /شتو/.test(s) ? T("W") : s || "—"; }
  function tex(id) { return data().goods.tex.filter(function (x) { return x[X.no] === id; })[0]; }
  function dialog(cls, head) {
    var d = el("dialog", cls || "mid"), x = btn("✕", "x", function () { d.close(); }); x.setAttribute("aria-label", T("close"));
    d.appendChild(el("div", "head", el("h2", "", head), x)); d.addEventListener("close", function () { d.remove(); }); document.body.appendChild(d); d.showModal(); return d;
  }
  function when(sets, run) {   // as soon as these lists are here
    if (A.need(sets)) { run(); return; }
    var n = 0, t = setInterval(function () { if (!data() || ++n > 120) clearInterval(t); else if (sets.every(function (s) { return data()[s]; })) { clearInterval(t); run(); } }, 250);
  }
  function brField(v) { return A.shops().length > 1 ? [{ k: "b", label: T("branch"), type: "select", value: String(v || A.homeBranch()), options: A.shops().map(function (b) { return [String(b[0]), b[1]]; }) }] : []; }
  function more(main, a, n) { if (a.length > n) main.appendChild(btn(T("more"), "", function () { ui.n += 100; A.draw(); })); }
  function pcs(a) { return sum(a, function (o) { return o[O.pcs]; }); }

  // ---------------------------------------------------------------- today
  SCREENS.today = function (main) {
    var t = today(), os = mine(data().orders, O.br), open = os.filter(isOpen), soon = +((data().meta.cap || [])[5] || 2), work = data().work.filter(function (w) { return w[W.day] === today(5) && (ui.branch === "" || String(A.empBranch(w[W.emp])) === ui.branch); });
    var now = data().meta.now || [], given = mine(data().pays, P2.br).filter(function (x) { return dayOf(x[P2.date]) === t && x[P2.type] === 1; });
    main.appendChild(grid([
      tile(T("nowWork"), num(sum(now, function (x) { return x[N.qty]; })), frag(num(now.length), " " + T("workers")), "gold"),
      tile(T("doneWork"), num(sum(work, A.cnt)), ["CUT", "STITCH", "HINGE"].map(function (k) { return K(k) + " " + txt(sum(work, function (x) { return x[W.kind] === k ? x[W.qty] : 0; })); }).join(" · "), "good"),
      tile(T("recv"), num(sum(given, function (x) { return x[P2.total]; })), frag(num(given.length), " " + T("receipt")), "good", function () { A.go("daily"); }),
      tile(T("newOrders"), num(os.filter(function (o) { return !o[O.off] && dayOf(o[O.date]) === t; }).length))]));
    if (A.need(["mon"])) {
      var att = data().mon.att.filter(function (x) { return x[0] === t && (x[2] === "A" || x[2] === "L"); });
      if (att.length) main.appendChild(el("p", "", el("span", "tag r", T("absentToday")), " " + att.map(function (x) { return A.empName(x[1]); }).join("، ")));
    }
    A.nowList(main);
    main.appendChild(el("h2", "", T("doneWork"))); main.appendChild(A.pivot(work));
    main.appendChild(el("h2", "", T("toDo")));
    var buckets = [["late", function (d) { return d.length === 10 && d < t; }], ["today", function (d) { return d === t; }], ["tomorrow", function (d) { return d === add(t, 1); }], ["next7", function (d) { return d > add(t, 1) && d <= add(t, 7); }], ["after", function (d) { return d.length !== 10 || d > add(t, 7); }]];
    var left = function (a, i, of) { return sum(a, function (o) { return Math.max(0, o[of === undefined ? O.pcs : of] - o[i]); }); };
    // what is left of each step that is on (Active → work steps), in the shop's order
    var LEFT = { CUT: [O.cut], STITCH: [O.sewn], EMBROIDERY: [O.emd, O.emw], HINGE: [O.hd, O.hinge], BOTTOM: [O.bot], FINISH: [O.fin] }, on = A.stepsOn();
    var row = function (a) { return [num(a.length)].concat(on.map(function (k) { return num(left(a, LEFT[k][0], LEFT[k][1])); })); };
    var rows = buckets.map(function (b) { return [T(b[0])].concat(row(open.filter(function (o) { return b[1](dayOf(o[O.appt])); }))); });
    main.appendChild(table([[T("appt")], [T("ordersN"), 1]].concat(on.map(function (k) { return [K(k), 1]; })), rows, [T("total")].concat(row(open))));
    var list = open.filter(function (o) { var d = dayOf(o[O.appt]); return d.length === 10 && d <= add(t, soon); }).sort(A.byDue);
    main.appendChild(el("h2", "", T("dueSoon") + " (" + list.length + ")"));
    if (list.length) main.appendChild(A.orderTable(list.slice(0, ui.n))); else main.appendChild(el("p", "empty", T("empty")));
    more(main, list, ui.n);
  };

  function chk(f, k, label, after) { var i = el("input"), l = el("label", "k", i, el("span", "", label)); i.type = "checkbox"; i.name = k; i.checked = !!f[k]; i.onchange = function () { f[k] = i.checked ? 1 : 0; if (after) after(); }; return l; }

  // ---------------------------------------------------------------- what an order's card has more
  A.lines = function (o) {
    return A.later(["fab", "goods"], function () {
      var a = data().fab.filter(function (x) { return x[F.order] === o[O.no]; }); if (!a.length) return el("div");
      var b = el("div"); b.style.marginTop = "10px";
      b.appendChild(table([[T("fabric"), "t"], [T("pieces"), 1], [T("priceEach"), 1], [T("season")]], a.map(function (x) { var z = tex(x[F.tex]); return [frag(z ? z[X.name] : x[F.model] || "—", z && x[F.model] ? " – " + x[F.model] : ""), num(x[F.q]), num(x[F.price]), season(x[F.s])]; }))); return b;
    });
  };
  A.fabsOf = function (o) {   // the order's fabrics of the shop, for the fitting piece
    if (!data().fab || !data().goods) return [];
    return data().fab.filter(function (x) { return x[F.order] === o[O.no] && x[F.tex]; }).map(function (x) { var z = tex(x[F.tex]); return [String(x[F.tex]), z ? z[X.name] : x[F.tex]]; }).filter(function (x, i, a) { return a.map(function (y) { return y[0]; }).indexOf(x[0]) === i; });
  };
  function slip(o) {
    when(["fab", "goods"], function () {
      var co = data().meta.co || {}, b = A.branchOf(o[O.br]) || [], s = el("div", "slip"), row = function (k, v) { return el("div", "hb", el("span", "", k), el("b", "", v)); };
      s.appendChild(el("h1", "", co.name || data().meta.shop)); s.appendChild(el("div", "", b[1] || "", b[8] ? frag(" – ", ltr(b[8])) : ""));
      s.appendChild(el("h1", "", T("order") + " ", ltr("#" + o[O.no])));
      s.appendChild(row(T("customer"), o[O.name])); s.appendChild(row(T("mobile"), ltr(o[O.mob]))); s.appendChild(row(T("date"), A.stamp(o[O.date]))); s.appendChild(row(T("appt"), show(o[O.appt])));
      data().fab.filter(function (x) { return x[F.order] === o[O.no]; }).forEach(function (x) { var z = tex(x[F.tex]); s.appendChild(row((z ? z[X.name] : x[F.model]) + " ×" + txt(x[F.q]), num(x[F.q] * x[F.price]))); });
      s.appendChild(row(T("pcs"), num(o[O.pcs]))); s.appendChild(row(T("total"), num(o[O.net]))); s.appendChild(row(T("paid"), num(o[O.paid]))); s.appendChild(row(T("left"), num(owes(o)))); if (o[O.note]) s.appendChild(el("p", "", o[O.note]));
      s.appendChild(el("p", "", T("notInvoice"))); A.print("", s);
    });
  }
  A.slip = slip;
  A.cancelForm = function (o) {
    ask(T("cancelOrder") + " #" + o[O.no], [{ type: "info", label: o[O.name] + " – " + txt(o[O.net]) }, { k: "why", label: T("why"), type: "text" }].concat(o[O.paid] > 0 ? [{ k: "f", label: T("moneyBack", txt(o[O.paid])), type: "check" }] : []),
      function (v) { return !v.why ? T("typeWhy") : o[O.paid] > 0 && !v.f ? T("tickBack") : null; }, "ocancel", { o: o[O.no] }, function (v) { return v.why; });
  };
  A.moreActs = function (o, b) {
    var no = o[O.no], tag = " #" + no;
    b.appendChild(btn(T("nForm"), "", function () { A.showOrder(no); }));
    b.appendChild(btn(T("measures"), "", function () { sheet(o); }));
    b.appendChild(btn(T("print"), "", function () { slip(o); }));
    if (!can() || o[O.off]) return;
    if (isOpen(o) && A.factories().length) b.appendChild(btn(T("madeAt"), "", function () {
      ask(T("madeAt") + tag, [{ k: "f", label: T("madeAt"), type: "select", value: String(o[O.made] || ""), options: [["", T("ownShop")]].concat(A.factories().map(function (x) { return [String(x[0]), x[1]]; })) }], null, "made", { o: no }, function (v) { return v.f ? A.branchName(v.f) : T("ownShop"); });
    }));
    if (o[O.made] && isOpen(o)) ["sent", "back", "none"].forEach(function (st) { if ((st === "sent" && !o[O.fac]) || (st !== "sent" && o[O.fac] === "sent")) b.appendChild(btn(T(st === "sent" ? "toFac" : st === "back" ? "fromFac" : "facUndo"), "", function () { P.send("fac", { os: [no], st: st }, T(st === "sent" ? "toFac" : st === "back" ? "fromFac" : "facUndo") + tag); })); });
    b.appendChild(btn(T("newAlt"), "", function () { when(["alt"], function () { altForm(null, o); }); }));
    if (o[O.given] > 0 || o[O.paid] > 0) b.appendChild(btn(T("ret"), "", function () {
      when(["fab", "goods"], function () {
        var fabs = data().fab.filter(function (x) { return x[F.order] === no && x[F.tex]; }).map(function (x) { var z = tex(x[F.tex]); return [String(x[F.tex]), z ? z[X.name] : x[F.tex]]; });
        ask(T("ret") + tag, [{ k: "t", label: T("fabric"), type: "select", options: [["", "—"]].concat(fabs) }, { k: "q", label: T("pieces"), type: "int", value: 1 }, { k: "v", label: T("retValue"), type: "num" }, { k: "rf", label: T("retBack"), type: "num" }, { k: "w", label: T("method"), type: "select", options: A.ways3() }, { k: "s", label: T("retStock"), type: "check" }, { k: "n", label: T("why2"), type: "text" }],
          function (v) { return v.v <= 0 && v.rf <= 0 ? T("typeAmount") : v.rf > o[O.paid] + 0.01 ? T("tooMuch", txt(o[O.paid])) : v.q > o[O.pcs] ? T("onlyLeft", o[O.pcs]) : null; }, "ret", { o: no }, function (v) { return txt(v.v || v.rf); });
      });
    }));
    if (!o[O.given] && !o[O.cut]) b.appendChild(btn(T("cancelOrder"), "", function () { A.cancelForm(o); }));
  };

  // ---------------------------------------------------------------- the measurement sheet: the same drawing and boxes as Active's window (MeasureForm.cs)
  var X0 = 37, Y0 = 92, WW = 1103, HH = 625;
  var TOP = [["m47", "", 1005, 92], ["m49", "الرقبة", 940, 55], ["m50", "الكتف", 872, 55], ["m51", "الكم", 804, 55], ["m52", "الصدر", 740, 55], ["m53", "خصر", 676, 55], ["m54", "كرسي", 613, 55], ["m48", "الطول", 496, 111], ["m56", "الطول", 376, 111], ["m55", "اسفل", 314, 54], ["m43", "اسفل", 251, 54]];
  var BOX = [["m22", 305, 183, 96, 26], ["m23", 305, 213, 96, 27], ["m15", 448, 218, 52, 44], ["m16", 508, 235, 51, 44], ["m17", 567, 254, 52, 44], ["m13", 636, 255, 51, 44], ["m11", 723, 182, 52, 60], ["m12", 701, 275, 52, 43], ["m25", 286, 270, 44, 44], ["m26", 288, 324, 44, 44], ["m24", 372, 302, 51, 43], ["m42", 464, 327, 52, 43], ["m41", 536, 339, 51, 44], ["m18", 605, 349, 52, 44], ["m20", 295, 378, 113, 44], ["m27", 295, 431, 113, 44], ["m28", 295, 494, 113, 44], ["m29", 297, 551, 59, 46], ["m10", 358, 551, 59, 46], ["m30", 297, 614, 114, 39], ["m31", 295, 662, 113, 36], ["m32", 700, 431, 52, 44], ["m21", 567, 548, 52, 43], ["m14", 654, 621, 84, 68], ["m44", 875, 220, 53, 42], ["m45", 795, 275, 45, 63], ["m46", 800, 382, 55, 40], ["m1", 940, 510, 52, 35], ["m1_2", 996, 510, 52, 35], ["m1_3", 1052, 510, 52, 35]];
  var OVAL = [["m34", 378, 235, 28, 28], ["m35", 257, 289, 26, 22], ["m36", 60, 383, 37, 36], ["m37", 177, 412, 37, 32], ["m38", 293, 493, 41, 36], ["m39", 58, 622, 40, 36], ["m40", 186, 712, 41, 35]];
  var TILES = [["placket", ["باين", "مخفي", "سحاب"]], ["cuff", ["بدون كسر", "مربع", "مشطوف", "مدور"]], ["pocket", ["عادي", "مدور", "مربع"]], ["collar", ["قلاب", "مدور", "مردعة"]]], TE = { "باين": "Visible", "مخفي": "Hidden", "سحاب": "Zip", "بدون كسر": "No fold", "مربع": "Square", "مشطوف": "Cut corner", "مدور": "Round", "عادي": "Plain", "قلاب": "Turn-down", "مردعة": "Open stand" };
  function place(e, x, y, w, h) { e.style.left = (x - X0) / WW * 100 + "%"; e.style.top = (y - Y0) / HH * 100 + "%"; e.style.width = w / WW * 100 + "%"; e.style.height = h / HH * 100 + "%"; return e; }
  function sheet(o) {
    when(["meas"], function () {
      var all = data().meas, r = all.filter(function (x) { return x[0] === o[O.no]; })[0], last = all.filter(function (x) { return x[1] === o[O.cust] && x[0] !== o[O.no]; })[0], boxes = {}, ty = [0, 0, 0, 0], d = dialog("big", frag(T("measures") + " ", ltr("#" + o[O.no]), " – " + o[O.name]));
      var page = el("div"), img = el("img"), wrap = el("div", "sheet", page), tiles = el("div", "cols"), note = el("textarea"), done = { done: o[O.mea] < o[O.pcs] ? 1 : 0 }, k = 748 / 1331, ky = 525 / 1180;
      wrap.dir = "ltr"; page.style.aspectRatio = WW + "/" + HH; img.src = "thobe.png"; img.alt = ""; page.appendChild(place(img, 38, 182, 748, 525));
      function box(key, cls, x, y, w, h) { var i = place(el("input", cls), x, y, w, h); i.name = key; i.setAttribute("aria-label", key); i.autocomplete = "off"; i.maxLength = 50; i.readOnly = !can() || !!o[O.off]; boxes[key] = i; page.appendChild(i); }
      TOP.forEach(function (x) { if (x[1]) { page.appendChild(place(el("span", "", x[1]), x[2] - 10, 98, x[3] + 20, 24)); } box(x[0], "", x[2], x[0] === "m47" ? 123 : 135, x[3], 41); });
      BOX.forEach(function (x) { box(x[0], "", x[1], x[2], x[3], x[4]); });
      OVAL.forEach(function (x) { box(x[0], "o", 38 + (x[1] - x[3] + 3) * k, 182 + (x[2] - x[4]) * ky, (2 * x[3] - 6) * k, 2 * x[4] * ky); });
      function fill(m) {
        Object.keys(boxes).forEach(function (b) { boxes[b].value = m ? m[2][b] || "" : ""; });
        for (var g = 0; g < 4; g++) ty[g] = m ? m[3 + g] : 0;
        note.value = m ? m[7] : ""; drawTiles();
      }
      function drawTiles() {
        tiles.textContent = "";
        TILES.forEach(function (t, g) {
          var b = el("div", "bar", el("b", "", T(t[0])));
          t[1].forEach(function (w, i) { var on = String(ty[g] || "").indexOf(String(i + 1)) >= 0, c = btn(A.en() ? TE[w] : w, "chip", function () { var s = String(ty[g] || "").split("").filter(function (z) { return z !== String(i + 1) && z !== "0"; }); if (!on) s.push(String(i + 1)); ty[g] = +s.sort().join("") || 0; drawTiles(); }); c.setAttribute("aria-pressed", String(on)); b.appendChild(c); });
          tiles.appendChild(b);
        });
      }
      note.rows = 3; note.style.width = "100%"; note.maxLength = 1000; note.setAttribute("aria-label", T("notes"));
      d.appendChild(hint(r ? frag(T("saved") + ": ", A.stamp(r[8])) : T("noMeasYet")));
      d.appendChild(wrap); d.appendChild(tiles); tiles.style.margin = "10px 0";
      var pockets = el("div", "bar", el("b", "", T("pockets")));
      ["جيب قلم صغير", "جيب قلم كامل", "جيب جوال", "جيب محفظة"].forEach(function (w) { pockets.appendChild(btn(w, "chip", function () { if (note.value.indexOf(w) >= 0) return; var x = note.value.split("\n"); if (/^جيب/.test(x[0])) x[0] += " + " + w; else x.unshift(w); note.value = x.join("\n").trim(); })); });
      d.appendChild(pockets); d.appendChild(el("label", "lab", T("notes"))); d.appendChild(note);
      var bar = el("div", "bar"); bar.style.marginTop = "12px";
      if (can() && !o[O.off]) {
        if (o[O.mea] < o[O.pcs]) d.appendChild(chk(done, "done", T("measDone")));
        bar.appendChild(btn(T("ok"), "go", function () {
          var m = {}; Object.keys(boxes).forEach(function (b) { var v = P.digits(boxes[b].value).trim(); if (v) m[b] = v; });
          if (!Object.keys(m).length && !ty.some(Boolean)) return;
          P.send("mea", { o: o[O.no], m: m, ty: ty, n: note.value.trim(), done: done.done }, T("measures") + " #" + o[O.no]); d.close();
        }));
        if (last) bar.appendChild(btn(T("oldMeas") + " #" + last[0], "", function () { fill(last); }));
      }
      bar.appendChild(btn(T("print"), "", function () { A.print(T("measures") + " #" + o[O.no] + " – " + o[O.name], el("div", "", wrap.cloneNode(true), el("p", "", TILES.map(function (t, g) { return T(t[0]) + ": " + (String(ty[g] || "").split("").map(function (z) { return t[1][z - 1]; }).filter(Boolean).join(" + ") || "—"); }).join(" | ")), el("p", "", note.value))); }));
      d.appendChild(bar); fill(r); wrap.scrollLeft = wrap.scrollWidth;   // phone: the neck is at the right
    });
  }
  A.sheet = sheet;

  // ---------------------------------------------------------------- customers
  function custForm(c) {
    ask(T(c ? "aCust" : "newCust"), [{ k: "name", label: T("custName"), type: "text", value: c ? c[C.name] : "" }, { k: "mob", label: T("mobile"), type: "text", value: c ? c[C.mob] : "" }, { k: "mob2", label: T("mobile2"), type: "text", value: c ? c[C.mob2] : "" }, { k: "addr", label: T("address"), type: "text", value: c ? c[C.addr] : "" },
      { k: "vat", label: T("vatNo"), type: "text", value: c ? c[C.vat] : "" }, { k: "n", label: T("notes"), type: "area", value: c ? c[C.note] : "" }, { k: "f", label: T("sameMobile"), type: "check" }],
      function (v) { v.mob = P.digits(v.mob); v.mob2 = P.digits(v.mob2); return v.name ? null : T("typeName"); }, c ? "cedit" : "cnew", c ? { cu: c[C.no] } : { b: A.homeBranch() }, function (v) { return v.name + " " + v.mob; });
  }
  /* new customers month by month, as the old admin page had it: new = his first order was that month (all years); returning, who ordered and
     orders come from the orders on the page (the last 400 days), older months show "—"; added = put in Active that month; then who came most */
  function freshCust(main, all) {
    var t = today(), cut = add(t, -399).slice(0, 7), by = {}, mk = function (m) { return by[m] = by[m] || { nw: 0, ret: 0, act: 0, orders: 0, reg: 0, list: [], who: {} }; }, first = {};
    all.forEach(function (c) { first[c[C.no]] = (c[C.first] || "").slice(0, 7); if (first[c[C.no]]) { var x = mk(first[c[C.no]]); x.nw++; x.list.push(c); } if (c[C.made]) mk(String(c[C.made]).slice(0, 7)).reg++; });
    mine(data().orders, O.br).forEach(function (o) { if (o[O.off]) return; var m = dayOf(o[O.date]).slice(0, 7), x = mk(m); x.orders++; if (!x.who[o[O.cust]]) { x.who[o[O.cust]] = 1; x.act++; if (first[o[O.cust]] && first[o[O.cust]] < m) x.ret++; } });
    var months = Object.keys(by).filter(function (m) { return /^\d{4}-\d\d$/.test(m); }).sort().reverse(), years = months.map(function (m) { return m.slice(0, 4); }).filter(function (y, i, a) { return a.indexOf(y) === i; });
    if (!months.length) { main.appendChild(el("p", "empty", T("empty"))); return; }
    if (!ui.ncy || (ui.ncy !== "*" && years.indexOf(ui.ncy) < 0)) ui.ncy = years[0];
    var lm = add(t.slice(0, 7) + "-01", -1).slice(0, 7), y12 = months.filter(function (m) { return m < t.slice(0, 7); }).slice(0, 12), L = months.filter(function (m) { return ui.ncy === "*" || m.slice(0, 4) === ui.ncy; });
    var g = function (m, k) { return by[m] ? by[m][k] : 0; }, total = function (k) { return sum(L, function (m) { return by[m][k]; }); }, old = function (m) { return m <= cut; };
    main.appendChild(grid([tile(T("thisMonth2"), num(g(t.slice(0, 7), "nw")), ltr(t.slice(0, 7)), "good"), tile(T("lastMonth2"), num(g(lm, "nw")), ltr(lm)), tile(T("avgMonth"), num(y12.length ? Math.round(sum(y12, function (m) { return by[m].nw; }) / y12.length) : 0), T("last12")),
      tile(ui.ncy === "*" ? T("allYears") : ui.ncy, num(total("nw")), T("newCust2")), tile(T("customers"), num(all.length), frag(num(all.filter(function (c) { return c[C.n] > 0; }).length), " " + T("ordersN")), "gold")]));
    main.appendChild(A.chips(years.map(function (y) { return [y, ltr(y)]; }).concat([["*", T("allYears")]]), ui.ncy, function (y) { ui.ncy = y; ui.ncm = ""; A.draw(); }));
    var top = Math.max.apply(null, L.map(function (m) { return by[m].nw; }).concat([1])), shown = L.filter(function (m) { return by[m].nw || !old(m); });
    var mt = table([[T("monthOf")], [T("newCust2"), 1], [""], [T("retCust"), 1], [T("actCust"), 1], [T("ordersN"), 1], [T("addedCust"), 1]], shown.map(function (m) {
      var x = by[m], b = el("span", "hb"), i = el("i"), u = el("u"); u.style.width = Math.max(1, x.nw / top * 100) + "%"; i.appendChild(u); b.appendChild(i); b.style.minWidth = "80px";
      return [btn((ui.ncm === m ? "▾ " : "▸ ") + m.slice(5) + "-" + m.slice(0, 4), "lk", function () { ui.ncm = ui.ncm === m ? "" : m; A.draw(); }), num(x.nw), b, old(m) ? "—" : num(x.ret), old(m) ? "—" : num(x.act), old(m) ? "—" : num(x.orders), num(x.reg)];
    }), [T("total"), num(total("nw")), "", num(sum(shown, function (m) { return old(m) ? 0 : by[m].ret; })), "", num(sum(shown, function (m) { return old(m) ? 0 : by[m].orders; })), num(total("reg"))]);
    main.appendChild(A.tools(T("newByMonth") + " " + (ui.ncy === "*" ? T("allYears") : ui.ncy), mt)); main.appendChild(mt);
    if (shown.some(old)) main.appendChild(hint(T("oldData")));
    if (ui.ncm && by[ui.ncm]) {
      var nl = by[ui.ncm].list.slice().sort(function (a, b) { return (a[C.first] < b[C.first] ? -1 : 1); });
      main.appendChild(el("h2", "", T("newList") + " " + ui.ncm + " (" + nl.length + ")"));
      var lt = table([["#", 1], [T("no2")], [T("custName")], [T("mobile")], [T("firstO")], [T("allOrders"), 1]], nl.map(function (c, i) { return [num(i + 1), ltr(String(c[C.no])), c[C.name], ltr(c[C.mob] || "—"), show(c[C.first]), num(c[C.n])]; }));
      main.appendChild(A.tools(T("newList") + " " + ui.ncm, lt)); main.appendChild(lt);
    }
    // who came most: all years = all his orders; a year = his orders that year on the page
    var inYear = {}; if (ui.ncy !== "*") mine(data().orders, O.br).forEach(function (o) { if (!o[O.off] && dayOf(o[O.date]).slice(0, 4) === ui.ncy) inYear[o[O.cust]] = (inYear[o[O.cust]] || 0) + 1; });
    var rep = all.map(function (c) { return [c, ui.ncy === "*" ? c[C.n] : inYear[c[C.no]] || 0]; }).filter(function (x) { return x[1] >= 1 && x[0][C.n] >= 2; }).sort(function (a, b) { return b[1] - a[1] || b[0][C.n] - a[0][C.n] || b[0][C.net] - a[0][C.net]; });
    main.appendChild(el("h2", "", T("repCust") + " · " + (ui.ncy === "*" ? T("allYears") : ui.ncy) + " (" + rep.length + ")"));
    if (!rep.length) { main.appendChild(el("p", "empty", T("empty"))); return; }
    var rt = table([["#", 1], [T("no2")], [T("custName")], [T("mobile")], [T("ordersN") + (ui.ncy === "*" ? "" : " " + ui.ncy), 1], [T("allOrders"), 1], [T("sales"), 1], [T("firstO")], [T("lastO")]], rep.slice(0, ui.n).map(function (x, i) { var c = x[0]; return [num(i + 1), ltr(String(c[C.no])), c[C.name], ltr(c[C.mob] || "—"), num(x[1]), num(c[C.n]), num(c[C.net]), show(c[C.first]), show(c[C.last])]; }));
    main.appendChild(A.tools(T("repCust"), rt)); main.appendChild(rt); more(main, rep, ui.n);
  }
  SCREENS.cust = function (main) {
    main.appendChild(A.title(T("cust"), can() ? btn("+ " + T("newCust"), "go", function () { custForm(null); }) : null));
    if (!A.need(["cust"])) { main.appendChild(A.waiting()); return; }
    var v = ui.cv || "every"; main.appendChild(A.chips([["every", T("every")], ["debt", T("unpaid")], ["top", T("topCust")], ["fresh", T("newByMonth")], ["block", T("blocked")]], v, function (k) { ui.cv = k; ui.n = 40; A.draw(); }));
    var all = mine(data().cust, C.br), debt = {}; data().orders.forEach(function (o) { if (owes(o) > 0.5) debt[o[O.cust]] = (debt[o[O.cust]] || 0) + owes(o); });
    if (v === "fresh") { freshCust(main, all); return; }
    var list = el("div"); main.appendChild(el("div", "bar", A.search("cq", T("findCust"), fill))); main.appendChild(list);
    function fill() {
      var f = A.finder(ui.cq), a = all.filter(function (c) { return (!f || f(c[C.no], c[C.name], c[C.mob], c[C.mob2])) && (v !== "debt" || debt[c[C.no]]) && (v !== "block" || c[C.block]); });
      if (v === "debt") a.sort(function (x, y) { return debt[y[C.no]] - debt[x[C.no]]; }); if (v === "top") a = a.slice().sort(function (x, y) { return y[C.net] - x[C.net]; });
      list.textContent = ""; list.appendChild(hint(frag(num(a.length), " " + T("customers"), v === "debt" ? frag(" · ", num(sum(a, function (c) { return debt[c[C.no]]; }))) : "")));
      a.slice(0, ui.n).forEach(function (c) {
        var d = el("details"), left = debt[c[C.no]] || 0;
        d.appendChild(el("summary", "", el("b", "", c[C.name]), el("span", "e", c[C.block] ? el("span", "tag r", T("blocked")) : ltr(c[C.mob])), el("span", "m", num(c[C.n]), " " + T("ordersN") + " · ", num(c[C.pcs]), " " + T("pcs") + " · ", num(c[C.net])), el("span", "e m" + (left ? " bad" : ""), left ? frag(T("left") + " ", num(left)) : show(c[C.last]))));
        d.addEventListener("toggle", function () {
          if (!d.open || d.children.length > 1) return;
          var l = el("dl"), row = function (k, x) { if (x) { l.appendChild(el("dt", "", T(k))); l.appendChild(el("dd", "", x)); } }, b = el("div", "bar acts"), mob = A.mobOf(c[C.mob]);
          row("no2", ltr(String(c[C.no]))); row("mobile", ltr(c[C.mob])); row("mobile2", c[C.mob2] && ltr(c[C.mob2])); row("address", c[C.addr]); row("vatNo", c[C.vat] && ltr(c[C.vat])); row("first2", show(c[C.first])); row("last2", show(c[C.last])); row("notes", c[C.note]); if (c[C.block]) row("blocked", c[C.block]);
          if (mob) b.appendChild(A.waLink(mob, "", T("aWhats")));
          if (can()) {
            b.appendChild(btn(T("newOrder"), "", function () { A.newOrder(c[C.no]); }));
            b.appendChild(btn(T("edit"), "", function () { custForm(c); }));
            b.appendChild(btn(T("newAlt"), "", function () { when(["alt"], function () { altForm(null, null, c); }); }));
            b.appendChild(c[C.block] ? btn(T("unblock"), "", function () { P.send("unblock", { cu: c[C.no] }, T("unblock") + " – " + c[C.name]); }) : btn(T("block"), "", function () { ask(T("block") + " – " + c[C.name], [{ k: "why", label: T("why2"), type: "text" }], function (x) { return x.why ? null : T("typeWhy"); }, "block", { cu: c[C.no] }, function (x) { return x.why; }); }));
          }
          var os = data().orders.filter(function (o) { return o[O.cust] === c[C.no]; }), in2 = el("div", "in", l, b);
          if (os.length) in2.appendChild(A.orderTable(os.slice(0, 30)));
          d.appendChild(in2);
        });
        list.appendChild(d);
      });
      more(list, a, ui.n);
    }
    fill();
  };

  // ---------------------------------------------------------------- alterations
  function altForm(a, o, c) {
    var m = data().meta;
    ask(T(a ? "edit" : "newAlt") + (a ? " " + a[AL.no] : "") + (o ? " #" + o[O.no] : c ? " – " + c[C.name] : ""), (a || o || c ? [] : [{ k: "o", label: T("orderNo"), type: "int" }]).concat([{ k: "q", label: T("pieces"), type: "int", value: a ? a[AL.q] : 1 }, { k: "det", label: T("whatAlt"), type: "area", value: a ? a[AL.what] : "" }, { k: "d", label: T("readyOn"), type: "date", value: a ? a[AL.ready] : add(today(), 3) },
      { k: "fb", label: T("faultOf"), type: "select", value: a ? a[AL.fb] : "", options: [["", "—"]].concat((m.faults || []).map(function (x) { return [x, x]; })) }, { k: "fp", label: T("faultWho"), type: "text", value: a ? a[AL.fp] : "" }, { k: "a", label: T("amount"), type: "num", value: a ? a[AL.price] || "" : "" }]),
      function (v) { return !a && !o && !c && !A.orderOf(v.o) ? T("pickOrder") : !v.det ? T("typeNote") : v.q < 1 ? T("typeQty") : null; },
      "alt", a ? { id: a[AL.no], o: a[AL.order], cu: a[AL.cust], b: a[AL.br] } : o ? { o: o[O.no], b: o[O.br] } : c ? { cu: c[C.no], b: A.homeBranch() } : { b: A.homeBranch() }, function (v) { return "×" + v.q + " " + v.det.slice(0, 40); });
  }
  SCREENS.alts = function (main) {
    main.appendChild(A.title(T("alts"), can() ? btn("+ " + T("newAlt"), "go", function () { when(["alt"], function () { altForm(null, null, null); }); }) : null));
    if (!A.need(["alt"])) { main.appendChild(A.waiting()); return; }
    var steps = data().meta.alts || [], v = ui.av || "open", all = mine(data().alt, AL.br), isDone = function (a) { return a[AL.st] === steps[steps.length - 1]; };
    main.appendChild(A.chips([["open", T("work")]].concat(steps.map(function (s, i) { return [s, s + " (" + all.filter(function (a) { return a[AL.st] === s; }).length + ")"]; })), v, function (k) { ui.av = k; A.draw(); }));
    var a = all.filter(function (x) { return v === "open" ? !isDone(x) : x[AL.st] === v; });
    if (!a.length) main.appendChild(el("p", "empty", T("empty")));
    a.slice(0, 200).forEach(function (x) {
      var late = !isDone(x) && x[AL.ready] && x[AL.ready] < today(), b = el("div", "bar"), i = steps.indexOf(x[AL.st]);
      if (can()) {
        if (i + 1 < steps.length) b.appendChild(btn("→ " + steps[i + 1], "go", function () { P.send("alts", { id: x[AL.no], st: steps[i + 1] }, T("alts") + " " + x[AL.no] + " – " + steps[i + 1]); }));
        b.appendChild(btn(T("edit"), "", function () { altForm(x); }));
      }
      if (x[AL.mob]) {
        var t = (data().meta.wa.alteration || "").split("{name}").join(x[AL.name]).split("{order}").join(x[AL.no]).split("{pcs}").join(x[AL.q]).split("{amount}").join(x[AL.price]);
        b.appendChild(i === 2 && t ? A.waLink(x[AL.mob], t, T("w_alteration"), can() ? function () { P.send("wa", { alt: x[AL.no], t: "alteration" }, T("w_alteration") + " " + x[AL.no]); } : null) : A.waLink(x[AL.mob], "", T("aWhats")));
      }
      main.appendChild(el("div", "panel", el("div", "head", el("b", "", ltr(String(x[AL.no])), " – " + x[AL.name]), el("span", "tag " + (isDone(x) ? "g" : late ? "r" : i === 2 ? "g" : "a"), x[AL.st] || "—")),
        el("p", "", x[AL.what]), hint(frag(ltr("×" + x[AL.q]), x[AL.order] ? frag(" · ", A.orderLink(x[AL.order])) : "", " · " + T("readyOn") + " ", show(x[AL.ready]), x[AL.fb] ? " · " + T("faultOf") + ": " + x[AL.fb] + " " + x[AL.fp] : "", x[AL.price] ? frag(" · ", num(x[AL.price])) : "")), b));
    });
  };

  // ---------------------------------------------------------------- WhatsApp messages
  SCREENS.msgs = function (main) {
    var os = mine(data().orders, O.br).filter(function (o) { return A.mobOf(o[O.mob]); }), v = ui.mv || "ready", sent = {};
    if (A.need(["wa"])) data().wa.forEach(function (x) { var k = String(x[1]).split(" ")[0] + "|" + x[2]; if (!sent[k]) sent[k] = x[0]; });
    var lists = { ready: os.filter(function (o) { return A.isReady(o); }), sample: os.filter(function (o) { return isOpen(o) && o[O.prova] === 1 && o[O.pdone]; }), due: os.filter(A.isDebt), delay: os.filter(function (o) { var d = dayOf(o[O.appt]); return isOpen(o) && !A.isReady(o) && d >= today() && d <= add(today(), 3); }) };
    var told = { ready: function (o) { return o[O.sent]; }, sample: function (o) { return o[O.psent]; }, due: function (o) { return sent["DUE|" + o[O.no]]; }, delay: function (o) { return sent["DELAY|" + o[O.no]]; } };
    main.appendChild(hint(T("msgHint")));
    main.appendChild(A.chips(Object.keys(lists).map(function (k) { return [k, T("m_" + k) + " (" + lists[k].filter(function (o) { return !told[k](o); }).length + ")"]; }).concat([["log", T("sentLog")]]), v, function (k) { ui.mv = k; ui.n = 40; A.draw(); }));
    if (v === "log") {
      if (!data().wa) { main.appendChild(A.waiting()); return; }
      var w = data().wa; if (!w.length) main.appendChild(el("p", "empty", T("empty")));
      else main.appendChild(table([[T("date")], [T("kind")], [T("order")], [T("mobile")]], w.slice(0, ui.n * 2).map(function (x) { return [A.stamp(x[0]), x[1], x[2] ? (A.orderOf(x[2]) ? A.orderLink(x[2]) : ltr(String(x[2]))) : "—", ltr(x[4])]; })));
      more(main, w, ui.n * 2); return;
    }
    var a = lists[v].slice().sort(function (x, y) { return (told[v](x) ? 1 : 0) - (told[v](y) ? 1 : 0); });
    if (!a.length) main.appendChild(el("p", "empty", T("empty")));
    a.slice(0, ui.n).forEach(function (o) {
      var at = told[v](o);
      main.appendChild(el("div", "nowjob", el("div", "", A.orderLink(o[O.no]), " ", el("b", "", o[O.name]), el("div", "hint", ltr("×" + o[O.pcs]), " · ", show(o[O.appt]), owes(o) > 0.5 ? frag(" · " + T("left") + " ", num(owes(o))) : "", at ? frag(" · ✔ ", A.stamp(at)) : "")), A.waSend(o, v)));
    });
    more(main, a, ui.n);
  };

  // ---------------------------------------------------------------- the cashier's desk
  SCREENS.till = function (main) {
    var box = el("div"), t = today(), os = mine(data().orders, O.br), ps = mine(data().pays, P2.br).filter(function (x) { return dayOf(x[P2.date]) === t; }), q = A.search("tq", T("search"), fill);
    q.style.fontSize = "20px"; q.style.minHeight = "56px"; main.appendChild(el("div", "bar", q)); main.appendChild(box);
    function row(o) {
      var b = el("div", "bar"); b.style.margin = "0";
      if (can() && owes(o) > 0.5) b.appendChild(btn(T("aPay"), "go", function () { A.payForm(o); }));
      if (can() && isOpen(o)) b.appendChild(btn(T("aDeliver"), "", function () { A.giveForm(o); }));
      return el("div", "nowjob", el("div", "", A.orderLink(o[O.no]), " ", el("b", "", o[O.name]), " ", A.stateTag(o), el("div", "hint", num(o[O.pcs]), " " + T("pcs") + " · " + T("total") + " ", num(o[O.net]), " · ", owes(o) > 0.5 ? el("b", "bad", T("left") + " ", num(owes(o))) : T("done"))), b);
    }
    function list(head, a, n) { if (!a.length) return; box.appendChild(el("h2", "", head + " (" + a.length + ")")); a.slice(0, n).forEach(function (o) { box.appendChild(row(o)); }); }
    function fill() {
      box.textContent = ""; var f = A.finder(ui.tq);
      if (f) { var hit = os.filter(function (o) { return !o[O.off] && f(o[O.no], o[O.name], o[O.mob]); }).sort(function (a, b) { return (isOpen(b) || owes(b) > 0.5 ? 1 : 0) - (isOpen(a) || owes(a) > 0.5 ? 1 : 0); }); if (hit.length) list(T("orders"), hit, 25); else box.appendChild(el("p", "empty", T("empty"))); return; }
      var s = A.sums(ps); box.appendChild(el("h2", "", T("cashBox")));
      box.appendChild(grid(A.WAYS.slice(0, 3).map(function (w) { var g = function (x) { return x[w[1]]; }; return tile(T(w[0]), num(sum(s.r, g) - sum(s.v, g)), frag("+ ", num(sum(s.r, g)), " − ", num(sum(s.v, g))), w[0] === "cash" ? "gold" : ""); }).concat([tile(T("recv"), num(s.recv), frag(num(s.r.length), " " + T("receipt")), "good")])));
      A.moneyActs(box);
      list(T("ready"), os.filter(A.isReady).sort(A.byDue), 20);
      list(T("noDeposit"), os.filter(function (o) { return !o[O.off] && !o[O.gift] && o[O.paid] <= 0 && owes(o) > 0.5 && dayOf(o[O.date]) >= add(t, -7); }), 20);
      if (ps.length) { box.appendChild(el("h2", "", T("moves"))); box.appendChild(A.payRows(ps)); }
    }
    fill();
  };

  // ---------------------------------------------------------------- the money of a day or longer (one of the daily reports: daily.js)
  A.moneyDay = function (main) {
    var r = A.perOf("daily"); main.appendChild(A.period("daily"));
    var a = between(mine(data().pays, P2.br), P2.date, r), s = A.sums(a), got = function (k) { return s.r.filter(function (x) { return x[P2.kind] === k; }); }, tot = function (x) { return x[P2.total]; };
    var back = got("RETURN"), os = between(mine(data().orders, O.br), O.date, r).filter(function (o) { return !o[O.off]; });
    main.appendChild(grid([tile(T("sales"), num(sum(os, A.netOf)), frag(num(os.length), " " + T("ordersN") + " · ", num(pcs(os)), " " + T("pcs")), "gold"), tile(T("recv"), num(s.recv), null, "good"), tile(T("downs"), num(sum(s.r.filter(function (x) { return x[P2.kind] !== "DUE" && x[P2.kind] !== "RETURN" && x[P2.total] >= 0; }), tot))), tile(T("dues"), num(sum(got("DUE"), tot))),
      tile(T("discount"), num(sum(s.r, function (x) { return x[P2.kind] === "RETURN" ? 0 : x[P2.disc]; }))), tile(T("refunds"), num(-sum(back, tot)), null, back.length ? "bad" : ""), tile(T("spent"), num(s.spent), null, s.spent ? "bad" : ""), tile(T("net"), num(s.recv - s.spent))]));
    var two = el("div", "cols"), users = {};
    a.forEach(function (x) { var u = users[x[P2.by] || "—"] = users[x[P2.by] || "—"] || [0, 0, 0]; u[0]++; u[x[P2.type] === 1 ? 1 : 2] += x[P2.total]; });
    two.appendChild(el("div", "", el("h2", "", T("method")), A.wayTable(s))); two.appendChild(el("div", "", el("h2", "", T("byUser")), table([[T("user")], [T("moves"), 1], [T("recv"), 1], [T("spent"), 1]], Object.keys(users).map(function (u) { return [u, num(users[u][0]), num(users[u][1]), num(users[u][2])]; })))); main.appendChild(two);
    main.appendChild(el("h2", "", T("moves"))); if (!a.length) { main.appendChild(el("p", "empty", T("empty"))); return; }
    var many = data().meta.branches.length > 1;
    var box = table([[T("date")], [T("no2"), 1], [T("order")], [T("name2")], [T("orderTotal"), 1], [T("downs"), 1], [T("dues"), 1], [T("spent"), 1], [T("discount"), 1], [T("method")], [T("pieces"), 1], [T("user")]].concat(many ? [[T("branch")]] : []), a.map(function (x) {
      var o = x[P2.order] ? A.orderOf(x[P2.order]) : null, inn = x[P2.type] === 1, due = x[P2.kind] === "DUE";
      return [A.stamp(x[P2.date]), num(x[P2.no]), x[P2.order] ? A.orderLink(x[P2.order]) : "—", x[P2.name] + (inn ? "" : " (" + (x[P2.kind] || T("voucher")) + ")"), o ? num(o[O.net]) : "", inn && !due && x[P2.total] >= 0 ? num(x[P2.total]) : "", inn && due ? num(x[P2.total]) : "", inn ? (x[P2.total] < 0 ? num(-x[P2.total]) : "") : num(x[P2.total]), x[P2.disc] && x[P2.kind] !== "RETURN" ? num(x[P2.disc]) : "", A.WAYS.filter(function (w) { return x[w[1]]; }).map(function (w) { return T(w[0]); }).join(" + "), x[P2.q] ? num(x[P2.q]) : "", x[P2.by]].concat(many ? [A.branchName(x[P2.br])] : []);
    }));
    main.appendChild(A.tools(T("daily") + " " + r[0] + (r[0] === r[1] ? "" : " – " + r[1]), box)); main.appendChild(box);
  };

  // ---------------------------------------------------------------- reports
  SCREENS.reports = function (main) {
    var v = ui.rv || "over"; main.appendChild(A.chips([["over", T("r_over")], ["due", T("r_due")], ["plan14", T("r_plan")], ["team", T("workers")], ["tex", T("fabrics2")], ["cust", T("topCust")], ["hz", T("hingeZip")]], v, function (k) { ui.rv = k; ui.n = 40; A.draw(); }));
    var os = mine(data().orders, O.br), live = os.filter(function (o) { return !o[O.off]; });
    if (v === "due") {
      var debt = live.filter(A.isDebt).sort(function (a, b) { return owes(b) - owes(a); }), done = debt.filter(function (o) { return !isOpen(o); });
      main.appendChild(grid([tile(T("unpaid"), num(sum(debt, owes)), frag(num(debt.length), " " + T("ordersN")), "bad"), tile(T("dueGiven"), num(sum(done, owes)), frag(num(done.length), " " + T("ordersN")), "bad"), tile(T("dueOpen"), num(sum(debt, owes) - sum(done, owes)))]));
      if (!debt.length) return; var box = A.orderTable(debt.slice(0, 500)); main.appendChild(A.tools(T("r_due"), box)); main.appendChild(box); return;
    }
    if (v === "plan14") {
      var cap = data().meta.cap || [], per = +cap[0] || 0, open = live.filter(isOpen), rows = [], t = today();
      var todo = function (a) { return sum(a, function (o) { return Math.max(0, o[O.pcs] - o[O.sewn]); }); }, late = open.filter(A.isLate), over = todo(late);
      rows.push([el("b", "bad", T("late")), num(late.length), num(pcs(late)), num(over), "", ""]);
      for (var i = 0; i < 14; i++) {
        var d = add(t, i), a = open.filter(function (o) { return dayOf(o[O.appt]) === d; }), off = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date(d + "T12:00:00Z").getUTCDay()] === cap[2], c = off ? (cap[3] === "Half day" ? Math.floor((per + 1) / 2) : 0) : per;
        over = Math.max(0, over + todo(a) - c);
        rows.push([frag(A.weekday(d) + " ", show(d)), num(a.length), num(pcs(a)), num(todo(a)), per ? (off && !c ? T("dayOff") : num(c)) : "—", per ? (over > 0 ? el("span", "tag r", T("behind") + " " + txt(over)) : el("span", "tag g", "✔")) : ""]);
      }
      if (!per) main.appendChild(hint(T("capNotSet")));
      var p14 = table([[T("appt")], [T("ordersN"), 1], [T("pcs"), 1], [T("toSew"), 1], [T("cap_p"), 1], [T("behind")]], rows); main.appendChild(A.tools(T("r_plan"), p14)); main.appendChild(p14); return;
    }
    if (v === "hz") {
      var by = {}; live.forEach(function (o) { if (o[O.hinge] || o[O.zip]) { var m = dayOf(o[O.date]).slice(0, 7), x = by[m] = by[m] || [0, 0, 0]; x[0] += o[O.hinge]; x[1] += o[O.hd]; x[2] += o[O.zip]; } });
      var hz = table([[T("monthOf")], [T("hinge"), 1], [T("hingeDone"), 1], [T("zip"), 1]], Object.keys(by).sort().reverse().map(function (m) { return [ltr(m), num(by[m][0]), num(by[m][1]), num(by[m][2])]; })); main.appendChild(A.tools(T("hingeZip"), hz)); main.appendChild(hz);
      var wait = live.filter(function (o) { return isOpen(o) && o[O.hd] < o[O.hinge]; }).sort(A.byDue); main.appendChild(el("h2", "", T("hingeWait") + " (" + wait.length + ")")); if (wait.length) main.appendChild(A.orderTable(wait.slice(0, 100))); return;
    }
    var r = A.perOf("reports", "month"); main.appendChild(A.period("reports", ["today", "d7", "month", "last", "year"]));
    var mineO = between(live, O.date, r), ps = between(mine(data().pays, P2.br), P2.date, r), s = A.sums(ps);
    if (v === "over") {
      var off2 = between(os, O.date, r).filter(function (o) { return o[O.off]; }), back = s.r.filter(function (x) { return x[P2.kind] === "RETURN"; });
      main.appendChild(grid([tile(T("sales"), num(sum(mineO, A.netOf)), frag(num(mineO.length), " " + T("ordersN") + " · ", num(pcs(mineO)), " " + T("pcs")), "gold"), tile(T("recv"), num(s.recv), null, "good"), tile(T("spent"), num(s.spent), null, "bad"), tile(T("net"), num(s.recv - s.spent)),
        tile(T("discount"), num(sum(mineO, function (o) { return o[O.disc]; }))), tile(T("refunds"), num(-sum(back, function (x) { return x[P2.total]; }))), tile(T("avgOrder"), num(mineO.length ? sum(mineO, A.netOf) / mineO.length : 0)), tile(T("cancelled"), num(off2.length))]));
      var days = [], sold = {}, got = {}; for (var x = r[0]; x <= r[1] && days.length < 400; x = add(x, 1)) days.push(x);
      var cut = days.length > 62 ? 7 : 10, keys = days.map(function (z) { return z.slice(0, cut); }).filter(function (z, i, a) { return a.indexOf(z) === i; });
      mineO.forEach(function (o) { var k = dayOf(o[O.date]).slice(0, cut); sold[k] = (sold[k] || 0) + o[O.net]; }); s.r.forEach(function (p) { var k = dayOf(p[P2.date]).slice(0, cut); got[k] = (got[k] || 0) + p[P2.total]; });
      if (keys.length > 1) { var dd = keys.map(function (k) { return k.length === 7 ? k + "-01" : k; }), c2 = el("div", "cols"); c2.appendChild(el("div", "", el("h2", "", T("sales")), A.bars(T("sales"), dd, keys.map(function (k) { return sold[k] || 0; })))); c2.appendChild(el("div", "", el("h2", "", T("recv")), A.bars(T("recv"), dd, keys.map(function (k) { return got[k] || 0; })))); main.appendChild(c2); }
      var c3 = el("div", "cols"); c3.appendChild(el("div", "", el("h2", "", T("method")), A.wayTable(s)));
      c3.appendChild(el("div", "", el("h2", "", T("byCat")), A.hbars(A.group(s.v, function (p) { return p[P2.kind] || "—"; }, function (p) { return p[P2.total]; }))));
      c3.appendChild(el("div", "", el("h2", "", T("status")), A.hbars(A.group(mineO, function (o) { return data().meta.status[o[O.st]] || "—"; }, function () { return 1; }))));
      if (A.shops().length > 1 && ui.branch === "") c3.appendChild(el("div", "", el("h2", "", T("branch")), A.hbars(A.group(mineO, function (o) { return A.branchName(o[O.br]); }, A.netOf))));
      main.appendChild(c3); return;
    }
    if (v === "team") {
      var w = between(data().work, W.day, r).filter(function (z) { return ui.branch === "" || String(A.empBranch(z[W.emp])) === ui.branch; }), pv = A.pivot(w); main.appendChild(A.tools(T("workers") + " " + r[0] + " – " + r[1], pv)); main.appendChild(pv);
      main.appendChild(el("h2", "", K("STITCH"))); main.appendChild(A.hbars(A.group(w.filter(function (z) { return z[W.kind] === "STITCH"; }), function (z) { return A.empName(z[W.emp]); }, function (z) { return z[W.qty]; })));
      var perDay = A.group(w.filter(function (z) { return z[W.kind] === "STITCH"; }), function (z) { return z[W.day]; }, function (z) { return z[W.qty]; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }); if (perDay.length > 1) main.appendChild(A.bars(K("STITCH"), perDay.map(function (z) { return z[0]; }), perDay.map(function (z) { return z[1]; })));
      return;
    }
    if (v === "cust") {
      var top = A.group(mineO, function (o) { return o[O.cust]; }, A.netOf).slice(0, 50), by2 = {}; mineO.forEach(function (o) { var z = by2[o[O.cust]] = by2[o[O.cust]] || [o[O.name], o[O.mob], 0, 0, 0]; z[2]++; z[3] += o[O.pcs]; z[4] += owes(o); });
      var ct = table([["#", 1], [T("custName")], [T("mobile")], [T("ordersN"), 1], [T("pcs"), 1], [T("sales"), 1], [T("left"), 1]], top.map(function (z, i) { var y = by2[z[0]]; return [num(i + 1), y[0], ltr(y[1]), num(y[2]), num(y[3]), num(z[1]), num(y[4])]; })); main.appendChild(A.tools(T("topCust"), ct)); main.appendChild(ct); return;
    }
    if (!A.need(["fab", "goods"])) { main.appendChild(A.waiting()); return; }
    var ids = {}; mineO.forEach(function (o) { ids[o[O.no]] = 1; });
    var fb = {}; data().fab.forEach(function (z) { if (ids[z[F.order]]) { var y = fb[z[F.tex]] = fb[z[F.tex]] || [0, 0]; y[0] += z[F.q]; y[1] += z[F.q] * z[F.price]; } });
    var ft = table([[T("fabric"), "t"], [T("barcode")], [T("pcs"), 1], [T("sales"), 1], [T("stock"), 1]], Object.keys(fb).sort(function (a, b) { return fb[b][0] - fb[a][0]; }).slice(0, 200).map(function (k) { var z = tex(+k); return [z ? z[X.name] : T("ownFabric"), z ? ltr(String(z[X.code])) : "—", num(fb[k][0]), num(fb[k][1]), z && z[X.stock] != null ? num(z[X.stock]) : "—"]; }));
    main.appendChild(A.tools(T("fabrics2"), ft)); main.appendChild(ft);
  };

  // ---------------------------------------------------------------- workers: their papers, account, days
  function roleName(r) { var x = (data().meta.roles || []).filter(function (y) { return y[0] === r; })[0]; return x ? (A.en() ? x[2] : x[1]) : r || "—"; }
  function empForm(e) {
    var roles = (data().meta.roles || []).map(function (r) { return [r[0], A.en() ? r[2] : r[1]]; }), all = data().meta.branches.filter(function (b) { return b[4] !== 0; }), also = e ? String(e[E.also] || "").split(",") : [], v0 = function (i, d) { return e ? e[i] : d; };
    if (e && e[E.role] && !roles.some(function (r) { return r[0] === e[E.role]; })) roles.push([e[E.role], e[E.role]]);
    ask(T(e ? "edit" : "newEmp") + (e ? " – " + e[E.name] : ""), [{ k: "name", label: T("name2"), type: "text", value: v0(E.name, "") }, { k: "r", label: T("role"), type: "select", value: v0(E.role, "Tailor"), options: [["", "—"]].concat(roles) }]
      .concat((data().meta.roles || []).map(function (r) { return { k: "z" + r[3], label: T("also") + ": " + (A.en() ? r[2] : r[1]), type: "check", value: also.indexOf(r[3]) >= 0 }; }),
        [{ k: "ph", label: T("mobile"), type: "text", value: v0(E.ph, "") }, { k: "b", label: T("branch"), type: "select", value: String(v0(E.br, 0) || A.homeBranch()), options: all.map(function (b) { return [String(b[0]), b[1]]; }) },
          { k: "pt", label: T("payType"), type: "select", value: v0(E.pt, "P"), options: [["P", T("pt_P")], ["S", T("pt_S")], ["T", T("pt_T")]] }, { k: "bs", label: T("basic"), type: "num", value: v0(E.bs, "") || "" }, { k: "tg", label: T("target"), type: "num", value: v0(E.tg, "") || "" }, { k: "bp", label: T("bonusPiece"), type: "num", value: v0(E.bp, "") || "" },
          { k: "pr", label: T("pieceRate"), type: "num", value: v0(E.pr, "") || "" }, { k: "nat", label: T("nat"), type: "text", value: v0(E.nat, "") }, { k: "jd", label: T("joined"), type: "date", value: dayOf(v0(E.jd, "")) }, { k: "st", label: T("status"), type: "select", value: v0(E.st, "active"), options: [["active", T("st_active")], ["leave", T("st_leave")], ["stopped", T("st_stopped")]] }]),
      function (v) { if (!v.name) return T("typeName"); v.also = []; Object.keys(v).forEach(function (k) { if (/^z[A-Z]/.test(k)) { if (v[k]) v.also.push(k.slice(1)); delete v[k]; } }); v.ph = P.digits(v.ph); return null; }, "emp", e ? { e: e[E.no] } : {}, function (v) { return v.name; });
  }
  function account(no, ym) {   // one worker's month on paper
    var p = data().pay.filter(function (x) { return x[S.emp] === no && x[S.ym] === ym; })[0], b = el("div"); if (!p) return el("p", "empty", T("empty"));
    b.appendChild(table([[T("name2")], [T("amount"), 1]], [["pcs", S.pcs], ["basic", S.basic], ["commission", S.com], ["bonus", S.bonus], ["deduct", S.ded], ["absent", S.abs], ["adv", S.adv], ["netPay", S.net], ["paid", S.paid], ["left", S.left], ["advLeft", S.advLeft]].filter(function (c) { return p[c[1]] || c[0] === "netPay" || c[0] === "left"; }).map(function (c) { return [T(c[0]), num(p[c[1]])]; })));
    return b;
  }
  function accountText(e, ym) { var p = data().pay.filter(function (x) { return x[S.emp] === e[E.no] && x[S.ym] === ym; })[0]; return e[E.name] + "\n" + T("monthOf") + ": " + ym + (p ? [["pcs", S.pcs], ["basic", S.basic], ["commission", S.com], ["bonus", S.bonus], ["deduct", S.ded], ["absent", S.abs], ["adv", S.adv], ["netPay", S.net], ["paid", S.paid], ["left", S.left]].filter(function (c) { return p[c[1]]; }).map(function (c) { return "\n" + T(c[0]) + ": " + txt(p[c[1]]); }).join("") : "") + "\n" + data().meta.shop; }
  function attGrid(no) {
    var box = el("div"), m = ui.am || today().slice(0, 7), days = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate(), g = el("div", "att"), mark = {}; ui.att = ui.att || {};
    data().mon.att.forEach(function (x) { if (x[1] === no) mark[x[0]] = x[2]; });
    var move = function (n) { return function () { ui.am = add(m + "-15", n * 30).slice(0, 7); A.draw(); }; };
    box.appendChild(el("div", "bar", btn("‹", "x", move(-1)), el("b", "", ltr(m)), btn("›", "x", move(1)), el("span", "hint", T("attHint"))));
    for (var i = 1; i <= days; i++) (function (d) {
      var k = no + d, now = function () { return ui.att[k] !== undefined ? ui.att[k] : mark[d] || ""; }, b = btn("", "", function () { if (!can()) return; var v = { "": "P", P: "A", A: "L", L: "" }[now()]; ui.att[k] = v; paint(); clearTimeout(wait[k]); wait[k] = setTimeout(function () { P.send("att", { e: no, d: d, v: v }, A.empName(no) + " " + d + " " + (v ? T("att_" + v) : "—")); }, 900); });
      function paint() { var v = now(); b.className = v; b.textContent = ""; b.appendChild(frag(ltr(String(+d.slice(8))), v ? " " + T("att_" + v).slice(0, A.en() ? 3 : 4) : "")); b.setAttribute("aria-label", d + " " + (v ? T("att_" + v) : "")); }
      paint(); g.appendChild(b);
    })(m + "-" + ("0" + i).slice(-2));
    box.appendChild(g); return box;
  }
  var wait = {};
  // his own app on his phone: make the link, a new PIN (the old link stops), stop it, copy it
  function appBar(box, e) {
    var has = !!e[E.link], bar = el("div", "bar acts"), no = e[E.no], said = el("span", "hint"); said.setAttribute("role", "status");
    box.appendChild(el("h3", "", T("hisApp"), " ", el("span", has ? "tag g" : "tag", T(has ? "appOn" : "appOff"))));
    if (has) {
      bar.appendChild(btn(T("copyLink"), "", function () { var ok = function () { said.textContent = T("copied"); }; if (navigator.clipboard) navigator.clipboard.writeText(e[E.link]).then(ok, function () { said.textContent = e[E.link]; }); else said.textContent = e[E.link]; }));
      var a = el("a", "btn", T("openIt")); a.href = e[E.link]; a.target = "_blank"; a.rel = "noopener"; bar.appendChild(a);
    }
    if (can() && e[E.st] !== "stopped") bar.appendChild(btn(T(has ? "newPin" : "makeApp"), has ? "" : "go", function () { ask(T(has ? "newPin" : "makeApp") + " – " + e[E.name], [{ type: "info", label: T(has ? "newPinHint" : "makeAppHint") }], null, "app", { e: no }, function () { return e[E.name]; }); }));
    if (can() && has) bar.appendChild(btn(T("stopApp"), "bad", function () { ask(T("stopApp") + " – " + e[E.name], [{ type: "info", label: T("stopAppHint") }], null, "app", { e: no, stop: 1 }, function () { return e[E.name]; }); }));
    bar.style.marginBottom = "12px"; box.appendChild(bar); box.appendChild(said);
  }
  A.appPin = function (no, pin) {
    var who = function () { return (data().mon ? data().mon.who : []).filter(function (x) { return x[E.no] === no; })[0]; }, e = who(), was = e ? e[E.link] : "", d = dialog("mid", T("hisApp") + (e ? " – " + e[E.name] : "")), bar = el("div", "bar acts"), b = el("p", "pin", ltr(pin)), n = 0;
    d.appendChild(el("p", "", T("pinIs"))); d.appendChild(b); d.appendChild(hint(T("pinOnce"))); d.appendChild(bar);
    function draw() {
      var e = who(), mob = e ? A.mobOf(e[E.ph]) : "", fresh = e && e[E.link] && e[E.link] !== was; bar.textContent = "";
      if (!fresh) bar.appendChild(hint(T("linkComing"))); else if (mob) bar.appendChild(A.waLink(mob, linkText(e), T("sendLink"))); else bar.appendChild(el("p", "", ltr(e[E.link])));
      if (mob) bar.appendChild(A.waLink(mob, "PIN: " + pin, T("sendPin")));
      return fresh;
    }
    if (!draw()) var t = setInterval(function () { if (!d.open || ++n > 40) { clearInterval(t); return; } if (draw()) clearInterval(t); else if (n % 3 === 1) A.load(); }, 2000);
  };
  function linkText(e) { return e[E.name] + "\n" + data().meta.shop + " – My work / عملي / میرا کام / मेरा काम:\n" + e[E.link] + "\n\nEN: Open in Chrome (iPhone: Safari), type the PIN, then “Install the app”.\nAR: افتح الرابط في Chrome (آيفون: Safari)، اكتب الرقم السري، ثم «تثبيت التطبيق».\nUR: لنک Chrome میں کھولیں، PIN لکھیں، پھر «ایپ انسٹال کریں»۔\nHI: लिंक Chrome में खोलें, PIN लिखें, फिर «ऐप इंस्टॉल करें»।"; }
  SCREENS.team = function (main) {
    var bar = can() ? btn("+ " + T("newEmp"), "go", function () { empForm(null); }) : null;
    main.appendChild(A.title(T("team"), bar, can() ? btn(T("share"), "", function () {
      var w = A.emps(), m = today().slice(0, 7);
      ask(T("share"), [{ type: "info", label: T("shareHint") }, { k: "e", label: T("shareFrom"), type: "select", options: [["", "—"]].concat(w) }, { k: "e2", label: T("shareTo"), type: "select", options: [["", "—"]].concat(w) }, { k: "k", label: T("step"), type: "select", value: "STITCH", options: ["CUT", "STITCH", "HINGE", "EMBROIDERY"].map(function (k) { return [k, K(k)]; }) }, { k: "q", label: T("pieces"), type: "num", value: 1 }, { k: "o", label: T("orderNo"), type: "int" }],
        function (v) { return !v.e || !v.e2 || v.e === v.e2 ? T("pickTwo") : v.q < 0.5 ? T("typeQty") : null; }, "share", { ym: m }, function (v) { return A.empName(+v.e) + " → " + A.empName(+v.e2) + " ×" + txt(v.q); });
    }) : null));
    if (!A.need(["mon"])) { main.appendChild(A.waiting()); return; }
    var v = ui.sv || "active"; main.appendChild(A.chips([["active", T("st_active")], ["leave", T("st_leave")], ["stopped", T("st_stopped")]], v, function (k) { ui.sv = k; A.draw(); }));
    var months = [today().slice(0, 7)].concat(data().pay.map(function (x) { return x[S.ym]; })).filter(function (m, i, a) { return m && a.indexOf(m) === i; }).sort().reverse();
    if (months.indexOf(ui.tym) < 0) ui.tym = months[0];
    if (months.length > 1) main.appendChild(A.chips(months.map(function (m) { return [m, ltr(m.slice(5) + "-" + m.slice(0, 4))]; }), ui.tym, function (m) { ui.tym = m; A.draw(); }));
    var ym = ui.tym, list = mine(data().mon.who, E.br).filter(function (e) { return e[E.st] === v; });
    if (!list.length) main.appendChild(el("p", "empty", T("empty")));
    list.forEach(function (e) {
      var no = e[E.no], p = data().pay.filter(function (x) { return x[S.emp] === no && x[S.ym] === ym; })[0], d = el("details"), done = sum(data().work, function (w) { return w[W.emp] === no && w[W.day].slice(0, 7) === ym ? A.cnt(w) : 0; });
      d.appendChild(el("summary", "", el("b", "", e[E.name]), el("span", "e", el("span", "tag", roleName(e[E.role]))), el("span", "m", ltr(ym.slice(5) + "-" + ym.slice(0, 4)), ": ", num(done), e[E.tg] > 0 ? frag(" / ", num(e[E.tg])) : "", " " + T("pieceN") + (data().meta.branches.length > 1 && A.branchOf(e[E.br]) ? " · " + A.branchName(e[E.br]) : "")), el("span", "e m", p ? frag(T("left") + " ", num(p[S.left])) : "")));
      function fill() {
        if (d.children.length > 1) return;
        var i = el("div", "in"), l = el("dl"), row = function (k, x) { if (x) { l.appendChild(el("dt", "", T(k))); l.appendChild(el("dd", "", x)); } }, b = el("div", "bar acts"), mob = A.mobOf(e[E.ph]);
        row("no2", ltr(String(no))); row("mobile", e[E.ph] && ltr(e[E.ph])); row("also", String(e[E.also] || "").split(",").filter(Boolean).map(K).join("، ")); row("payType", T("pt_" + e[E.pt]) + (e[E.bs] ? " – " + txt(e[E.bs]) : "")); row("nat", e[E.nat]); row("joined", e[E.jd] && show(e[E.jd]));
        if (mob) {
          b.appendChild(A.waLink(mob, "", T("aWhats")));
          if (e[E.link]) b.appendChild(A.waLink(mob, linkText(e), T("sendLink")));
          b.appendChild(A.waLink(mob, accountText(e, ym), T("sendSlip")));
        }
        b.appendChild(btn(T("printSlip"), "", function () { A.print(e[E.name] + " – " + ym, account(no, ym)); }));
        if (can()) b.appendChild(btn(T("edit"), "", function () { empForm(e); }));
        i.appendChild(l);
        if (e[E.tg] > 0) {   // the month's pieces against his target
          var tg = el("div", "grid"), tt = A.tile(T("targetOf") + " " + ym, frag(num(done), " / ", num(e[E.tg])), Math.round(done / e[E.tg] * 100) + "%", "small " + (done >= e[E.tg] ? "good" : "")), pb = el("span", "pb"), pu = el("u");
          pu.style.width = Math.min(100, done / e[E.tg] * 100) + "%"; pb.appendChild(pu); tt.appendChild(pb); tg.appendChild(tt); i.appendChild(tg);
        }
        i.appendChild(b); appBar(i, e);
        if (e[E.st] !== "stopped") A.workerActs(i, no);
        var two = el("div", "cols"), left = el("div", "", el("h3", "", T("pay") + " " + ym), account(no, ym)), right = el("div", "", el("h3", "", T("attendance")), attGrid(no)); two.appendChild(left); two.appendChild(right); i.appendChild(two);
        var lines = data().mon.lines.filter(function (x) { return x[L.emp] === no; });
        if (lines.length) { i.appendChild(el("h3", "", T("moves"))); i.appendChild(table([[T("date")], [T("monthOf")], [T("kind")], [T("amount"), 1], [T("note"), "t"], [""]], lines.slice(0, 60).map(function (x) {
          var del = can() && (x[L.kind] === "DED" || x[L.kind] === "BONUS") ? btn("✕", "x", function () { ask(T("takeOff") + " – " + e[E.name], [{ type: "info", label: T("mk_" + x[L.kind]) + " " + txt(x[L.a]) + " – " + x[L.why] }], null, "mdel", { id: x[L.id] }, function () { return txt(x[L.a]); }); }) : ""; if (del) del.setAttribute("aria-label", T("takeOff"));
          return [show(x[L.day]), ltr(x[L.ym]), T("mk_" + x[L.kind]), num(x[L.a]), frag(x[L.why], x[L.order] ? " #" + x[L.order] : ""), del];
        }))); }
        // the month's work, line by line, with what is in his hands now (⏳)
        var mw = data().work.filter(function (w) { return w[W.emp] === no && w[W.day].slice(0, 7) === ym; }), now = (data().meta.now || []).filter(function (x) { return x[N.emp] === no; });
        if (mw.length || now.length) {
          i.appendChild(el("h3", "", T("monthWork") + " " + ym + " (", num(sum(mw, A.cnt)), ")"));
          i.appendChild(table([[T("date")], [T("order")], [T("step")], [T("pieces"), 1], [T("season")], [""]], now.map(function (x) { return [ltr(A.clock(x[N.at])), A.orderLink(x[N.order]), K(x[N.kind]), num(x[N.qty]), x[N.season] ? T(x[N.season]) : "—", el("span", "tag a", "⏳ " + T("nowWork"))]; })
            .concat(mw.slice(0, 150).map(function (w) { return [show(w[W.day]), w[W.order] ? A.orderLink(w[W.order]) : "—", K(w[W.kind]), num(w[W.qty]), w[W.season] ? T(w[W.season]) : "—", el("span", "tag g", "✔")]; }))));
        }
        d.appendChild(i);
      }
      if (ui.emp === no) { fill(); d.open = true; }
      d.addEventListener("toggle", function () { if (d.open) { ui.emp = no; fill(); } else if (ui.emp === no) ui.emp = 0; });
      main.appendChild(d);
    });
  };

  // ---------------------------------------------------------------- the tailors: one card each, like their own app's "My work"
  function isTailor(e) { var m = data().meta.emps.filter(function (x) { return x[0] === e[E.no]; })[0]; return !!m && (m[4] || [m[3]]).indexOf("STITCH") >= 0; }
  SCREENS.tailors = function (main) {
    main.appendChild(A.title(T("tailors")));
    if (!A.need(["mon"])) { main.appendChild(A.waiting()); return; }
    var months = [today().slice(0, 7)].concat(data().pay.map(function (x) { return x[S.ym]; })).filter(function (m, i, a) { return m && a.indexOf(m) === i; }).sort().reverse();
    if (months.indexOf(ui.tlm) < 0) ui.tlm = months[0];
    if (months.length > 1) main.appendChild(A.chips(months.map(function (m) { return [m, ltr(m.slice(5) + "-" + m.slice(0, 4))]; }), ui.tlm, function (m) { ui.tlm = m; A.draw(); }));
    var ym = ui.tlm, thisMonth = ym === today().slice(0, 7), allNow = data().meta.now || [];
    var list = mine(data().mon.who, E.br).filter(function (e) { return e[E.st] === "active" && isTailor(e); });
    var info = list.map(function (e) {
      var no = e[E.no], p = data().pay.filter(function (x) { return x[S.emp] === no && x[S.ym] === ym; })[0], mw = data().work.filter(function (w) { return w[W.emp] === no && w[W.day].slice(0, 7) === ym; });
      return { e: e, p: p, pcs: p ? p[S.pcs] : sum(mw, A.cnt), now: thisMonth ? allNow.filter(function (x) { return x[N.emp] === no; }) : [] };
    }).sort(function (a, b) { return b.now.length - a.now.length || b.pcs - a.pcs; });
    if (!info.length) { main.appendChild(el("p", "empty", T("noTailors"))); return; }
    var inHand = sum(info, function (t) { return sum(t.now, function (x) { return x[N.qty]; }); });
    main.appendChild(grid([tile(T("tailors"), num(info.length)), tile(T("monthPcs") + " " + ym.slice(5) + "-" + ym.slice(0, 4), num(sum(info, function (t) { return t.pcs; }))), thisMonth ? tile(T("inHandNow"), num(inHand), frag(num(info.filter(function (t) { return !t.now.length; }).length), " " + T("freeNow"))) : null,
      tile(T("toGet"), num(sum(info, function (t) { return t.p ? t.p[S.left] : 0; })), null, "small")]));
    var box = el("div", "tlg");
    info.forEach(function (t) {
      var e = t.e, p = t.p, c = el("section", "tlc"), tg = e[E.tg], bp = e[E.bp];
      var head = el("div", "tlh", el("b", "", e[E.name]), data().meta.branches.length > 1 && A.branchOf(e[E.br]) ? el("small", "hint", A.branchName(e[E.br])) : null, thisMonth ? el("span", t.now.length ? "tag a" : "tag g", t.now.length ? "⏳ " + T("inHand") + " " + t.now.length : T("freeNow")) : null);
      var go = btn(T("details"), "", function () { ui.sv = "active"; ui.tym = ym; ui.emp = e[E.no]; A.go("team"); }); go.setAttribute("aria-label", T("details") + " – " + e[E.name]); head.appendChild(go);
      c.appendChild(head);
      c.appendChild(el("div", "tls", el("div", "", el("b", "", num(t.pcs)), el("span", "", T("pieceN"))), p ? el("div", "", el("b", "", num(p[S.work] + p[S.basic] + p[S.com] + p[S.bonus])), el("span", "", T("earned"))) : null, p ? el("div", "get", el("b", "", num(p[S.left])), el("span", "", T("toGet"))) : null));
      if (tg > 0 || e[E.bs] > 0) {
        var g = el("div", "tlgoal", el("p", "", e[E.bs] > 0 ? frag("💰 " + T("salary") + " ", num(e[E.bs])) : "", tg > 0 ? frag(e[E.bs] > 0 ? " · " : "", "🎯 " + T("targetOf") + " ", num(tg), " " + T("pieceN")) : "", tg > 0 && bp > 0 ? " · +" + txt(bp) + " " + T("eachExtra") : ""));
        if (tg > 0) { var pb = el("span", "pb"), pu = el("u"); pu.style.width = Math.min(100, t.pcs / tg * 100) + "%"; pb.appendChild(pu); g.appendChild(pb); g.appendChild(el("small", "hint", ltr(txt(t.pcs) + " / " + txt(tg)), " · ", t.pcs < tg ? T("toTarget") + " " + txt(tg - t.pcs) : T("overTarget") + " " + txt(t.pcs - tg))); }
        c.appendChild(g);
      }
      t.now.forEach(function (x) {
        var o = A.orderOf(x[N.order]), late = o && A.isLate(o), j = el("div", "tlj");
        j.appendChild(el("div", "tlh", A.orderLink(x[N.order]), o ? el("span", late ? "bad" : "hint", show(o[O.appt]), late ? " " + T("late") : "") : null));
        var tags = el("div", "");
        if (o) { if (o[O.sum]) tags.appendChild(el("span", "tag y", "☀ " + T("S") + " " + txt(o[O.sum]))); if (o[O.win]) tags.appendChild(el("span", "tag y", "❄ " + T("W") + " " + txt(o[O.win]))); tags.appendChild(el("span", "tag n", "✂ ", ltr(txt(o[O.cut]) + "/" + txt(o[O.pcs])))); }
        tags.appendChild(el("span", "tag g", "🧵 " + (x[N.kind] === "STITCH" ? T("mineNow") : K(x[N.kind])) + " ", x[N.season] ? (x[N.season] === "S" ? "☀ " : "❄ ") + T(x[N.season]) + " " : "", ltr(txt(x[N.qty]))));
        j.appendChild(tags);
        j.appendChild(el("small", "hint", o ? o[O.name] + " · " : "", o ? frag(num(o[O.pcs]), " " + T("pieceN") + " · ") : "", T("since2") + " " + A.span((Date.now() - Date.parse(x[N.at])) / 60000)));
        c.appendChild(j);
      });
      box.appendChild(c);
    });
    main.appendChild(box);
  };

  // ---------------------------------------------------------------- the work, line by line
  // the old admin page's work log: one line an order, who cut / stitched / did the rest, how many and when
  function byOrder(box, a) {
    var by = {}, nos = [];
    a.forEach(function (w) { var no = w[W.order]; if (!no) return; if (!by[no]) { by[no] = []; nos.push(no); } by[no].push(w); });
    nos.sort(function (x, y) { return y - x; });
    var cell = function (list, kind) {
      if (!list.length) return "—"; var f = el("div");
      list.slice().sort(function (x, y) { return x[W.day] < y[W.day] ? -1 : x[W.day] > y[W.day] ? 1 : 0; }).forEach(function (w) { f.appendChild(el("div", "", kind ? K(w[W.kind]) + ": " : "", el("b", "", A.empName(w[W.emp])), " × ", num(w[W.qty]), " ", el("small", "hint", ltr(w[W.day].slice(8) + "-" + w[W.day].slice(5, 7))))); });
      return f;
    };
    var t = table([[T("order")], [T("custName")], [T("pcs"), 1], [K("CUT")], [K("STITCH")], [T("otherWork")]], nos.slice(0, ui.n * 5).map(function (no) {
      var l = by[no], o = A.orderOf(no), of = function (k) { return l.filter(function (w) { return w[W.kind] === k; }); };
      return [A.orderLink(no), o ? o[O.name] : "", o ? num(o[O.pcs]) : "—", cell(of("CUT")), cell(of("STITCH")), cell(l.filter(function (w) { return w[W.kind] !== "CUT" && w[W.kind] !== "STITCH"; }), 1)];
    }));
    box.appendChild(el("h2", "", T("wlOrders") + " (" + nos.length + ")")); box.appendChild(A.tools(T("log") + " – " + T("wlOrders"), t)); box.appendChild(t); more(box, nos, ui.n * 5);
  }
  SCREENS.log = function (main) {
    main.appendChild(A.chips([["lines", T("wlLines")], ["ord", T("wlOrders")]], ui.lv || "lines", function (k) { ui.lv = k; ui.n = 40; A.draw(); }));
    var r = A.perOf("log"); main.appendChild(A.period("log"));
    var f = ui.lf = ui.lf || { e: "", k: "", o: "" }, bar = el("div", "bar"), q = el("input"), box = el("div");
    bar.appendChild(A.select([["", T("worker") + ": " + T("every")]].concat(data().work.map(function (w) { return w[W.emp]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).map(function (id) { return [String(id), A.empName(id)]; })), f.e, function (v) { f.e = v; fill(); }, T("worker")));
    bar.appendChild(A.select([["", T("step") + ": " + T("every")]].concat(KINDS.map(function (k) { return [k, K(k)]; })), f.k, function (v) { f.k = v; fill(); }, T("step")));
    q.type = "search"; q.placeholder = T("orderNo"); q.setAttribute("aria-label", T("orderNo")); q.value = f.o; q.style.flex = "0 1 140px"; q.oninput = function () { f.o = q.value; fill(); }; bar.appendChild(q); main.appendChild(bar); main.appendChild(box);
    function fill() {
      var no = +P.digits(f.o).replace(/\D/g, "") || 0, src = no ? data().work : between(data().work, W.day, r), a = src.filter(function (w) { return (!f.e || String(w[W.emp]) === f.e) && (!f.k || w[W.kind] === f.k) && (!no || w[W.order] === no) && (ui.branch === "" || String(A.empBranch(w[W.emp])) === ui.branch); });
      box.textContent = ""; if (!a.length) { box.appendChild(el("p", "empty", T("empty"))); return; }
      var took = {}; a.forEach(function (w) { if (w[W.min] > 0 && w[W.qty] > 0) { var k = w[W.emp] + "|" + w[W.kind], x = took[k] = took[k] || [0, 0]; x[0] += w[W.min]; x[1] += w[W.qty]; } });
      box.appendChild(A.pivot(a));
      if (Object.keys(took).length) { box.appendChild(el("h2", "", T("avgTime"))); box.appendChild(table([[T("worker")], [T("step")], [T("pieces"), 1], [T("onePiece"), 1]], Object.keys(took).map(function (k) { var x = took[k], i = k.split("|"); return [A.empName(+i[0]), K(i[1]), num(x[1]), A.span(x[0] / x[1])]; }))); }
      if (ui.lv === "ord") { byOrder(box, a); return; }
      // the totals of each step (cut, stitched …) and of all, then the lines – without the time (user's wish)
      var per = {}; a.forEach(function (w) { per[w[W.kind]] = (per[w[W.kind]] || 0) + w[W.qty]; });
      var steps = Object.keys(per).sort(function (x, y) { return (KINDS.indexOf(x) + 1 || 99) - (KINDS.indexOf(y) + 1 || 99); }), all = sum(a, A.cnt);
      var tots = grid(steps.map(function (k) { return tile(K(k), num(per[k]), T("pieceN"), "small"); }).concat(steps.length > 1 ? [tile(T("total"), num(all), T("pieceN"), "small good")] : [])); tots.classList.add("wlt");
      var t = table([[T("date")], [T("worker")], [T("step")], [T("order")], [T("pieces"), 1], [T("season")]], a.slice(0, ui.n * 5).map(function (w) { return [show(w[W.day]), A.empName(w[W.emp]), K(w[W.kind]), w[W.order] ? A.orderLink(w[W.order]) : "—", num(w[W.qty]), w[W.season] ? T(w[W.season]) : "—"]; }),
        [T("total"), "", "", "", num(all), ""]);
      var paper = el("div", "", tots, t);
      box.appendChild(el("h2", "", T("log") + " (" + a.length + ")")); box.appendChild(A.tools(T("log"), paper)); box.appendChild(paper); more(box, a, ui.n * 5);
    }
    fill();
  };

  // ---------------------------------------------------------------- production: every open order in its step
  SCREENS.board = function (main) {
    // stitched and not ready: waiting for the embroidery / hinge, the bottom cutting or the tailor's finishing
    var open = mine(data().orders, O.br).filter(isOpen).sort(A.byDue), cols = [["b_new", []], ["b_cut", []], ["b_cutting", []], ["b_sew", []], ["b_hinge", []], ["t_bottom", []], ["t_fin", []], ["ready", []]], b = el("div", "board");
    open.forEach(function (o) {
      var s = A.steps(o), n = A.isReady(o) ? 7 : o[O.sewn] >= o[O.pcs] ? (s.hinge < o[O.hinge] || s.emb < o[O.emw] ? 4 : s.bot < s.p ? 5 : 6) : o[O.cut] >= o[O.pcs] ? 3 : o[O.cut] > 0 || o[O.sewn] > 0 ? 2 : o[O.mea] > 0 || o[O.hasM] ? 1 : 0;
      cols[n][1].push(o);
    });
    cols.forEach(function (c) {
      if ((c[0] === "b_hinge" || c[0] === "t_fin" || c[0] === "t_bottom") && (!c[1].length || (c[0] === "t_fin" && !A.stepOn("FINISH")) || (c[0] === "t_bottom" && !A.stepOn("BOTTOM")))) return;
      var d = el("div", "", el("h3", "", el("span", "", T(c[0])), el("span", "", num(c[1].length), " · ", num(pcs(c[1])))));
      c[1].slice(0, 40).forEach(function (o) { var x = btn("", "", function () { A.openOrder(o[O.no]); }); x.appendChild(frag(el("b", "", ltr("#" + o[O.no]), " " + o[O.name]), el("small", "", ltr("×" + o[O.pcs]), o[O.sum] ? " " + T("S") + " " + txt(o[O.sum]) : "", o[O.win] ? " " + T("W") + " " + txt(o[O.win]) : "", o[O.hinge] ? " · " + T("hinge") + " " + o[O.hinge] : ""), el("small", A.isLate(o) ? "bad" : "", show(o[O.appt])))); d.appendChild(x); });
      if (c[1].length > 40) d.appendChild(el("p", "hint", "+ " + (c[1].length - 40))); b.appendChild(d);
    });
    main.appendChild(hint(T("boardHint"))); main.appendChild(b);
  };

  // ---------------------------------------------------------------- fabrics and stock
  function texForm(z) {
    ask(T(z ? "edit" : "newTex") + (z ? " – " + z[X.name] : ""), [{ k: "name", label: T("name2"), type: "text", value: z ? z[X.name] : "" }, { k: "code", label: T("barcode"), type: "text", value: z ? z[X.code] : "" }, { k: "p", label: T("price"), type: "num", value: z ? z[X.price] || "" : "" }, { k: "s", label: T("season"), type: "select", value: z ? (/صيف/.test(z[X.s]) ? "S" : /شتو/.test(z[X.s]) ? "W" : "") : "", options: [["", "—"], ["S", T("S")], ["W", T("W")]] }].concat(z ? [{ k: "on", label: T("inUse"), type: "check", value: z[X.on] !== 0 }] : []),
      function (v) { return v.name ? null : T("typeName"); }, "tex", { t: z ? z[X.no] : 0 }, function (v) { return v.name; });
  }
  function buyForm(z, s) {
    var g = data().goods, texs = g.tex.filter(function (x) { return x[X.on] !== 0; }).map(function (x) { return [String(x[X.no]), x[X.name] + (x[X.code] ? " – " + x[X.code] : "")]; });
    ask(T("buy") + (z ? " – " + z[X.name] : ""), (z ? [] : [{ k: "t", label: T("fabric"), type: "list", options: texs }]).concat([{ k: "s", label: T("seller"), type: "select", value: s ? String(s) : "", options: [["", "—"]].concat(g.sellers.map(function (x) { return [String(x[0]), x[1]]; })) }, { k: "y", label: T("yards"), type: "num" }, { k: "yt", label: T("yardsEach"), type: "num", value: (g.yards || {})[z ? z[X.roll] : ""] || "" }, { k: "q", label: T("orThobes"), type: "num" },
      { k: "r", label: T("yardPrice"), type: "num" }, { k: "v", label: T("orValue"), type: "num" }, { k: "a", label: T("paidNow"), type: "num" }, { k: "w", label: T("method"), type: "select", options: A.ways3() }, { k: "ref", label: T("billNo"), type: "text" }, { k: "d", label: T("date"), type: "date", value: today() }, { k: "n", label: T("note"), type: "text" }]),
      function (v) { return !z && !v.t ? T("pickTex") : v.y <= 0 && v.q <= 0 ? T("typeQty") : null; }, "buy", z ? { t: z[X.no], b: A.homeBranch() } : { b: A.homeBranch() }, function (v) { return (z ? "" : (tex(+v.t) || ["", "", ""])[X.name] + " ") + txt(v.q || v.y); });
  }
  SCREENS.fabrics = function (main) {
    main.appendChild(A.title(T("fabrics"), can() ? btn("+ " + T("newTex"), "go", function () { texForm(null); }) : null, can() ? btn(T("buy"), "", function () { when(["goods"], function () { buyForm(null); }); }) : null));
    if (!A.need(["goods", "fab"])) { main.appendChild(A.waiting()); return; }
    var g = data().goods, used = {}, from = add(today(), -30), when30 = {}, v = ui.fv || "on"; data().orders.forEach(function (o) { if (!o[O.off] && dayOf(o[O.date]) >= from) when30[o[O.no]] = 1; });
    data().fab.forEach(function (x) { if (when30[x[F.order]]) used[x[F.tex]] = (used[x[F.tex]] || 0) + x[F.q]; });
    var low = function (x) { return x[X.on] !== 0 && x[X.stock] != null && x[X.stock] <= g.low; }, counted = g.tex.filter(function (x) { return x[X.stock] != null; });
    main.appendChild(grid([tile(T("inStock"), num(sum(counted, function (x) { return Math.max(0, x[X.stock]); })), frag(num(counted.length), " " + T("fabrics2")), "gold"), tile(T("lowStock"), num(g.tex.filter(low).length), null, g.tex.some(low) ? "bad" : "", function () { ui.fv = "low"; A.draw(); })]));
    var bar = A.chips([["on", T("inUse")], ["stock", T("inStock")], ["low", T("lowStock")], ["used", T("mostUsed")], ["off", T("notUsed")]], v, function (k) { ui.fv = k; ui.n = 40; A.draw(); }), list = el("div"); bar.style.marginTop = "12px";
    main.appendChild(bar); main.appendChild(el("div", "bar", A.search("fq", T("findTex"), fill))); main.appendChild(list);
    function fill() {
      var s = A.plain(ui.fq), a = g.tex.filter(function (x) { return (!s || String(x[X.code]).indexOf(s) === 0 || A.plain(x[X.name]).indexOf(s) >= 0) && (v === "off" ? x[X.on] === 0 : v === "stock" ? x[X.stock] != null : v === "low" ? low(x) : v === "used" ? used[x[X.no]] : x[X.on] !== 0); });
      if (v === "used") a.sort(function (x, y) { return used[y[X.no]] - used[x[X.no]]; }); if (v === "low") a.sort(function (x, y) { return x[X.stock] - y[X.stock]; });
      list.textContent = ""; if (!a.length) { list.appendChild(el("p", "empty", T("empty"))); return; }
      var some = a.slice(0, ui.n * 2), t = table([[T("fabric"), "t"], [T("barcode")], [T("price"), 1], [T("stock"), 1], [T("used30"), 1], [T("season")]], some.map(function (x) { return [btn(x[X.name], "lk", function () { one(x); }), ltr(String(x[X.code] || "—")), num(x[X.price]), x[X.stock] == null ? "—" : el("span", low(x) ? "bad" : "", num(x[X.stock])), used[x[X.no]] ? num(used[x[X.no]]) : "—", season(x[X.s])]; }), null, function (i) { one(some[i]); });
      list.appendChild(A.tools(T("fabrics"), t)); list.appendChild(t); more(list, a, ui.n * 2);
    }
    function one(x) {
      var d = dialog("mid", x[X.name]), l = el("dl"), row = function (k, v) { l.appendChild(el("dt", "", T(k))); l.appendChild(el("dd", "", v)); }, b = el("div", "bar acts");
      row("no2", ltr(String(x[X.no]))); row("barcode", ltr(String(x[X.code] || "—"))); row("price", num(x[X.price])); row("season", season(x[X.s])); row("stock", x[X.stock] == null ? T("notCounted") : num(x[X.stock])); row("used30", num(used[x[X.no]] || 0)); d.appendChild(l);
      if (can()) { var go = function (f) { return function () { d.close(); f(); }; }; b.appendChild(btn(T("edit"), "", go(function () { texForm(x); }))); b.appendChild(btn(T("buy"), "", go(function () { buyForm(x); }))); b.appendChild(btn(T("count"), "", go(function () { ask(T("count") + " – " + x[X.name], [{ type: "info", label: T("countHint") }, { k: "q", label: T("thobesThere"), type: "num", value: x[X.stock] == null ? "" : x[X.stock] }], null, "adj", { t: x[X.no] }, function (v) { return txt(v.q); }); }))); }
      d.appendChild(b);
      var buys = g.buys.filter(function (y) { return y[B.tex] === x[X.no]; }), os = data().fab.filter(function (y) { return y[F.tex] === x[X.no]; });
      if (buys.length) { d.appendChild(el("h3", "", T("purchases"))); d.appendChild(buyTable(buys)); }
      if (os.length) {   // everyone who took this fabric: first those whose thobes are not cut yet
        var pane = el("div"), only = "nc", open = os.filter(function (y) { var o = A.orderOf(y[F.order]); return o && !o[O.off] && isOpen(o) && o[O.cut] < o[O.pcs]; });
        var draw = function () {
          pane.textContent = ""; var a = only === "nc" ? open : os;
          pane.appendChild(A.chips([["nc", T("notCut2") + " (" + open.length + ")"], ["all", T("all") + " (" + os.length + ")"]], only, function (k) { only = k; draw(); }));
          if (!a.length) { pane.appendChild(el("p", "empty", T("empty"))); return; }
          var t2 = table([[T("orderNo")], [T("custName")], [T("mobile")], [T("appt")], [T("pieces"), 1], [K("CUT"), 1]], a.slice(0, 200).map(function (y) { var o = A.orderOf(y[F.order]); return [o ? btn("#" + y[F.order], "lk", function () { d.close(); A.openOrder(y[F.order]); }) : ltr("#" + y[F.order]), o ? o[O.name] : "", o ? ltr(o[O.mob] || "—") : "", o ? show(o[O.appt]) : "", num(y[F.q]), o ? ltr(txt(o[O.cut]) + "/" + txt(o[O.pcs])) : ""]; }), [T("total"), "", "", "", num(sum(a, function (y) { return y[F.q]; })), ""]);
          pane.appendChild(A.tools(x[X.name], t2)); pane.appendChild(t2);
        };
        d.appendChild(el("h3", "", T("tookIt"))); d.appendChild(pane); draw();
      }
    }
    fill();
  };
  function buyTable(a) { var g = data().goods; return table([[T("date")], [T("fabric"), "t"], [T("seller")], [T("yards"), 1], [T("pcs"), 1], [T("value"), 1], [T("billNo")]], a.map(function (y) { var z = tex(y[B.tex]), s = g.sellers.filter(function (x) { return x[0] === y[B.sel]; })[0]; return [show(y[B.day]), z ? z[X.name] : "—", s ? s[1] : "—", num(y[B.yards]), num(y[B.q]), num(y[B.value]), y[B.ref]]; }), [T("total"), "", "", num(sum(a, function (y) { return y[B.yards]; })), num(sum(a, function (y) { return y[B.q]; })), num(sum(a, function (y) { return y[B.value]; })), ""]); }
  SCREENS.sellers = function (main) {
    var form = function (s) { ask(T(s ? "edit" : "newSeller"), [{ k: "name", label: T("name2"), type: "text", value: s ? s[1] : "" }, { k: "ph", label: T("mobile"), type: "text", value: s ? s[2] : "" }, { k: "n", label: T("notes"), type: "area", value: s ? s[6] : "" }], function (v) { return v.name ? null : T("typeName"); }, "sell", { s: s ? s[0] : 0 }, function (v) { return v.name; }); };
    main.appendChild(A.title(T("sellers"), can() ? btn("+ " + T("newSeller"), "go", function () { form(null); }) : null, can() ? btn(T("buy"), "", function () { when(["goods"], function () { buyForm(null); }); }) : null));
    if (!A.need(["goods"])) { main.appendChild(A.waiting()); return; }
    var g = data().goods; if (!g.sellers.length) main.appendChild(el("p", "empty", T("empty")));
    g.sellers.forEach(function (s) {
      var b = el("div", "bar"); if (A.mobOf(s[2])) b.appendChild(A.waLink(s[2], "", T("aWhats")));
      if (can()) { b.appendChild(btn(T("paySeller"), "", function () { ask(T("paySeller") + " – " + s[1], [{ type: "info", label: T("leftIs", txt(s[5])) }, { k: "a", label: T("amount"), type: "num" }, { k: "w", label: T("method"), type: "select", options: A.ways3() }, { k: "n", label: T("note"), type: "text" }], function (v) { return v.a > 0 ? null : T("typeAmount"); }, "spay", { s: s[0], b: A.homeBranch() }, function (v) { return txt(v.a); }); })); b.appendChild(btn(T("buy"), "", function () { buyForm(null, s[0]); })); b.appendChild(btn(T("edit"), "", function () { form(s); })); }
      main.appendChild(el("div", "panel", el("div", "head", el("b", "", s[1]), el("b", s[5] > 0.5 ? "bad" : "good", num(s[5]))), hint(frag(T("purchases") + " ", num(s[3]), " · " + T("paid") + " ", num(s[4]), s[2] ? frag(" · ", ltr(s[2])) : "", s[6] ? " · " + s[6] : "")), b));
    });
    var r = A.perOf("buys", "month"), a = between(g.buys, B.day, r); main.appendChild(el("h2", "", T("purchases"))); main.appendChild(A.period("buys", ["month", "last", "year"]));
    if (!a.length) main.appendChild(el("p", "empty", T("empty"))); else { var t = buyTable(a); main.appendChild(A.tools(T("purchases"), t)); main.appendChild(t); }
  };

  // ---------------------------------------------------------------- branches and factories
  function branchForm(b, kind) {
    var v = function (i) { return b ? b[i] : ""; }, fac = (b ? b[2] : kind) === "factory";
    ask(T(b ? "edit" : fac ? "newFac" : "newBranch") + (b ? " – " + b[1] : ""), [{ k: "name", label: T("name2"), type: "text", value: v(1) }, { k: "en", label: T("nameEn"), type: "text", value: v(5) }, { k: "code", label: T("code"), type: "text", value: v(3) }, { k: "city", label: T("city"), type: "text", value: v(6) }, { k: "addr", label: T("address"), type: "text", value: v(7) }, { k: "tel", label: T("mobile"), type: "text", value: v(8) }, { k: "hours", label: T("hours"), type: "text", value: v(9) },
      { k: "boss", label: T("boss"), type: "select", value: String(v(11) || ""), options: [["", "—"]].concat(A.emps()) }].concat(fac ? [{ k: "cap", label: T("capWeek"), type: "int", value: v(10) || "" }] : A.factories().length ? [{ k: "fac", label: T("itsFactory"), type: "select", value: String(v(12) || ""), options: [["", T("ownShop")]].concat(A.factories().map(function (x) { return [String(x[0]), x[1]]; })) }] : [], [{ k: "on", label: T("inUse"), type: "check", value: b ? b[4] !== 0 : 1 }]),
      function (x) { x.tel = P.digits(x.tel); return !x.name ? T("typeName") : x.code && !/^[A-Za-z][A-Za-z0-9]{0,4}$/.test(x.code) ? T("badCode") : null; }, "branch", { id: b ? b[0] : 0, kind: fac ? "factory" : "shop" }, function (x) { return x.name; });
  }
  SCREENS.branches = function (main) {
    main.appendChild(A.title(T("branches"), can() ? btn("+ " + T("newBranch"), "go", function () { branchForm(null, "shop"); }) : null, can() ? btn("+ " + T("newFac"), "", function () { branchForm(null, "factory"); }) : null));
    var r = [add(today(), -29), today()], os = data().orders.filter(function (o) { return !o[O.off]; }), cols = el("div", "cols"), cmp = [];
    data().meta.branches.forEach(function (b) {
      var fac = b[2] === "factory", his = os.filter(function (o) { return fac ? o[O.made] === b[0] : o[O.br] === b[0]; }), m = between(his, O.date, r), open = his.filter(isOpen), pay = A.sums(between(data().pays, P2.date, r).filter(function (x) { return x[P2.br] === b[0]; })), team = data().meta.emps.filter(function (e) { return e[2] === b[0]; }).length, l = el("dl"), row = function (k, v) { l.appendChild(el("dt", "", T(k))); l.appendChild(el("dd", "", v)); };
      if (fac) { var at = his.filter(function (o) { return o[O.fac] === "sent" && isOpen(o); }), send = open.filter(function (o) { return !o[O.fac]; }); row("atFac", frag(num(at.length), " " + T("ordersN") + " · ", num(pcs(at)), " " + T("pcs"))); row("toFac", frag(num(send.length), " · ", num(pcs(send)))); if (b[10]) row("capWeek", num(b[10])); }
      else { cmp.push([b[1], m, pay]); row("sales", num(sum(m, A.netOf))); row("recv", num(pay.recv)); row("ordersN", frag(num(m.length), " · ", num(pcs(m)), " " + T("pcs"))); row("unpaid", num(sum(his, owes))); if (b[12]) row("itsFactory", A.branchName(b[12])); }
      row("work", frag(num(open.length), " · ", num(pcs(open)))); row("late", num(his.filter(A.isLate).length)); row("workers", num(team)); if (b[11]) row("boss", A.empName(b[11])); if (b[6] || b[7]) row("address", [b[6], b[7]].filter(Boolean).join(" – ")); if (b[8]) row("mobile", ltr(b[8])); if (b[9]) row("hours", b[9]);
      cols.appendChild(el("div", "panel", el("div", "head", el("b", "", el("span", "tag y", b[3] || String(b[0])), " " + b[1]), el("span", "tag " + (b[4] === 0 ? "r" : fac ? "a" : ""), T(b[4] === 0 ? "notUsed" : fac ? "factory" : "shop"))), hint(T("d30b")), l, el("div", "bar acts", can() ? btn(T("edit"), "", function () { branchForm(b); }) : null, btn(T("orders"), "", function () { if (!fac) ui.branch = String(b[0]); A.go(fac ? "plan" : "orders", "every"); }))));
    });
    main.appendChild(cols);
    if (cmp.length > 1) { main.appendChild(el("h2", "", T("compare"))); main.appendChild(table([[T("branch")], [T("ordersN"), 1], [T("pcs"), 1], [T("sales"), 1], [T("recv"), 1], [T("spent"), 1], [T("net"), 1]], cmp.map(function (c) { return [c[0], num(c[1].length), num(pcs(c[1])), num(sum(c[1], A.netOf)), num(c[2].recv), num(c[2].spent), num(c[2].recv - c[2].spent)]; }))); }
  };

  // ---------------------------------------------------------------- settings
  SCREENS.setup = function (main) {
    var m = data().meta, rates = m.rates || {}, cap = m.cap || [], duty = m.duty || ["", "", "", ""], cols = el("div", "cols"), rk = Object.keys(rates), days = ["None", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], day = function (d) { return d === "None" ? T("noDayOff") : A.weekday(add("2026-12-12", days.indexOf(d) - 1)); };
    if (!rk.length) { main.appendChild(el("p", "empty", T("oldActive"))); return; }
    function panel(head, rows, click) { var l = el("dl"); rows.forEach(function (r) { l.appendChild(el("dt", "", r[0])); l.appendChild(el("dd", "", r[1])); }); cols.appendChild(el("div", "panel", el("div", "head", el("h3", "", head), can() ? btn(T("edit"), "", click) : null), l)); }
    panel(T("rates"), rk.map(function (k) { return [K(k), num(rates[k])]; }), function () { ask(T("rates"), rk.map(function (k) { return { k: k, label: K(k), type: "num", value: rates[k] || "" }; }), null, "rates", {}, function (v) { return rk.filter(function (k) { return v[k] !== rates[k]; }).map(function (k) { return K(k) + " " + txt(v[k]); }).join(", "); }); });
    panel(T("capacity"), [[T("cap_p"), num(cap[0])], [T("cap_g"), num(cap[1])], [T("dayOff"), day(cap[2]) + (cap[2] !== "None" && cap[3] === "Half day" ? " – " + T("cap_h") : "")], [T("cap_x"), num(cap[4])], [T("cap_s"), num(cap[5])]], function () {
      ask(T("capacity"), [{ type: "info", label: T("capHint") }, { k: "p", label: T("cap_p"), type: "int", value: cap[0] }, { k: "g", label: T("cap_g"), type: "int", value: cap[1] }, { k: "o", label: T("dayOff"), type: "select", value: cap[2], options: days.map(function (d) { return [d, day(d)]; }) }, { k: "h", label: T("cap_h"), type: "check", value: cap[3] === "Half day" }, { k: "x", label: T("cap_x"), type: "int", value: cap[4] }, { k: "s", label: T("cap_s"), type: "int", value: cap[5] }], null, "cap", {}, function (v) { return T("cap_p") + " " + v.p; });
    });
    panel(T("duty"), [[T("shift1"), duty[0] ? ltr(duty[0] + " – " + duty[1]) : "—"], [T("shift2"), duty[2] ? ltr(duty[2] + " – " + duty[3]) : "—"]], function () {
      ask(T("duty"), [{ type: "info", label: T("dutyHint") }].concat([["a", "shift1", "from"], ["b", "shift1", "to"], ["c", "shift2", "from"], ["d", "shift2", "to"]].map(function (x, i) { return { k: x[0], label: T(x[1]) + " – " + T(x[2]), type: "time", value: duty[i] }; })), function (v) { return !!v.a !== !!v.b || !!v.c !== !!v.d ? T("bothTimes") : null; }, "duty", {}, function (v) { return [v.a, v.b, v.c, v.d].filter(Boolean).join(" "); });
    });
    // the workshop's steps (Active → work steps): which are on and their order
    var sl = A.stepList(), SK = ["CUT", "STITCH", "EMBROIDERY", "HINGE", "BOTTOM", "FINISH"];
    if (m.steps) panel(T("workSteps"), sl.map(function (s, i) { return [s[1] ? String(sl.slice(0, i + 1).filter(function (x) { return x[1]; }).length) : "–", s[1] ? K(s[0]) : frag(K(s[0]), " ", el("span", "tag n", T("stepOff")))]; }), function () {
      ask(T("workSteps"), [{ type: "info", label: T("stepsHint") }].concat(sl.map(function (s, i) {
        return { k: "p" + i, label: T("stepNo") + " " + (i + 1), type: "select", value: (s[1] ? "" : "-") + s[0], options: SK.map(function (k) { return [k, K(k)]; }).concat(SK.filter(function (k) { return k !== "CUT" && k !== "STITCH"; }).map(function (k) { return ["-" + k, K(k) + " – " + T("stepOff")]; })) };
      })), function (v) {
        var ks = sl.map(function (s, i) { return v["p" + i]; }), bare = ks.map(function (k) { return k.replace("-", ""); });
        return ks[0] !== "CUT" || ks.indexOf("STITCH") < 0 || bare.some(function (k, i) { return bare.indexOf(k) !== i; }) ? T("stepsBad") : null;
      }, "steps", {}, function (v) { return sl.map(function (s, i) { return v["p" + i]; }).filter(function (k) { return k.charAt(0) !== "-"; }).map(K).join(" ← "); });
    });
    if (m.apps) panel(T("workerApp"), [[T("seePay"), T(m.apps[0] ? "yes1" : "no1")], [T("seeNames"), T(m.apps[1] ? "yes1" : "no1")]], function () {
      ask(T("workerApp"), [{ k: "pay", label: T("seePay"), type: "check", value: !!m.apps[0] }, { k: "names", label: T("seeNames"), type: "check", value: !!m.apps[1] }], null, "apps", {}, function () { return T("workerApp"); });
    });
    main.appendChild(cols); main.appendChild(hint(T("setupHint")));
  };

  /* the small numbers in the side list */
  A.count = function (k) {
    var d = data(), os = k === "plan" || k === "msgs" ? mine(d.orders, O.br) : null;
    return k === "plan" ? os.filter(A.isLate).length : k === "msgs" ? os.filter(function (o) { return A.isReady(o) && !o[O.sent] && A.mobOf(o[O.mob]); }).length : k === "alts" && d.alt ? mine(d.alt, AL.br).filter(function (a) { return a[AL.st] !== (d.meta.alts || [])[3]; }).length : 0;
  };
  A.start();
})();
