/* Active – the owner's page: the orders. The list (pieces still to cut / stitch, delivery days, every order's steps in one table), an order's own
   window (where it is, who has it, pay / deliver, WhatsApp, delivery day, fitting piece, who made it, its payments) and the small reminder of
   customers not told yet that their thobes are ready. What the screens share is in admin.js (window.ActiveAdmin). */
(function () {
  "use strict";
  var A = window.ActiveAdmin, P = A.P, T = A.T, K = A.K, O = A.O, P2 = A.P2, W = A.W, N = A.N, ui = A.ui, KINDS = A.KINDS;
  var el = P.el, frag = P.frag, ltr = P.ltr, btn = P.btn, num = P.num, txt = P.txt, sum = P.sum, today = P.today, add = P.add, dayOf = P.dayOf, show = P.show;
  var data = A.data, can = A.can, owes = A.owes, isOpen = A.isOpen, isReady = A.isReady;

  function two(v) { return Math.round((+v || 0) * 100) / 100; }
  // a request about this order the PC has not answered yet
  function waits(no, kinds) { return P.queue().filter(function (x) { return (x.st === "wait" || x.st === "sent") && kinds.indexOf(x.k) >= 0 && x.v && +x.v.o === no; })[0]; }

  // ---------------------------------------------------------------- where an order is: the steps the shop works with, in its order
  // (Active → work steps); a piece further on went through the steps before it; embroidery / hinge only when the order has them.
  // A step that is off counts as passed (it holds nothing back).
  var KEY = { CUT: "cut", STITCH: "sewn", EMBROIDERY: "emb", HINGE: "hinge", BOTTOM: "bot", FINISH: "fin" };
  var LABEL = { CUT: "t_cut", STITCH: "t_sew", EMBROIDERY: "embroidery", HINGE: "hinge", BOTTOM: "t_bottom", FINISH: "t_fin" };
  function steps(o) {
    var p = o[O.pcs], given = Math.min(o[O.given], p), ready = Math.min(p, Math.max(given, A.readyPcs(o)));
    var done = { CUT: Math.max(o[O.cut], o[O.sewn]), STITCH: o[O.sewn], EMBROIDERY: o[O.emd] || 0, HINGE: o[O.hd] || 0, BOTTOM: o[O.bot] || 0, FINISH: o[O.fin] || 0 };
    var qty = { EMBROIDERY: o[O.emw] || 0, HINGE: o[O.hinge] || 0 }, on = A.stepsOn(), later = ready, i, k;
    var s = { p: p, given: given, ready: ready, cut: p, sewn: p, bot: p, fin: p, emb: qty.EMBROIDERY, hinge: qty.HINGE, on: on };
    for (i = on.length - 1; i >= 0; i--) {
      k = on[i];
      if (k in qty) s[KEY[k]] = later >= p && p > 0 ? qty[k] : Math.min(done[k], qty[k]);
      else { later = Math.min(p, Math.max(done[k], later)); s[KEY[k]] = later; }
    }
    return s;
  }
  A.steps = steps;
  // the steps of an order to show: [word, kind, done, of]
  function stepRows(o, s) {
    var p = Math.max(1, s.p), list = [];
    s.on.forEach(function (k) {
      var of = k === "EMBROIDERY" ? o[O.emw] : k === "HINGE" ? o[O.hinge] : p;
      if (of) list.push([LABEL[k], k, s[KEY[k]], of]);
    });
    return list;
  }
  A.stepRows = stepRows;
  function track(o) {
    var s = steps(o), p = Math.max(1, s.p), list = stepRows(o, s), box = el("div", "trk"), at = -1, has = {};
    list.push(["t_ready", "", s.ready, p], ["delivered", "", s.given, p]);
    (data().meta.now || []).forEach(function (w) { if (w[N.order] === o[O.no]) (has[w[N.kind]] = has[w[N.kind]] || []).push(A.empName(w[N.emp]) + " ×" + txt(w[N.qty])); });
    list.forEach(function (x, i) { if (at < 0 && x[2] < x[3]) at = i; });
    list.forEach(function (x, i) {
      var c = el("div", "tk " + (x[2] >= x[3] ? "done" : i === at ? "now" : ""), el("i"), el("b", "", T(x[0])), el("small", "", x[2] >= x[3] ? "✓ " : "", ltr(txt(x[2]) + "/" + txt(x[3]))));
      (has[x[1]] || []).forEach(function (n) { c.appendChild(el("em", "", n)); });
      box.appendChild(c);
    });
    return box;
  }
  function tagOf(o) {
    if (o[O.off] || A.isLate(o) || isReady(o) || !isOpen(o)) return A.stateTag(o);
    return o[O.given] > 0 ? el("span", "tag a", T("st_part")) : o[O.cut] > 0 || o[O.sewn] > 0 ? el("span", "tag", T("st_on")) : el("span", "tag n", T("st_new"));
  }

  // ---------------------------------------------------------------- pay / deliver, right in the order's window
  function payBox(o) {
    var no = o[O.no], left = two(owes(o)), rest = isOpen(o) ? o[O.pcs] - o[O.given] : 0, box = el("div", "sbox pay");
    if (!can() || o[O.off]) return null;
    if (left <= 0.005 && rest <= 0) return el("p", "okline", "✔ " + T("allDone"));
    var w = waits(no, ["pay", "deliver"]);
    if (w) { box.appendChild(el("p", "", "⏳ " + w.label)); box.appendChild(el("p", "hint", T("pSent"))); return box; }
    // what is typed stays when the window is drawn again (a message came in, another order was saved)
    var f = ui.pf;
    if (!f || f.no !== no || f.left !== left || f.rest !== rest) f = ui.pf = { no: no, left: left, rest: rest, k: left > 0.5 || !rest ? "pay" : "deliver", a: left > 0.005 ? String(left) : "", m: "c", q: String(rest), d: "", n: "", f: 0 };
    var after, err, owe;
    function field(k, label, mode) {
      var i = el("input"); i.name = "p" + k; i.value = f[k]; i.autocomplete = "off"; i.inputMode = mode || "text"; if (mode) i.dir = "ltr";
      i.oninput = function () { f[k] = i.value; calc(); }; return el("label", "lab", label, i);
    }
    function calc() {
      var a = left > 0.005 ? P.value(f.a) : 0, d = f.k === "pay" ? P.value(f.d) : 0, q = f.k === "deliver" ? P.value(f.q) : 0, bad = "", still = two(left - (a || 0) - (d || 0));
      if (isNaN(a) || isNaN(d) || isNaN(q) || q % 1) bad = T("badNumber");
      else if (a + d > left + 0.01) bad = T("tooMuch", txt(left));
      else if (f.k === "pay" && a + d <= 0) bad = T("typeAmount");
      else if (f.k === "deliver" && q <= 0) bad = T("typeQty");
      else if (f.k === "deliver" && q > rest) bad = T("onlyLeft", rest);
      else if (f.k === "deliver" && still > 0.5 && !f.f) bad = T("owesNow", txt(still));
      after.textContent = ""; after.appendChild(frag(T("leftAfter") + ": ", el("b", still > 0.5 ? "bad" : "good", num(Math.max(0, still))), f.k === "deliver" ? frag(" · " + T("stillGive") + ": ", el("b", "", num(Math.max(0, rest - (q || 0))))) : ""));
      owe.hidden = !(f.k === "deliver" && still > 0.5);
      err.textContent = bad; return bad;
    }
    function drawIt() {
      box.textContent = "";
      if (left > 0.005 && rest > 0) {
        var seg = el("div", "seg");
        [["pay", "k_pay"], ["deliver", "k_give"]].forEach(function (x) { var b = btn(T(x[1]), "", function () { f.k = x[0]; drawIt(); }); b.setAttribute("aria-pressed", String(f.k === x[0])); seg.appendChild(b); });
        box.appendChild(seg);
      } else box.appendChild(el("h3", "", T(f.k === "pay" ? "k_pay" : "k_give")));
      var g = el("div", "two");
      if (f.k === "deliver") g.appendChild(field("q", T("givePcs"), "numeric"));
      if (left > 0.005) {
        g.appendChild(field("a", T("payNow"), "decimal"));
        var s = A.select([["c", T("cash")], ["p", T("card")], ["t", T("transfer")], ["x", T("otherPay")]], f.m, function (v) { f.m = v; }, T("method")); s.name = "pm"; g.appendChild(el("label", "lab", T("method"), s));
        if (f.k === "pay") g.appendChild(field("d", T("moreDisc"), "decimal"));
      }
      g.appendChild(field("n", T("refNote")));
      box.appendChild(g);
      var c = el("input"); c.type = "checkbox"; c.checked = !!f.f; c.name = "pf"; c.onchange = function () { f.f = c.checked ? 1 : 0; calc(); };
      after = el("p", "after"); owe = el("label", "k", c, el("span", "", T("owesOk"))); err = el("p", "bad small"); err.setAttribute("role", "status");
      [after, owe, err].forEach(function (x) { box.appendChild(x); });
      var bar = el("div", "bar", btn(T(f.k === "pay" ? "savePay" : "saveGive"), "go", function () {
        if (calc()) { err.className = "err"; return; }
        var a = left > 0.005 ? two(P.value(f.a)) : 0, d = two(P.value(f.d)), q = P.value(f.q), v = { o: no, c: 0, p: 0, t: 0, x: 0, n: f.n.trim() }; v[f.m] = a;
        if (f.k === "pay") { v.d = d; P.send("pay", v, T("aPay") + " #" + no + " – " + txt(a) + (d ? " + " + T("discount") + " " + txt(d) : "")); }
        else { v.q = q; v.f = f.f; P.send("deliver", v, T("aDeliver") + " #" + no + " – ×" + q + (a ? " + " + txt(a) : "")); }
        ui.pf = null; var b = payBox(o); if (b) box.replaceWith(b);
      }));
      if (left > 0.005) bar.appendChild(btn(T("manyWays"), "", function () { if (f.k === "pay") A.payForm(o); else A.giveForm(o); }));
      box.appendChild(bar); calc();
    }
    drawIt();
    return box;
  }

  // ---------------------------------------------------------------- the other boxes of the window
  function waBox(o) {
    var mob = A.mobOf(o[O.mob]), box = el("div", "sbox"), wa = data().meta.wa, bar = el("div", "bar"), left = owes(o);
    if (!mob) return null;
    bar.appendChild(A.waLink(mob, "", T("aWhats")));
    if (wa && !o[O.off]) {
      if (isOpen(o)) {
        var ready = A.waSend(o, "ready");
        if (!isReady(o)) { ready.classList.add("off"); ready.addEventListener("click", function (e) { if (!window.confirm(T("notReadyAsk"))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); }
        bar.appendChild(ready);
      }
      if (left > 0.5) bar.appendChild(A.waSend(o, "due"));
      if (wa.sample && isOpen(o) && o[O.prova] === 1) ["sample", "feedback"].forEach(function (k) { var b = A.waSend(o, k); if (!o[O.pdone]) b.classList.add("off"); bar.appendChild(b); });
      if (wa.delay && isOpen(o) && !isReady(o) && dayOf(o[O.appt]) >= today()) bar.appendChild(A.waSend(o, "delay"));
    }
    box.appendChild(el("h3", "", T("waMsgs"))); box.appendChild(bar);
    if (o[O.sent] || o[O.psent]) box.appendChild(el("p", "hint", o[O.sent] ? frag("✔ " + T("readySent") + " ", A.stamp(o[O.sent])) : null, o[O.psent] ? frag(" ✔ " + T("w_sample") + " ", show(o[O.psent])) : null));
    return box;
  }
  // a day picked with one touch: in 1, 2, 3 or 7 days
  function quick(input) {
    var b = el("div", "bar"); [1, 2, 3, 7].forEach(function (n) { b.appendChild(btn("+" + n + " " + T(n === 1 ? "day1" : n === 2 ? "day2" : "dayN"), "chip", function () { input.value = add(today(), n); })); });
    return b;
  }
  function dayBox(o) {
    var box = el("div", "sbox"), d = dayOf(o[O.appt]);
    function see() {
      box.textContent = "";
      var w = waits(o[O.no], ["due"]);
      box.appendChild(el("div", "head", el("div", "", T("appt") + ": ", el("b", "", d.length === 10 ? frag(show(d), " " + A.weekday(d)) : "—"), " ", A.isLate(o) ? el("span", "tag r", T("late")) : null), w ? el("span", "tag a", "⏳ " + w.v.d) : can() && isOpen(o) ? btn(T("change"), "chday", edit) : null));
    }
    function edit() {
      var i = el("input"); i.type = "date"; i.name = "newday"; i.value = d.length === 10 ? d : add(today(), 7); i.setAttribute("aria-label", T("appt"));
      box.textContent = ""; box.appendChild(el("p", "hint", T("newDay"))); box.appendChild(quick(i));
      box.appendChild(el("div", "bar", i, btn(T("ok"), "go", function () { if (i.value.length !== 10) return; P.send("due", { o: o[O.no], d: i.value }, T("aDue") + " #" + o[O.no] + " – " + i.value); see(); }), btn(T("cancel"), "", see)));
    }
    see(); return box;
  }
  function fitBox(o) {
    var on = o[O.prova] === 1, d = dayOf(o[O.pday]), box = el("div", "sbox"), late = on && d.length === 10 && d < today() && !o[O.pdone] && isOpen(o);
    if (o[O.off] || (!on && !isOpen(o))) return null;
    function see() {
      box.textContent = "";
      var w = waits(o[O.no], ["fit"]);
      box.appendChild(el("div", "head", el("div", "", T("fitPiece") + ": ", on ? frag(ltr("×" + (o[O.pq] || 1)), " ", el("b", "", show(d)), " ", el("span", "tag " + (o[O.pdone] ? "g" : "a"), T(o[O.pdone] ? "fitDone" : o[O.pcut] ? "fitCut" : "fitWait")), " ", late ? el("span", "tag r", T("late")) : "") : el("b", "", T("noFit"))),
        w ? el("span", "tag a", "⏳") : can() && isOpen(o) ? btn(on ? T("change") : "+ " + T("addIt"), "chfit", edit) : null));
    }
    function edit() {
      var q = el("input"), i = el("input"), say = el("p", "bad small"), most = Math.max(1, o[O.pcs]), fabs = [], z;
      q.value = o[O.pq] || 1; q.name = "fitq"; q.inputMode = "numeric"; q.dir = "ltr"; q.className = "q"; q.setAttribute("aria-label", T("pieces"));
      i.type = "date"; i.name = "fitday"; i.value = d.length === 10 ? d : add(today(), 3); i.setAttribute("aria-label", T("fitDay"));
      if (A.fabsOf) fabs = A.fabsOf(o); z = fabs.length > 1 ? A.select([["", "—"]].concat(fabs), String(o[O.ptex] || ""), function () { }, T("fabric")) : null;
      function step(n) { return function () { q.value = Math.min(most, Math.max(1, (P.value(q.value) || 1) + n)); }; }
      function send(v, what) { v.o = o[O.no]; P.send("fit", v, T("fitPiece") + " #" + o[O.no] + " – " + what); see(); }
      box.textContent = ""; box.appendChild(el("div", "bar", el("span", "", T("fitPiece") + " – " + T("pieces")), btn("−", "", step(-1)), q, btn("+", "", step(1)), ltr("/ " + most), z));
      box.appendChild(el("p", "hint", T("fitDay"))); box.appendChild(quick(i)); box.appendChild(say);
      box.appendChild(el("div", "bar", i, btn(T("ok"), "go", function () { var n = P.value(q.value); if (!(n >= 1) || n > most || n % 1 || i.value.length !== 10) { say.textContent = T("badNumber"); return; } send({ a: "", d: i.value, q: n, t: z ? z.value : o[O.ptex] || "" }, "×" + n + " " + i.value); }),
        on && !o[O.pcut] ? btn(T("fitCut"), "", function () { send({ a: "cut" }, T("fitCut")); }) : null, on && !o[O.pdone] ? btn(T("fitDone"), "", function () { send({ a: "done" }, T("fitDone")); }) : null,
        on && !o[O.pcut] && !o[O.pdone] ? btn(T("fitOff"), "", function () { send({ a: "off" }, T("fitOff")); }) : null, btn(T("cancel"), "", see)));
    }
    see(); return box;
  }
  function whoBox(o) {
    var did = {}, rows = [], box = el("div");
    data().work.forEach(function (w) { if (w[W.order] === o[O.no]) { var k = w[W.kind] + "|" + w[W.emp], x = did[k] = did[k] || { kind: w[W.kind], emp: w[W.emp], q: 0, m: 0, d: w[W.day] }; x.q += w[W.qty]; x.m += w[W.min]; if (w[W.day] > x.d) x.d = w[W.day]; } });
    Object.keys(did).map(function (k) { return did[k]; }).sort(function (a, b) { return KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || b.q - a.q; }).forEach(function (x) { rows.push([K(x.kind), A.empName(x.emp), num(x.q), show(x.d), x.m ? A.span(x.m) : "—"]); });
    (data().meta.now || []).forEach(function (w) { if (w[N.order] === o[O.no]) rows.push([K(w[N.kind]), A.empName(w[N.emp]), num(w[N.qty]), el("span", "tag a", T("nowWork")), A.span((Date.now() - Date.parse(w[N.at])) / 60000)]); });
    if (!rows.length) return null;
    box.appendChild(el("h3", "", T("byWho"))); box.appendChild(A.table([[T("step")], [T("worker")], [T("pieces"), 1], [T("lastDay")], [T("took")]], rows));
    return box;
  }
  function wayOf(x) { return A.WAYS.filter(function (w) { return x[w[1]]; }).map(function (w) { return T(w[0]); }).join(" + "); }
  function moneyBox(o) {
    // the newest first: going back, each one's money is owed again
    var a = data().pays.filter(function (x) { return x[P2.order] === o[O.no] && x[P2.type] === 1; }), box = el("div"), left = two(o[O.net] - o[O.paid]);
    if (!a.length) return null;
    var rows = a.map(function (x) {
      var back = x[P2.kind] === "RETURN", r = [num(x[P2.no]), show(x[P2.date]), num(x[P2.total]), wayOf(x) || "—", T(back ? "ret" : x[P2.q] ? "k_give" : x[P2.kind] === "DUE" ? "k_pay" : "downPay"), x[P2.q] ? num(x[P2.q]) : "", num(Math.max(0, left))];
      if (x[P2.disc] && !back) r[2] = frag(r[2], " + " + T("discount") + " ", num(x[P2.disc]));
      left = two(left + x[P2.total] + x[P2.disc]); return r;
    });
    box.appendChild(el("h3", "", T("itsPays"))); box.appendChild(A.table([[T("receipt")], [T("date")], [T("amount"), 1], [T("method")], [T("kind")], [T("pieces"), 1], [T("leftAfter"), 1]], rows));
    return box;
  }

  A.orderIn = function (o) {
    var left = owes(o), l = el("dl"), box = el("div", "in"), row = function (k, v) { l.appendChild(el("dt", "", T(k))); l.appendChild(el("dd", "", v)); };
    var mob = A.mobOf(o[O.mob]), of = function (v) { return frag(num(v), " / ", num(o[O.pcs])); }, quad = el("div", "quad");
    box.appendChild(track(o));
    [["total", frag(num(o[O.net]), o[O.gift] ? el("span", "tag y", T("gift")) : "")], ["paid", num(o[O.paid])], ["left", el("span", left > 0.5 ? "bad" : "", num(left))], ["given", of(o[O.given])], ["invoiceNo", o[O.inv] ? ltr(o[O.inv]) : "—"]].forEach(function (x) { quad.appendChild(el("div", "", el("span", "", T(x[0])), el("b", "", x[1]))); });
    box.appendChild(quad);
    [payBox(o), dayBox(o), fitBox(o), waBox(o), whoBox(o), A.lines ? A.lines(o) : null, moneyBox(o)].forEach(function (x) { if (x) box.appendChild(x); });
    row("status", data().meta.status[o[O.st]] || "—"); row("date", A.stamp(o[O.date]));
    if (mob) { var a = el("a", "", mob); a.href = "tel:" + mob; a.dir = "ltr"; row("mobile", a); }
    if (data().meta.branches.length > 1) row("branch", A.branchName(o[O.br]));
    if (o[O.made]) row("madeAt", frag(A.branchName(o[O.made]), " ", o[O.fac] ? el("span", "tag a", T(o[O.fac] === "sent" ? "facSent" : "facBack")) : null));
    if (o[O.disc]) row("discount", num(o[O.disc]));
    row("measured", of(o[O.mea])); if (o[O.zip]) row("zip", num(o[O.zip])); if (o[O.fin]) row("finished", of(o[O.fin]));
    if (o[O.sum] || o[O.win]) row("season", [["S", O.sum], ["W", O.win]].filter(function (x) { return o[x[1]]; }).map(function (x) { return T(x[0]) + " " + txt(o[x[1]]); }).join(" · "));
    if (o[O.items]) row("items", o[O.items]);
    if (o[O.note]) row("notes", o[O.note]);
    if (o[O.by]) row("madeBy", o[O.by]);
    box.appendChild(el("h3", "", T("items"))); box.appendChild(l); box.appendChild(A.orderActs(o));
    return box;
  };

  // ---------------------------------------------------------------- the table: every order's steps side by side
  function part(v, of) {   // 2/5 with a bar
    if (!of) return "–";
    var u = el("u"); u.style.width = Math.min(100, Math.round(v / of * 100)) + "%";
    return el("span", "pv " + (v >= of ? "g" : v > 0 ? "a" : ""), ltr(txt(v) + "/" + txt(of)), el("i", "", u));
  }
  A.orderTable = function (a, click) {
    var on = A.stepsOn(), many = data().meta.branches.length > 1, t = A.table([[T("orderNo")], [T("custName")], [T("mobile")], [T("date")], [T("appt")], [T("pcs"), 1]].concat(on.map(function (k) { return [T(LABEL[k])]; }), [[T("delivered")], [T("total"), 1], [T("left"), 1], [T("status")]], many ? [[T("branch")]] : [], [[""]]), a.map(function (o) {
      var s = steps(o), left = owes(o), act = el("span", "oa"), open = !o[O.off] && (left > 0.005 || isOpen(o));
      if (open && can()) act.appendChild(waits(o[O.no], ["pay", "deliver"]) ? el("span", "tag a", "⏳") : btn(T("payGive"), "act", function () { A.openOrder(o[O.no]); }));
      if (isReady(o) && data().meta.wa && A.mobOf(o[O.mob])) { var w = A.waSend(o, "ready"); w.setAttribute("aria-label", w.textContent); w.title = w.textContent; w.textContent = o[O.sent] ? "✔ 📲" : "📲"; act.appendChild(w); }
      if (!open && !o[O.off]) act.appendChild(el("span", "good", "✔"));
      return [A.orderLink(o[O.no]), frag(o[O.name] || "—", o[O.prova] === 1 ? frag(" ", el("span", "tag a", T("fitPiece"))) : ""), ltr(o[O.mob]), show(o[O.date]), A.isLate(o) ? el("b", "bad", show(o[O.appt])) : show(o[O.appt]), num(o[O.pcs]),
        ].concat(on.map(function (k) { return part(s[KEY[k]], k === "EMBROIDERY" ? o[O.emw] : k === "HINGE" ? o[O.hinge] : s.p); }), [part(s.given, s.p), num(o[O.net]), left > 0.5 ? el("b", "bad", num(left)) : "–", tagOf(o)], many ? [A.branchName(o[O.br])] : [], [act]);
    }), null, function (i) { (click || A.openOrder)(a[i][O.no]); });
    t.classList.add("og"); return t;
  };

  // ---------------------------------------------------------------- pieces still to do: five numbers, each opens its orders
  function todo(os) {
    var w = { cut: [], sew: [], ready: [], open: [], emb: [] }, n = { cut: 0, sew: 0, ready: 0, open: 0, emb: 0, wait: 0 };
    function put(k, o, q, say) { if (q > 0) { n[k] += q; w[k].push([o, say]); } }
    os.filter(isOpen).forEach(function (o) {
      var s = steps(o), of = " / " + txt(s.p);
      put("open", o, s.p - s.ready, txt(s.p - s.ready) + of); put("cut", o, s.p - s.cut, txt(s.p - s.cut) + of);
      put("sew", o, s.p - s.sewn, txt(s.p - s.sewn) + of); n.wait += s.cut - s.sewn;
      put("ready", o, s.ready - s.given, txt(s.ready - s.given) + of);
      if (s.cut < s.p) put("emb", o, o[O.emw] - s.emb, txt(o[O.emw] - s.emb) + " / " + txt(o[O.emw]));
    });
    return { w: w, n: n };
  }
  function listOf(title, rows) {
    var d = el("dialog", "mid"), x = btn("✕", "x", function () { d.close(); }); x.setAttribute("aria-label", T("close"));
    rows = rows.slice().sort(function (a, b) { return A.byDue(a[0], b[0]); });
    d.appendChild(el("div", "head", el("h2", "", title + " (" + rows.length + ")"), x));
    var t = rows.length ? A.table([[T("orderNo")], [T("custName")], [T("mobile")], [T("pieces"), 1], [T("appt")]], rows.map(function (r) { var o = r[0]; return [A.orderLink(o[O.no]), o[O.name], ltr(o[O.mob]), ltr(r[1]), A.isLate(o) ? el("b", "bad", show(o[O.appt])) : show(o[O.appt])]; }), null, function (i) { A.openOrder(rows[i][0][O.no]); }) : el("p", "empty", T("empty"));
    d.appendChild(t); if (rows.length) d.appendChild(A.tools(title, t));
    d.addEventListener("close", function () { d.remove(); }); document.body.appendChild(d); d.showModal();
  }
  function todoTiles(os) {
    var t = todo(os), n = t.n, all = Math.max(1, n.open + n.ready), say = function (k) { return t.w[k].length + " " + T("ordersN"); };
    var g = A.grid([["cut", "t_toCut", say("cut"), "bad"], ["sew", "t_toSew", T("cutWait") + " " + txt(n.wait), "gold"], ["ready", "t_give", say("ready"), "good"], ["open", "work", say("open"), ""], ["emb", "t_emb", say("emb"), ""]].map(function (x) {
      var b = A.tile(T(x[1]), num(n[x[0]]), x[2], x[3] + " small", function () { listOf(T(x[1]), t.w[x[0]]); }), u = el("u"); u.style.width = Math.max(n[x[0]] ? 3 : 0, Math.min(100, n[x[0]] / all * 100)) + "%"; b.setAttribute("data-w", x[0]); b.appendChild(el("i", "pb", u)); return b;
    }));
    g.classList.add("five"); return g;
  }

  // ---------------------------------------------------------------- the list
  var FILTER = { late: A.isLate, week: A.isWeek, work: isOpen, ready: isReady, unpaidChip: A.isDebt, noMeas: function (o) { return isOpen(o) && !o[O.hasM] && !o[O.mea]; }, fitChip: function (o) { return isOpen(o) && o[O.prova] === 1; }, noInv: function (o) { return !o[O.off] && !o[O.inv]; }, offChip: function (o) { return !!o[O.off]; } };
  function days(main) {   // delivery (or order) day from – to
    var r = ui.od = ui.od || { by: "appt", k: "every", a: "", b: "" }, t = today();
    var quicks = r.by === "appt" ? { every: ["", ""], today: [t, t], tomorrow: [add(t, 1), add(t, 1)], next7: [t, add(t, 6)] } : { every: ["", ""], today: [t, t], yesterday: [add(t, -1), add(t, -1)], d7: [add(t, -6), t], month: [t.slice(0, 8) + "01", t] };
    if (quicks[r.k]) { r.a = quicks[r.k][0]; r.b = quicks[r.k][1]; }
    var b = A.chips(Object.keys(quicks), r.k, function (k) { r.k = k; ui.n = 40; A.draw(); });
    b.insertBefore(A.select([["appt", T("byAppt")], ["date", T("byDate")]], r.by, function (v) { r.by = v; r.k = "every"; ui.n = 40; A.draw(); }, T("appt")), b.firstChild);
    ["a", "b"].forEach(function (k, i) {
      var d = el("input"); d.type = "date"; d.value = r[k]; d.setAttribute("aria-label", T(i ? "to" : "from"));
      d.onchange = function () { if (d.value && d.value.length !== 10) return; r[k] = d.value; r.k = r.a || r.b ? "own" : "every"; if (r.a && r.b && r.b < r.a) r[k === "a" ? "b" : "a"] = d.value; ui.n = 40; A.draw(); };
      b.appendChild(el("label", "", T(i ? "to" : "from"), d));
    });
    main.appendChild(b); return r;
  }
  A.SCREENS.orders = function (main) {
    var os = A.mine(data().orders, O.br), list = el("div"), sums = el("div"), view = P.kept("ov") || "table", r = days(main);
    var no = el("input"); no.type = "text"; no.inputMode = "numeric"; no.value = ui.qno || ""; no.placeholder = T("onlyNo"); no.setAttribute("aria-label", T("onlyNo")); no.id = "qno"; no.autocomplete = "off"; no.dir = "auto";
    var q = A.search("q", T("search"), function () { if (ui.q) { ui.qno = no.value = ""; } fill(); });
    no.oninput = function () { ui.qno = no.value; if (no.value) ui.q = q.value = ""; ui.n = 40; fill(); };
    main.appendChild(sums); main.appendChild(todoTiles(os));
    var bar = el("div", "bar", no, q); if (can()) bar.appendChild(btn("+ " + T("newOrder"), "go", function () { A.go("new"); })); bar.style.marginTop = "12px"; main.appendChild(bar);
    main.appendChild(A.chips(["every", "late", "week", "work", "ready", "unpaidChip", "noInv", "noMeas", "fitChip", "offChip"], ui.chip, function (k) { ui.chip = k; ui.n = 40; A.draw(); }));
    main.appendChild(list);
    function fill() {
      var f = A.finder(ui.q), a = os, n = P.digits(ui.qno || "").replace(/\D/g, "").replace(/^0+/, "");
      if (n) { a = os.filter(function (o) { return String(o[O.no]) === n; }); if (!a.length) a = os.filter(function (o) { return String(o[O.no]).indexOf(n) === 0; }); }
      else if (f) a = a.filter(function (o) { return f(o[O.no], o[O.name], o[O.mob]); });
      if (FILTER[ui.chip]) a = a.filter(FILTER[ui.chip]);
      if (r.a || r.b) a = a.filter(function (o) { var d = dayOf(o[O[r.by]]); return d.length === 10 && (!r.a || d >= r.a) && (!r.b || d <= r.b); });
      if (ui.chip === "late" || ui.chip === "week" || (r.by === "appt" && (r.a || r.b))) a = a.slice().sort(A.byDue);
      list.textContent = ""; sums.textContent = "";
      var live = a.filter(function (o) { return !o[O.off]; });
      if (r.a || r.b) {
        var all = sum(live, function (o) { return o[O.pcs]; }), gave = sum(live, function (o) { return Math.min(o[O.given], o[O.pcs]); }), rd = sum(live, function (o) { return isReady(o) ? o[O.pcs] - o[O.given] : 0; }), g;
        g = A.grid([A.tile(T("orders"), num(live.length), null, "small"), A.tile(T("pcs"), num(all), null, "small"), A.tile(T("t_ready"), num(rd), null, "good small"), A.tile(T("notReady"), num(all - gave - rd), null, (all - gave - rd ? "bad" : "") + " small"), A.tile(T("delivered"), num(gave), null, "small")]);
        g.classList.add("five"); g.id = "dsum"; g.style.marginBottom = "10px"; sums.appendChild(g);
      }
      if (!a.length) { list.appendChild(el("p", "empty", T("empty"))); return; }
      var some = a.slice(0, view === "table" ? ui.n * 2 : ui.n), box, head = el("div", "bar", el("span", "hint grow", T("found", a.length), " · ", A.pcsOf(live), " · " + T("total") + " ", num(sum(live, A.netOf)), " · " + T("left") + " ", num(sum(live, owes))));
      [["table", "asTable"], ["cards", "asCards"]].forEach(function (x) { var b = btn(T(x[1]), "chip v_" + x[0], function () { P.keep("ov", x[0]); A.draw(); }); b.setAttribute("aria-pressed", String(view === x[0])); head.appendChild(b); });
      list.appendChild(head);
      if (view === "table") { box = A.orderTable(some); list.appendChild(box); list.appendChild(A.tools(T("orders"), box)); }
      else some.forEach(function (o) { list.appendChild(A.orderCard(o)); });
      if (a.length > some.length) list.appendChild(btn(T("more"), "", function () { ui.n += 60; fill(); }));
    }
    fill();
  };

  // ---------------------------------------------------------------- "ready, not told yet": a small list in the corner (✕ = later, ✕ of a line = never again)
  var later = {};
  function never() { try { return JSON.parse(P.kept("rano") || "{}") || {}; } catch (e) { return {}; } }
  A.remind = function () {
    var box = P.$("rask"), no = never(), l = []; if (!box) return;
    box.textContent = "";
    if (data() && data().meta.wa && ["home", "today", "orders"].indexOf(ui.tab) >= 0) A.mine(data().orders, O.br).forEach(function (o) {
      if (!isOpen(o) || !A.mobOf(o[O.mob])) return;
      if (o[O.prova] === 1 && o[O.pdone] && !o[O.psent] && o[O.sewn] < o[O.pcs]) l.push([o, "sample"]);
      if (isReady(o) && !o[O.sent]) l.push([o, "ready"]);
    });
    l = l.filter(function (x) { var k = x[1] + x[0][O.no]; return !later[k] && !no[k] && !waits(x[0][O.no], ["wa"]); });
    box.hidden = !l.length; if (!l.length) return;
    var open = ui.rask === undefined ? A.wide() && ui.tab !== "orders" : ui.rask, x = btn("✕", "x", function () { l.forEach(function (y) { later[y[1] + y[0][O.no]] = 1; }); A.remind(); }), h = btn("📲 " + T("notTold") + " (" + l.length + ")", "rh", function () { ui.rask = !open; A.remind(); });
    x.setAttribute("aria-label", T("later3")); x.title = T("later3"); h.setAttribute("aria-expanded", String(open)); box.appendChild(el("div", "head", h, x));
    if (!open) return;
    var in2 = el("div", "rl"); box.appendChild(in2);
    l.slice(0, 40).forEach(function (y) {
      var o = y[0], k = y[1] + o[O.no], w = A.waSend(o, y[1]), z = btn("✕", "x", function () { var n = never(); n[k] = 1; P.keep("rano", JSON.stringify(n)); A.remind(); });
      w.setAttribute("aria-label", w.textContent); w.textContent = "📲"; z.setAttribute("aria-label", T("never")); z.title = T("never");
      w.addEventListener("click", function () { later[k] = 1; setTimeout(A.remind, 400); });
      in2.appendChild(el("div", "ri", el("div", "", A.orderLink(o[O.no]), " " + (y[1] === "ready" ? T("t_ready") + " ×" + (o[O.pcs] - o[O.given]) : T("fitDone")), el("div", "hint", o[O.name])), w, z));
    });
  };
})();
