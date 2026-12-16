/* Active – the owner's page: the order form, laid out as Active's own Order window (أمر تشغيل): the money at the left, the customer, services,
   fabrics and receipts in the middle, the order's number, day and buttons at the right. ui.form.mode: "new" = being typed, "view" = a saved order,
   "edit" = a saved order being changed. Saving is a request to the owner's PC; the form waits for its answer: the order with its number, or why not. */
(function () {
  "use strict";
  var A = window.ActiveAdmin, P = A.P, T = A.T, O = A.O, P2 = A.P2, ui = A.ui, data = A.data;
  var el = P.el, frag = P.frag, ltr = P.ltr, btn = P.btn, num = P.num, txt = P.txt, sum = P.sum, today = P.today, add = P.add, dayOf = P.dayOf, show = P.show;
  var C = { no: 0, name: 1, mob: 2, mob2: 3, last: 6, n: 7, block: 10 }, F = { order: 0, tex: 1, q: 2, price: 3, s: 4, emb: 5, model: 6 }, X = { no: 0, code: 1, name: 2, price: 3, s: 4, stock: 5, on: 7 };
  var OWN = "قماش العميل: ", NOTE = /عدد\s*[\d.]+.*\/\s*عدد\s*[\d.]+\s*\S{0,6}\s*$/, waits = {};   // waits: request → the form it came from

  function r2(v) { return Math.round(v * 100) / 100; }
  function val(v) { return P.value(v) || 0; }
  function sn(s) { return s === "S" || /صيف/.test(s) ? "S" : s === "W" || /شتو/.test(s) ? "W" : ""; }
  function tex(id) { return data().goods.tex.filter(function (x) { return x[X.no] === id; })[0]; }
  function cust(id) { return data().cust.filter(function (x) { return x[C.no] === id; })[0]; }
  function feeCode(c) { return ["1", "5", "10"].indexOf(String(c)) >= 0; }
  function line() { return { t: 0, code: "", find: "", own: "", mine: 0, q: "1", p: "", s: "", e: "", at: 0 }; }
  function blank(x) { return !x.t && !x.mine && !x.find.trim() && !x.code.trim() && !x.at; }
  function empty() {
    return { mode: "new", no: 0, cu: 0, cno: "", name: "", mob: "", same: 0, bl: 0, copy: 0, r1: "", r2: "", r3: "", n: "", l: [line()], d: "", due: "", c: "", p: "", t: "", x: "", hz: "", zp: "", fac: "", gift: 0, fit: 0, fd: "", fq: "1", ft: "", ti: 0, over: 0, b: "", id: "", why: "", code: "" };
  }
  function plainLines(s) { return String(s || "").split(/\r?\n/).map(function (x) { return x.replace(/\s+$/, ""); }).filter(Boolean); }

  // a saved order as the form shows it
  function saved(o, mode) {
    var f = empty(), c = cust(o[O.cust]), z = function (v) { return v ? String(v) : ""; };
    f.mode = mode; f.no = o[O.no]; f.cu = c ? o[O.cust] : 0; f.name = o[O.name]; f.mob = o[O.mob]; f.b = String(o[O.br]);
    f.r1 = o[O.r1] || ""; f.r2 = o[O.r2] || ""; f.r3 = o[O.r3] || ""; f.d = z(o[O.disc]); f.due = dayOf(o[O.appt]); f.hz = z(o[O.hinge]); f.zp = z(o[O.zip]); f.fac = z(o[O.made]); f.gift = o[O.gift] ? 1 : 0;
    f.fit = o[O.prova] ? 1 : 0; f.fd = o[O.pday]; f.fq = String(o[O.pq] || 1); f.ft = z(o[O.ptex]);
    f.n = plainLines(o[O.note]).filter(function (x) { return !NOTE.test(x); }).join("\n"); f.fab = plainLines(o[O.note]).filter(function (x) { return NOTE.test(x); }).join("\n");
    f.l = data().fab.filter(function (x) { return x[F.order] === o[O.no]; }).map(function (x, i) {
      var y = line(), t = tex(x[F.tex]); y.at = i + 1; y.t = t ? x[F.tex] : 0; y.code = t ? String(t[X.code] || "") : ""; y.q = String(x[F.q]); y.p = String(r2(x[F.price])); y.s = sn(x[F.s]); y.e = z(x[F.emb]);
      if (!t) { y.mine = 1; y.own = x[F.emb] ? "" : String(x[F.model]).replace(OWN, ""); }
      return y;
    });
    f.was = JSON.parse(JSON.stringify(f)); f.seen = [o[O.net], o[O.pcs]];
    return f;
  }
  function key(x) { return [x.t, val(x.q), val(x.p), x.s, +x.e || 0, x.t ? "" : x.own.trim()]; }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function real(f) { return f.l.filter(function (x) { return !blank(x); }); }
  function changedLines(f) { return !f.was || !same(real(f).map(key), f.was.l.map(key)); }

  // ---------------------------------------------------------------- opening it
  A.newOrder = function (cu) { var f = empty(); if (cu) { f.cu = cu; f.copy = 1; } ui.form = f; A.go("new"); A.redraw(); };
  A.showOrder = function (no, mode) { document.querySelectorAll("dialog").forEach(function (d) { if (d.open) d.close(); }); ui.form = { mode: mode || "view", no: no, load: 1 }; ui.asked = 0; A.go("new"); A.redraw(); };
  // what the owner's PC said to a form that was sent
  A.queued = function () {
    P.queue().forEach(function (x) {
      var f = waits[x.id]; if (!f || (x.st !== "done" && x.st !== "no")) return;
      var here = ui.form === f; f.id = "";
      if (x.st === "done") { delete waits[x.id]; if (here) { ui.form = { mode: "view", no: x.n || f.no, load: 1, ok: 1 }; ui.asked = 0; if (ui.tab === "new") A.redraw(); } }
      else { f.why = x.c === "rules" ? T("rules") : (A.en() ? x.en : x.ar) || T("pNo"); f.code = x.c; if (here) { delete waits[x.id]; if (ui.tab === "new") A.redraw(); } }
    });
  };
  // refused while another order was being typed: back to it from the line at the top
  A.again = function (x) { var f = waits[x.id]; if (!f || x.st !== "no") return null; return btn(T("edit"), "", function () { delete waits[x.id]; P.drop(x.id); ui.form = f; A.go("new"); A.redraw(); }); };

  A.SCREENS["new"] = function (main) {
    var f = ui.form = ui.form || empty();
    if (!A.can() && f.mode !== "view") { main.appendChild(el("p", "empty", T("lookOnly"))); return false; }
    if (!A.need(["cust", "goods", "fab"])) { main.appendChild(A.waiting()); return false; }
    var o = f.no ? A.orderOf(f.no) : null;
    if (f.mode !== "new") {
      if (!o) {   // just saved: its row is still on the way from the PC
        main.appendChild(el("p", "empty", f.ok && (ui.asked = (ui.asked || 0) + 1) < 25 ? T("rowComing", f.no) : T("pickOrder") + " #" + f.no)); main.appendChild(btn(T("nNew"), "go", function () { A.newOrder(); }));
        if (f.ok && ui.asked < 25) setTimeout(function () { if (ui.form === f && ui.tab === "new") A.load(); }, 4000);
        return false;
      }
      if (f.load || f.mode === "view") { var ok = f.ok; f = ui.form = saved(o, A.can() && !o[O.off] ? f.mode : "view"); f.ok = ok; }
    }
    var meta = data().meta, view = f.mode === "view", fresh = f.mode === "new", busy = !!f.id, lock = view || busy, box = el("div", "of" + (lock ? " ro" : "")), re = A.redraw, can = A.can();
    var m = {}, L = el("div", "ofl"), M = el("div", "ofm"), R = el("div", "ofr"), B = el("div", "ofb"), err = el("p", "err"), table = el("div", "oft"), srv = el("div"), strip = el("span"), fabNote = el("div", "ofn");
    var rows = fresh ? [] : data().pays.filter(function (x) { return x[P2.order] === f.no; });

    // ---- small pieces
    function inp(g, k, type, after, cls) {
      var i = el(type === "area" ? "textarea" : "input", cls || ""); if (type !== "area") i.type = type === "date" ? "date" : "text"; i.name = k; i.autocomplete = "off";
      if (type === "num" || type === "int") { i.inputMode = type === "int" ? "numeric" : "decimal"; i.dir = "ltr"; } else if (type !== "date") i.dir = "auto";
      i.value = g[k] || ""; i.disabled = lock; i.oninput = function () { g[k] = i.value; if (after) after(); }; return i;
    }
    function chk(g, k, label, after, off) { var i = el("input"), l = el("label", "ofk", i, el("span", "", label)); i.type = "checkbox"; i.name = k; i.checked = !!g[k]; i.disabled = lock || !!off; i.onchange = function () { g[k] = i.checked ? 1 : 0; if (after) after(); }; return l; }
    function pick(g, k, list, label, after) { var s = A.select(list, g[k], function (v) { g[k] = v; if (after) after(); }, label); s.name = k; s.disabled = lock; return s; }
    function row(label, node, cls) { node.setAttribute("aria-label", label); return el("div", "ofrow " + (cls || ""), node, el("span", "", label)); }
    function say(v, cls) { return el("b", cls || "", v); }
    function act(label, run, off, cls) { var b = btn(label, cls || "", run); b.disabled = !!off; return b; }
    function below(input, fill) {   // the list under a box: opens while typing, closes when left
      var p = el("div", "pick"), w = el("div", "ofp", input, p); p.hidden = true; p.onmousedown = function (e) { e.preventDefault(); };
      function open() { if (lock) return; p.textContent = ""; fill(p); p.hidden = !p.children.length; }
      input.addEventListener("input", open); input.addEventListener("focus", open); input.addEventListener("blur", function () { setTimeout(function () { p.hidden = true; }, 200); });
      return w;
    }

    // ---- the sums, as Biz.Calc
    function thobes() { return sum(f.l, function (x) { return isFee(x) || blank(x) ? 0 : val(x.q); }); }
    function isFee(x) { var z = x.t ? tex(x.t) : null; return !!z && feeCode(z[X.code]); }
    function calc() {
      if (!fresh && (view || (!changedLines(f) && same(val(f.d), val(f.was.d))))) return { srv: o[O.srvT], fab: o[O.subT], total: o[O.tot], tax: o[O.vat], disc: o[O.disc], net: o[O.net], paid: o[O.paid] };
      var b = A.branchOf(f.b || A.homeBranch()), vat = fresh ? (b ? (+b[13] || 0) / 100 : 0) : o[O.rate], how = fresh ? meta.tax : o[O.how], s0 = fresh ? 0 : o[O.srvT], s = r2(sum(real(f), function (x) { return val(x.q) * val(x.p); })), d = val(f.d), all = s0 + s;
      var net = how === 1 ? r2(all + all * vat - d) : r2(all - d), total = how === 1 ? all : r2((all - d) / (1 + vat));
      return { srv: s0, fab: s, total: total, tax: how === 1 ? r2(all * vat) : r2(all - d - total), disc: d, net: net, paid: fresh ? r2(val(f.c) + val(f.p) + val(f.t) + val(f.x)) : o[O.paid] };
    }
    function suggest() { var n = Math.max(1, Math.round(thobes())), d = meta.days || []; return d.length ? d[Math.min(n, d.length) - 1] : add(today(), 15); }
    function noteLine() {   // as FabricLine.Compose
      var name = { "1": "مستعجل", "5": "تطريز", "10": "تعديلات خارجية" }, a = real(f).filter(function (x) { return val(x.q) > 0; }), part = function (x) {
        var z = x.t ? tex(x.t) : null, fee = isFee(x), em = x.e ? data().goods.emb.filter(function (y) { return String(y[0]) === String(x.e); })[0] : null, s = fee ? "" : sn(x.s) || (z ? sn(z[X.s]) || sn(z[X.name]) : "");
        return (fee ? name[z[X.code]] + (em ? " " + (em[1] || em[0]) : "") : !z ? "قماش خارجي" : z[X.code] || z[X.name]) + " عدد " + val(x.q) + (s ? (s === "S" ? " صيفي" : " شتوي") : "");
      };
      return a.length ? a.filter(function (x) { return !isFee(x); }).concat(a.filter(isFee)).map(part).join(" + ") + " / عدد " + thobes() : "";
    }
    function totals() {
      var c = calc(), n = view ? o[O.pcs] : thobes(), left = fresh || !o[O.off] ? Math.max(0, r2(c.net - c.paid)) : 0; if (view && o[O.gift]) left = 0;
      m.srv.textContent = txt(c.srv); m.fab.textContent = txt(c.fab); m.total.textContent = txt(c.total); m.tax.textContent = txt(c.tax); m.net.textContent = txt(c.net); m.paid.textContent = txt(c.paid); m.left.textContent = txt(left); m.left.className = left > 0.5 ? "bad" : "";
      m.pcs.textContent = txt(n); strip.textContent = ""; strip.appendChild(frag(T("total") + ": ", num(c.net), "   " + T("paid") + ": ", num(c.paid), "   " + T("nRemain") + ": ", num(left)));
      m.sumup.textContent = ""; m.sumup.appendChild(frag(num(n), " " + T("pcs") + " · " + T("nNet") + " ", el("b", "", num(c.net)), " · " + T("nRemain") + " ", num(left)));
      if (m.due && !f.due) m.due.value = suggest();
      if (m.over) m.over.hidden = !(f.mode === "edit" && c.net < c.paid - 0.01);
      var t = view || !changedLines(f) && f.was ? f.fab : noteLine(); fabNote.textContent = t || ""; fabNote.hidden = !t; services(n);
    }
    function services(n) {
      srv.textContent = ""; var name = function (id, w) { var s = data().goods.srv.filter(function (x) { return x[0] === id; })[0]; return A.en() ? w : s ? s[1] : w; }, a;
      if (fresh || (!view && changedLines(f))) { var w = sum(f.l, function (x) { return !isFee(x) && !blank(x) && x.s === "W" ? val(x.q) : 0; }); a = [[name(1, "Summer tailoring"), n - w], [name(2, "Winter tailoring"), w]].filter(function (x) { return x[1] > 0; }); }
      else a = String(o[O.items] || "").split("، ").filter(Boolean).map(function (x) { var k = /^(.*) ×([\d.]+)$/.exec(x); return k ? [A.en() && /^خياطة صيفي/.test(k[1]) ? "Summer tailoring" : A.en() && /^خياطة شتوي/.test(k[1]) ? "Winter tailoring" : k[1], +k[2]] : [x, ""]; });
      var one = !fresh && a.length === 1 ? o[O.srvT] : 0, t = el("table"), h = el("tr"), b = el("tbody");
      ["#", T("nService"), T("nQty"), T("price"), T("total"), T("nDesign")].forEach(function (x) { var c = el("th", "", x); c.scope = "col"; h.appendChild(c); }); t.appendChild(el("thead", "", h));
      a.forEach(function (x, i) { var d = view ? btn(T("nDesign"), "lk", function () { A.sheet(o); }) : "—"; b.appendChild(el("tr", "", el("td", "", i + 1), el("td", "nm", el("b", "", x[0])), el("td", "", el("b", "", x[1] === "" ? "" : num(x[1]))), el("td", "", one && x[1] ? num(one / x[1]) : "0"), el("td", "", num(one)), el("td", "", d))); });
      if (!a.length) b.appendChild(el("tr", "", el("td", "", "*"), el("td", "nm", ""), el("td", "", ""), el("td", "", ""), el("td", "", ""), el("td", "", "")));
      t.appendChild(b); srv.appendChild(t);
    }

    // ---- left: fitting piece, zip, hinge, gift, the day and the money
    var fit = el("div", "offit");
    function drawFit() {
      fit.textContent = ""; fit.hidden = !f.fit; if (!f.fit) return; if (!f.fd) f.fd = add(today(), 3);
      var fabs = real(f).filter(function (x) { return x.t && !isFee(x); }).map(function (x) { return [String(x.t), tex(x.t)[X.name]]; }).filter(function (x, i, a) { return a.map(function (y) { return y[0]; }).indexOf(x[0]) === i; });
      fit.appendChild(row(T("fitDay"), inp(f, "fd", "date"))); fit.appendChild(row(T("pieces"), inp(f, "fq", "int"))); if (fabs.length > 1) fit.appendChild(row(T("fabric"), pick(f, "ft", [["", "—"]].concat(fabs), T("fabric"))));
    }
    var hz = inp(f, "hz", "int"), zp = inp(f, "zp", "int"), b0 = A.branchOf(f.b || A.homeBranch()), cutFit = !fresh && (o[O.pcut] || o[O.pdone]); hz.setAttribute("aria-label", T("hinge")); zp.setAttribute("aria-label", T("zip")); hz.placeholder = zp.placeholder = "0";
    L.appendChild(el("div", "oftop", el("div", "peach", chk(f, "fit", T("fitPiece"), drawFit, cutFit)), el("label", "peach", zp, el("span", "", T("zip"))), el("label", "peach", hz, el("span", "", T("nHinge")))));
    L.appendChild(fit); L.appendChild(el("div", "oftop", el("div", "rose", chk(f, "gift", T("nGift"))), el("small", "", T("vat") + " " + txt(fresh ? (b0 ? b0[13] : 0) : o[O.rate] * 100) + "%")));
    var d0 = fresh ? today() : dayOf(o[O.date]), by = fresh || o[O.by] === "phone" ? T("nOnline") : o[O.by];
    L.appendChild(el("div", "ofg", row(T("nDate"), say(show(d0), "lav")), row(T("nTime"), say(ltr(fresh ? A.clock(new Date().toISOString()).slice(-5) : String(o[O.date]).slice(11, 16)), "lav")), row(T("user"), say(by || "—", "lav")), row(T("status"), say(fresh ? T("nNew") : A.stateTag(o), "lav"))));
    L.appendChild(act(T("nDetails"), function () { A.openOrder(f.no); }, fresh));
    var disc = inp(f, "d", "num", totals, "pinkb"); disc.placeholder = "0"; m.srv = say("", "ly"); m.fab = say("", "wh"); m.total = say("", "ly"); m.tax = say("", "vio"); m.net = say("", "ly"); m.paid = say("", "ly"); m.left = say("", "ly");
    L.appendChild(el("h3", "", T("nMoney"))); L.appendChild(el("div", "ofg", row(T("nSrvT"), m.srv), row(T("nFabT"), m.fab), row(T("nTotal"), m.total), row(T("nVat"), m.tax), row(T("discount"), disc), row(T("nNet"), m.net), row(T("nPaid"), m.paid, "gap"), row(T("nLeft"), m.left)));
    L.appendChild(act(T("nReceipt"), function () { if (fresh) { box.querySelector("[name=c]").focus(); return; } A.payForm(o); }, f.mode === "edit" || busy || !can || (view && (A.owes(o) <= 0 || o[O.off]))));

    // ---- middle: the way through the shop, the shop's name, the customer, notes
    var path = el("div", "ofpath"); M.appendChild(path);
    if (fresh) path.appendChild(el("span", "", busy ? T("pSent") + "…" : T("newHint")));
    else { [["measured", O.mea], ["cut", O.cut], ["sewn", O.sewn], ["finished", O.fin], ["given", O.given]].forEach(function (x) { path.appendChild(el("span", "", T(x[0]) + " [", num(Math.min(o[x[1]], o[O.pcs])), "]")); }); path.appendChild(el("span", "", T("ofN") + " ", num(o[O.pcs]), o[O.hasM] ? " ✔ " + T("nMeasOk") : "")); if (busy) path.appendChild(el("b", "", T("pSent") + "…")); }
    var bar = el("div", "ofshop", el("b", "", meta.shop)); if (A.factories().length) bar.appendChild(el("label", "", el("span", "", T("madeAt")), pick(f, "fac", [["", T("ownShop")]].concat(A.factories().map(function (b) { return [String(b[0]), b[1]]; })), T("madeAt")))); M.appendChild(bar);

    var who = el("div", "ofwho"), info = el("div", "ofinfo"); M.appendChild(who); M.appendChild(info);
    function take(c) { f.cu = c[C.no]; f.bl = 0; f.copy = fresh ? 1 : 0; drawWho(); }
    function matches(q, n) { var fitsIt = A.finder(q); return fitsIt ? data().cust.filter(function (x) { return fitsIt(x[C.no], x[C.name], x[C.mob], x[C.mob2]); }).slice(0, n) : []; }
    function list(p, q) { matches(q, 8).forEach(function (c) { p.appendChild(btn(c[C.name] + " – " + c[C.mob] + (c[C.block] ? " ⛔" : ""), "", function () { take(c); })); }); }
    function drawWho() {
      who.textContent = info.textContent = ""; var c = f.cu ? cust(f.cu) : null, books = el("div", "ofbook");
      ["r3", "r2", "r1"].forEach(function (k) { var i = inp(f, k, "text"); i.maxLength = 30; i.setAttribute("aria-label", T("nBook")); books.appendChild(i); });
      var mob, no, name;
      if (c || !fresh) {
        mob = say(ltr(c ? c[C.mob] : f.mob), "wh"); no = say(c ? String(c[C.no]) : "—", "wh"); name = say(c ? c[C.name] : f.name, "lav");
      } else {
        var hit = function () { var d = P.digits(f.mob).replace(/\D/g, ""), a = d.length >= 9 ? matches(f.mob, 2) : []; info.textContent = ""; if (a.length) { info.appendChild(frag(T("nKnown") + " ", btn(a[0][C.name] + " #" + a[0][C.no], "lk", function () { take(a[0]); }))); info.appendChild(chk(f, "same", T("sameMobile"))); } };
        var i1 = inp(f, "mob", "num", hit), i2 = inp(f, "cno", "int"), i3 = inp(f, "name", "text", null, "lavb"); i1.inputMode = "tel"; i3.placeholder = T("custName"); [[i1, "mobile"], [i2, "nCust"], [i3, "custName"]].forEach(function (x) { x[0].setAttribute("aria-label", T(x[1])); });
        i2.onchange = function () { var x = cust(val(f.cno)); if (x) take(x); else if (f.cno) { info.textContent = T("nNoCust"); } }; i2.onkeydown = function (e) { if (e.key === "Enter") i2.onchange(); };
        mob = below(i1, function (p) { if (P.digits(f.mob).replace(/\D/g, "").length >= 4) list(p, f.mob); }); no = i2; name = below(i3, function (p) { if (f.name.trim().length >= 2) list(p, f.name); });
      }
      who.appendChild(el("div", "w1", books)); who.appendChild(el("span", "w2", T("nBook"))); who.appendChild(el("div", "w3", mob)); who.appendChild(el("span", "w4", T("mobile")));
      who.appendChild(el("div", "w5", act(T(f.cu ? "change" : "nSearch"), findCust, lock), name)); who.appendChild(el("div", "w3", no)); who.appendChild(el("span", "w4", T("nCust")));
      var note = inp(f, "n", "area"); note.rows = 2; note.maxLength = 1000; note.setAttribute("aria-label", T("notes")); if (!fresh && String(o[O.note]).length >= 1000) note.disabled = true;   // only its beginning is here
      who.appendChild(el("div", "w6", fabNote, note)); who.appendChild(el("span", "w4", T("notes")));
      if (c) {
        var os = data().orders.filter(function (x) { return x[O.cust] === f.cu; }), debt = sum(os, A.owes);
        info.appendChild(frag(num(c[C.n]), " " + T("ordersN") + (c[C.last] ? " · " + T("last2") + ": " : ""), c[C.last] ? show(c[C.last]) : "", debt > 0.5 ? frag(" · " + T("left") + ": ", el("b", "bad", num(debt))) : ""));
        if (c[C.block]) { info.appendChild(el("b", "bad", T("blocked") + ": " + c[C.block])); if (!view && (fresh || f.cu !== f.was.cu)) info.appendChild(chk(f, "bl", T("blockedOk"))); }
        if (fresh && c[C.n] > 0) info.appendChild(chk(f, "copy", T("copyMeas")));
      }
    }
    function findCust() {   // the Search button: the whole list
      var d = el("dialog", "mid"), q = el("input"), l = el("div", "oflist"); q.type = "search"; q.placeholder = T("findCust"); q.setAttribute("aria-label", T("findCust")); q.style.width = "100%"; q.value = f.cu ? "" : f.name || f.mob;
      var fill = function () { l.textContent = ""; (q.value.trim() ? matches(q.value, 60) : data().cust.slice(0, 60)).forEach(function (c) { l.appendChild(btn("", "", function () { d.close(); take(c); })); l.lastChild.appendChild(frag(el("b", "", c[C.name]), " ", ltr(c[C.mob]), el("small", "", " #" + c[C.no] + " · " + c[C.n] + " " + T("ordersN")), c[C.block] ? " ⛔" : "")); }); if (!l.children.length) l.appendChild(el("p", "empty", T("empty"))); };
      q.oninput = fill; d.appendChild(el("div", "head", el("h2", "", T("customer")), btn("✕", "x", function () { d.close(); }))); d.lastChild.lastChild.setAttribute("aria-label", T("close")); d.appendChild(q); d.appendChild(l);
      if (f.cu && fresh) d.appendChild(btn(T("newCust"), "", function () { d.close(); f.cu = 0; f.name = f.mob = f.cno = ""; f.copy = 0; drawWho(); }));
      d.addEventListener("close", function () { d.remove(); }); document.body.appendChild(d); d.showModal(); fill();
    }

    // ---- the fabrics: a barcode + Enter is a line, the next one is ready below it
    var often = null;
    function mostUsed() { if (!often) { var n = {}; data().fab.forEach(function (x) { n[x[F.tex]] = (n[x[F.tex]] || 0) + 1; }); often = data().goods.tex.filter(function (y) { return y[X.on] !== 0; }).sort(function (a, b) { return (n[b[X.no]] || 0) - (n[a[X.no]] || 0); }); } return often; }
    function focus(i, k) { var r = table.querySelectorAll(".ofx")[i], b = r && r.querySelector("[name=" + k + "]"); if (b) b.focus(); }
    function drawLines() {
      table.textContent = ""; if (!lock && !blank(f.l[f.l.length - 1] || { t: 1 })) f.l.push(line());
      var emb = f.l.some(function (x) { return x.e || (x.t && String(tex(x.t)[X.code]) === "5"); }); table.className = "oft" + (emb ? " em" : "");
      table.appendChild(el("div", "ofh", el("span", "", ""), el("span", "", T("barcode")), el("span", "", T("fabric")), el("span", "", T("nThobe")), el("span", "", T("nSeason")), el("span", "", T("nPrice")), emb ? el("span", "", T("embroidery")) : null));
      f.l.forEach(function (x, i) {
        var z = x.t ? tex(x.t) : null, none = blank(x), fee = isFee(x), r = el("div", "ofx" + (none ? " none" : "")), code, name, half = el("div", "ofs"), q, p;
        function choose(y) {
          x.t = y[X.no]; x.code = String(y[X.code] || ""); x.mine = 0; x.own = x.find = ""; if (!val(x.p) && y[X.price]) x.p = String(y[X.price]); if (feeCode(y[X.code])) x.s = ""; else x.s = sn(y[X.s]) || sn(y[X.name]) || x.s;
          drawLines(); totals(); drawFit();
        }
        function byCode(next) {
          var v = P.digits(x.code).trim(); if (!v || (z && String(z[X.code]) === v)) { if (next && v) focus(i + 1, "code"); return; }
          var y = data().goods.tex.filter(function (y) { return y[X.on] !== 0 && String(y[X.code]) === v; })[0];
          if (y) { choose(y); if (next) focus(i + 1, "code"); } else if (next) { code.className = "lb no"; code.setAttribute("aria-invalid", "true"); }
        }
        code = inp(x, "code", "text", null, "lb"); code.inputMode = "numeric"; code.dir = "ltr"; code.setAttribute("aria-label", T("barcode")); code.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); byCode(true); } }; code.onchange = function () { byCode(false); };
        var cw = below(code, function (pk) { var v = P.digits(x.code).trim(); if (!v || (z && String(z[X.code]) === v)) return; offer(pk, data().goods.tex.filter(function (y) { return y[X.on] !== 0 && String(y[X.code]).indexOf(v) === 0; }).slice(0, 10)); });
        function offer(pk, a) { a.forEach(function (y) { pk.appendChild(btn(y[X.name] + (y[X.code] ? " – " + y[X.code] : "") + (y[X.price] ? " – " + txt(y[X.price]) : "") + (y[X.stock] != null ? " (" + txt(y[X.stock]) + ")" : ""), "", function () { choose(y); focus(i, "q"); })); }); }
        if (z) {
          name = el("div", "ofnm", el("span", "", z[X.name]), z[X.stock] != null ? el("small", "", T("stock") + ": " + txt(z[X.stock])) : null);
          if (!lock) name.appendChild(btn(T("change"), "lk", function () { x.t = 0; x.code = ""; x.at = 0; drawLines(); totals(); focus(i, "find"); }));
        } else if (x.mine) { var ow = inp(x, "own", "text", totals); ow.placeholder = T("ownFabric"); ow.setAttribute("aria-label", T("ownFabric")); name = lock ? el("div", "ofnm", el("span", "", T("ownFabric") + (x.own ? ": " + x.own : ""))) : el("div", "ofnm", ow); }
        else {
          var fi = inp(x, "find", "text"); fi.placeholder = none ? T("nFind") : ""; fi.setAttribute("aria-label", T("fabric"));
          name = below(fi, function (pk) {
            var s = A.plain(x.find); offer(pk, (s ? mostUsed().filter(function (y) { return A.plain(y[X.name]).indexOf(s) >= 0 || String(y[X.code]).indexOf(s) === 0; }) : mostUsed()).slice(0, 12));
            pk.appendChild(btn("＋ " + T("ownFabric") + (x.find.trim() ? ": " + x.find.trim() : ""), "", function () { x.mine = 1; x.own = x.find.trim(); x.find = x.code = ""; drawLines(); totals(); focus(i, x.own ? "q" : "own"); }));
          });
        }
        if (fee || none) half.className = "ofs off"; else { if (!x.s) half.className = "ofs ask"; [["S", "S"], ["W", "W"]].forEach(function (s) { var b = btn(T(s[1]), "", function () { x.s = x.s === s[0] ? "" : s[0]; drawLines(); totals(); }); b.disabled = lock; b.setAttribute("aria-pressed", String(x.s === s[0])); half.appendChild(b); }); }
        q = inp(x, "q", "num", totals); p = inp(x, "p", "num", totals, "yb"); if (none) { q.value = ""; q.disabled = p.disabled = true; } q.setAttribute("aria-label", T("nThobe")); p.setAttribute("aria-label", T("nPrice"));
        q.onkeydown = p.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); focus(i + 1, "code"); } }; q.onfocus = p.onfocus = function () { this.select(); };
        var rm = btn("−", "ofd", function () { f.l.splice(i, 1); if (!f.l.length) f.l.push(line()); drawLines(); totals(); drawFit(); }); rm.disabled = lock; rm.hidden = none; rm.setAttribute("aria-label", T("takeOff"));
        var cell = function (cls, label, node) { var c = el("div", cls, node); c.setAttribute("data-l", label); return c; };
        r.appendChild(el("div", "c0", rm)); r.appendChild(cell("c1", T("barcode"), cw)); r.appendChild(cell("c2", T("fabric"), name)); r.appendChild(cell("c3", T("nThobe"), q)); r.appendChild(cell("c4", T("nSeason"), half)); r.appendChild(cell("c5", T("nPrice"), p));
        if (emb) r.appendChild(cell("c6", T("embroidery"), none ? el("span") : pick(x, "e", [["", "—"]].concat(data().goods.emb.map(function (y) { return [String(y[0]), (y[1] || y[0]) + (y[2] ? " – " + txt(y[2]) : "")]; })), T("embroidery"), function () { drawLines(); totals(); })));
        table.appendChild(r);
      });
    }
    M.appendChild(el("div", "ofgrid", srv)); M.appendChild(el("div", "ofgrid fabs", table));

    // ---- the sums' line, tax invoice, receipts
    var has = fresh ? "" : String(o[O.inv] || ""), plus = act("+", function () { if (fresh) box.querySelector("[name=c]").focus(); else A.payForm(o); }, f.mode === "edit" || busy || !can || (view && (A.owes(o) <= 0 || o[O.off])), "plus"), ti; plus.setAttribute("aria-label", T("nReceipt"));
    if (fresh) ti = chk(f, "ti", T("nTax"));
    else {
      ti = el("label", "ofk", el("input"), el("span", "", T("nTax"))); var ci = ti.firstChild; ci.type = "checkbox"; ci.checked = !!has; ci.disabled = !view || !can || !!has || !!o[O.off] || o[O.net] <= 0;
      ci.onchange = function () { ci.checked = false; A.ask(T("nTax") + " #" + f.no, [{ type: "info", label: T("nTaxAsk", txt(o[O.net])) }], null, "tinv", { o: f.no }, function () { return txt(o[O.net]); }); };
    }
    M.appendChild(el("div", "ofstrip", strip, ti, plus, el("b", "wh", "آجلة"), el("span", "ty1", T("nInvType"))));
    var pays = el("div", "ofpays"); M.appendChild(pays);
    if (fresh) {
      var four = el("div", "of4"); [["c", "cash"], ["p", "card"], ["t", "transfer"], ["x", "otherPay"]].forEach(function (x) { var i = inp(f, x[0], "num", totals); four.appendChild(el("label", "", el("span", "", T(x[1])), i)); });
      pays.appendChild(el("b", "", T("downPay"))); pays.appendChild(four);
    } else if (!rows.length) pays.appendChild(el("span", "", T("nNoPay")));
    else {
      var kind = function (x) { return x[P2.kind] === "RETURN" ? T("ret") : x[P2.type] !== 1 ? T("voucher") : x[P2.kind] === "DOWN" ? T("downPay") : T("receipt"); };
      pays.appendChild(A.table([[T("nRecNo")], [T("date")], [T("amount"), 1], [T("cash"), 1], [T("card"), 1], [T("transfer"), 1], [T("otherPay"), 1], [T("kind")], [T("discount"), 1], [T("user")]], rows.map(function (x) { return [ltr(String(x[P2.no])), A.stamp(x[P2.date]), num(x[P2.total]), num(x[P2.cash]), num(x[P2.card]), num(x[P2.tr]), num(x[P2.other]), kind(x), num(x[P2.disc]), x[P2.by] === "phone" ? T("nOnline") : x[P2.by]]; })));
    }

    // ---- right: exit, branch, the number, thobes, the day, the order's other windows
    var br = A.shops(), go = el("input", "big"); if (!f.b) f.b = String(A.homeBranch());
    R.appendChild(act(T("nExit"), function () { if (view) ui.form = null; A.go("orders"); }));
    if (fresh && br.length > 1) R.appendChild(pick(f, "b", br.map(function (b) { return [String(b[0]), b[1]]; }), T("branch"), re)); else R.appendChild(el("b", "grey", A.branchName(f.b)));
    go.type = "text"; go.inputMode = "numeric"; go.dir = "ltr"; go.autocomplete = "off"; go.name = "go"; go.value = f.no || ""; go.readOnly = f.mode === "edit" || busy; go.setAttribute("aria-label", T("nOrderNo")); go.placeholder = fresh ? T("nNew") : ""; go.title = T("nOpenNo");
    go.onkeydown = function (e) { if (e.key !== "Enter") return; e.preventDefault(); jump(); }; go.onchange = jump;
    function jump() { var n = val(go.value); if (!n || n === f.no || go.readOnly) return; if (!A.orderOf(n)) { bad(T("pickOrder") + " #" + n); return; } if (fresh && typed() && !window.confirm(T("nLose"))) { go.value = ""; return; } A.showOrder(n); }
    function typed() { return !!(f.cu || f.name.trim() || f.mob || real(f).length); }
    m.pcs = say("0", "ab"); R.appendChild(el("div", "ofno", el("span", "peach", T("nOrderNo")), go)); R.appendChild(el("div", "ofno", el("span", "peach", T("nPcs")), m.pcs));
    m.due = inp(f, "due", "date", null, "lavb"); m.due.setAttribute("aria-label", T("appt")); R.appendChild(el("label", "ofno", el("span", "btnl", T("appt")), m.due));
    var rail = el("div", "ofrail"); R.appendChild(rail);
    rail.appendChild(act(T("print"), function () { A.slip(o); }, fresh)); rail.appendChild(act(T("nMeas"), function () { A.sheet(o); }, fresh)); rail.appendChild(act(T("aDeliver"), function () { A.openOrder(f.no); }, fresh || (o && (o[O.off] || o[O.given] >= o[O.pcs])))); rail.appendChild(act(T("nTailor"), function () { A.stepForm(o); }, fresh || !can || !A.isOpen(o)));
    rail.appendChild(el("b", "hon", has ? T("nInvoice") + " " + has : T("noInv"))); rail.appendChild(act(T("nOrders"), function () {
      var d = el("dialog", "big"), a = data().orders.filter(function (x) { return x[O.cust] === f.cu; }); d.appendChild(el("div", "head", el("h2", "", T("nOrders") + " – " + (cust(f.cu) || [])[C.name]), btn("✕", "x", function () { d.close(); }))); d.lastChild.lastChild.setAttribute("aria-label", T("close"));
      d.appendChild(a.length ? A.orderTable(a.slice(0, 60)) : el("p", "empty", T("empty"))); d.addEventListener("close", function () { d.remove(); }); document.body.appendChild(d); d.showModal();
    }, !f.cu));

    // ---- the buttons below: as on the PC, only those that can be used now
    function bad(t) { err.textContent = t || ""; err.hidden = !t; return !!t; }
    function check() {
      var l = real(f), n = thobes(), c = calc(), edit = f.mode === "edit";
      return [f.d, f.c, f.p, f.t, f.x, f.hz, f.zp, f.fq].concat(l.map(function (x) { return x.q; }), l.map(function (x) { return x.p; })).some(function (v) { return isNaN(P.value(v)); }) ? T("badNumber")
        : !f.cu && !f.name.trim() ? T("typeName") : l.some(function (x) { return !x.t && !(x.mine && (x.own.trim() || x.at)); }) ? T("pickTex") : n < 1 || l.some(function (x) { return val(x.q) <= 0; }) ? T("typeQty") : l.some(function (x) { return !val(x.p) && !f.gift && !isFee(x) && !x.at; }) ? T("typePrice")
        : c.disc > c.srv + c.fab + 0.001 ? T("tooMuch", txt(c.srv + c.fab)) : fresh && c.paid > c.net + 0.01 ? T("tooMuch", txt(c.net)) : edit && c.net < c.paid - 0.01 && !f.over ? T("nOver", txt(c.paid)) : val(f.hz) > n || val(f.zp) > n || (f.fit && val(f.fq) > n) ? T("onlyLeft", n) : null;
    }
    function rowOf(x) { return [x.t, val(x.q), val(x.p), x.s, +x.e || 0, x.t ? "" : x.own.trim(), x.at || 0]; }
    function save() {
      if (bad(check())) { err.scrollIntoView({ block: "nearest" }); return; }
      var v, l = real(f), c = calc(), name = f.cu ? (cust(f.cu) || [])[C.name] : f.name.trim(), fitV = function () { v.fit = 1; v.fd = f.fd; v.fq = val(f.fq) || 1; if (f.ft) v.ft = +f.ft; };
      if (fresh) {
        v = { b: +(f.b || A.homeBranch()), l: l.map(rowOf), due: f.due || suggest(), d: val(f.d), c: val(f.c), p: val(f.p), t: val(f.t), x: val(f.x), hz: val(f.hz), zp: val(f.zp), fac: +f.fac || 0, n: f.n.trim() };
        ["r1", "r2", "r3"].forEach(function (k) { if (f[k].trim()) v[k] = f[k].trim(); });
        if (f.cu) { v.cu = f.cu; if (f.bl) v.bl = 1; if (f.copy) v.copy = 1; } else { v.name = name; v.mob = P.digits(f.mob).replace(/[^\d+]/g, ""); if (f.same) v.f = 1; }
        if (f.gift) v.gift = 1; if (f.fit) fitV(); if (f.ti) v.ti = 1;
      } else {
        var w = f.was, money = ["d", "hz", "zp"]; v = { o: f.no, w: f.seen };
        if (changedLines(f)) v.l = l.map(rowOf);
        money.forEach(function (k) { if (val(f[k]) !== val(w[k])) v[k] = val(f[k]); }); ["r1", "r2", "r3", "n"].forEach(function (k) { if (f[k].trim() !== w[k].trim()) v[k] = f[k].trim(); });
        if (f.due && f.due !== w.due) v.due = f.due; if ((+f.fac || 0) !== (+w.fac || 0)) v.fac = +f.fac || 0; if (f.gift !== w.gift) v.gift = f.gift; if (f.cu !== w.cu) { v.cu = f.cu; if (f.bl) v.bl = 1; }
        if (f.fit !== w.fit || (f.fit && !same([f.fd, val(f.fq), f.ft], [w.fd, val(w.fq), w.ft]))) { if (f.fit) fitV(); else v.fit = 0; }
        if (f.over) v.f = 1;
        if (Object.keys(v).length === 2) { ui.form = { mode: "view", no: f.no, load: 1 }; re(); return; }
      }
      f.why = f.code = ""; f.id = "…"; f.id = P.send(fresh ? "order" : "oedit", v, (fresh ? T("newOrder") + " – " : T("nEdit") + " #" + f.no + " – ") + name + " ×" + txt(thobes()) + " = " + txt(c.net)); waits[f.id] = f; re(); window.scrollTo(0, 0);
    }
    err.setAttribute("role", "alert"); bad(f.why);
    m.over = chk(f, "over", T("nOverOk")); m.over.hidden = true; m.sumup = el("div", "ofsum");
    B.appendChild(err); B.appendChild(m.over); B.appendChild(m.sumup);
    if (f.ok && view) B.appendChild(el("p", "okline", "✔ " + T("nSaved") + " – " + T("order") + " #" + f.no));
    B.appendChild(el("div", "ofbtns",
      act(T("nDelete"), function () { A.cancelForm(o); }, !view || !can || o[O.off] || o[O.given] > 0 || o[O.cut] > 0, "del"),
      act(T("nCancel"), function () { if (fresh && typed() && !window.confirm(T("nLose"))) return; ui.form = fresh ? null : { mode: "view", no: f.no, load: 1 }; re(); }, view || busy),
      act(T("nSave"), save, lock, "save"),
      act(T("edit"), function () { ui.form = { mode: "edit", no: f.no, load: 1 }; re(); }, !view || !can || o[O.off]),
      act(T("nNew"), function () { ui.form = null; re(); window.scrollTo(0, 0); }, !can || (!view && !busy), "new")));

    box.appendChild(L); box.appendChild(M); box.appendChild(R); box.appendChild(B); main.appendChild(box);
    drawWho(); drawLines(); drawFit(); totals();
    return view ? false : true;
  };
  A.SCREENS["new"].hold = true;
})();
