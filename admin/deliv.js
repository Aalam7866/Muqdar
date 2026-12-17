/* Active – the owner's page: the deliveries screen. "Open orders" (admin.js) and two more views, as the old JAMEEL admin page had them:
   the schedule (days from – to, delivered ones too: pieces ready / left / delivered, summer / winter, factory, ▲▼ work order, A4 print with a ✓ box)
   and the fabric barcode (a barcode → everyone who took it and is not cut yet; an order no. → all its fabrics). */
(function () {
  "use strict";
  var A = window.ActiveAdmin, P = A.P, T = A.T, O = A.O, ui = A.ui;
  var el = P.el, frag = P.frag, ltr = P.ltr, btn = P.btn, num = P.num, txt = P.txt, sum = P.sum, today = P.today, add = P.add, dayOf = P.dayOf, show = P.show;
  var data = A.data, can = A.can;
  var F = { order: 0, tex: 1, q: 2, price: 3, s: 4, emb: 5, model: 6 }, X = { no: 0, code: 1, name: 2, price: 3, s: 4, stock: 5, roll: 6, on: 7 };

  // an order's pieces: delivered, ready (stitched, buttons done when they come first) and left
  function pcsOf(o) {
    var p = +o[O.pcs] || 0, g = Math.min(p, +o[O.given] || 0), hl = data().meta.hingeFirst ? Math.max(0, (o[O.hinge] || 0) - (o[O.hd] || 0)) : 0;
    var rd = Math.max(0, Math.min(p, (o[O.sewn] || 0) - hl) - g);
    return { p: p, g: g, rd: rd, left: Math.max(0, p - g - rd) };
  }
  function bar(x) {   // delivered (dark) · ready (light) · left (track)
    var t = x.p || 1, b = el("span", "dvb"), g = el("u", "g"), r = el("u", "r");
    g.style.width = (x.g / t * 100) + "%"; r.style.width = (x.rd / t * 100) + "%"; b.appendChild(g); b.appendChild(r); return b;
  }
  function sw(list) { return { s: sum(list, function (o) { return o[O.sum]; }), w: sum(list, function (o) { return o[O.win]; }) }; }
  function swText(x) { return [x.s ? T("S") + " " + txt(x.s) : "", x.w ? T("W") + " " + txt(x.w) : ""].filter(Boolean).join(" · ") || "—"; }

  // ---------------------------------------------------------------- the schedule: from – to
  function range() {
    var r = ui.dvr = ui.dvr || { k: "0" }, t = today();
    if (r.k === "own") return [r.a <= r.b ? r.a : r.b, r.a <= r.b ? r.b : r.a];
    var n = +r.k; return n === 7 || n === 30 ? [t, add(t, n - 1)] : [add(t, n), add(t, n)];
  }
  function groups(r) {
    var by = {}, out = [];
    A.mine(data().orders, O.br).forEach(function (o) { var d = dayOf(o[O.appt]); if (!o[O.off] && d.length === 10 && d >= r[0] && d <= r[1]) (by[d] = by[d] || []).push(o); });
    Object.keys(by).sort().forEach(function (d) {
      var list = by[d].sort(A.byDue), x = { d: d, list: list, p: 0, rd: 0, g: 0 };
      list.forEach(function (o) { var q = pcsOf(o); x.p += q.p; x.rd += q.rd; x.g += q.g; });
      x.left = Math.max(0, x.p - x.rd - x.g); out.push(x);
    });
    return out;
  }
  function dayName(d) { var t = today(); return (d === t ? T("today") + " – " : d === add(t, 1) ? T("tomorrow") + " – " : "") + A.weekday(d); }
  function facCell(o, open) {
    if (!A.factories().length) return null;
    var st = o[O.fac], box = el("span", "dvf");
    if (st === "sent") box.appendChild(el("span", "tag a", T("facSent"))); else if (st === "back") box.appendChild(el("span", "tag g", T("facBack")));
    if (can() && open) {
      if (st === "sent") box.appendChild(btn(T("fromFac"), "x", function () { P.send("fac", { os: [o[O.no]], st: "back" }, T("fromFac") + " #" + o[O.no]); }));
      else if (!st) box.appendChild(btn(T("toFac"), "x", function () { P.send("fac", { os: [o[O.no]], st: "sent" }, T("toFac") + " #" + o[O.no]); }));
    }
    return box;
  }
  function schedule(main) {
    var r = range(), now = ui.dvr.k, fac = A.factories().length > 0;
    main.appendChild(A.chips([["-1", T("yesterday")], ["0", T("today")], ["1", T("tomorrow")], ["2", T("dayAfter")], ["7", T("d7n")], ["30", T("d30n")]], now, function (k) { ui.dvr = { k: k }; A.draw(); }));
    var bar2 = el("div", "bar");
    ["from", "to"].forEach(function (w, i) {
      var d = el("input"); d.type = "date"; d.value = r[i]; d.setAttribute("aria-label", T(w));
      d.onchange = function () { if (d.value.length !== 10) return; var x = range(); ui.dvr = { k: "own", a: i ? x[0] : d.value, b: i ? d.value : x[1] }; A.draw(); };
      bar2.appendChild(el("label", "k", T(w) + " ", d));
    });
    var G = groups(r), all = [].concat.apply([], G.map(function (x) { return x.list; })), tot = { p: sum(G, function (x) { return x.p; }), rd: sum(G, function (x) { return x.rd; }), g: sum(G, function (x) { return x.g; }) };
    tot.left = Math.max(0, tot.p - tot.rd - tot.g);
    bar2.appendChild(btn(T("print"), "", function () { printIt(r, G, tot); }));
    main.appendChild(bar2);
    if (!G.length) { main.appendChild(el("p", "empty", T("noDeliv"))); return; }
    var pc = function (v) { return tot.p ? Math.round(v / tot.p * 100) + "%" : ""; }, s = sw(all);
    main.appendChild(A.grid([A.tile(T("ordersN"), num(all.length), frag(num(G.length), " " + T("days"))), A.tile(T("pcs"), num(tot.p)), A.tile(T("rdy"), num(tot.rd), pc(tot.rd), "good"),
      A.tile(T("leftPcs"), num(tot.left), pc(tot.left), tot.left ? "bad" : ""), A.tile(T("givenPcs"), num(tot.g), pc(tot.g), "gold"), A.tile(T("sumWin"), frag(T("S") + " ", num(s.s), " · " + T("W") + " ", num(s.w)))]));
    main.appendChild(el("div", "dvleg", bar({ p: tot.p, g: tot.g, rd: tot.rd }), el("span", "g", T("givenPcs")), el("span", "r", T("rdy")), el("span", "", T("leftPcs"))));
    G.forEach(function (x) {
      var late = x.d < today() && x.left > 0, ds = sw(x.list), open = x.list.filter(A.isOpen), head = el("div", "bar dvh");
      head.appendChild(el("h3", late ? "bad" : "", dayName(x.d) + " ", show(x.d), late ? el("span", "tag r", T("late")) : null));
      head.appendChild(el("span", "hint grow", num(x.list.length), " " + T("ordersN") + " · ", num(x.p), " " + T("pcs") + " · " + T("rdy") + " ", num(x.rd), " · " + T("leftPcs") + " ", num(x.left), " · " + T("givenPcs") + " ", num(x.g), " · " + swText(ds)));
      if (fac && can()) {
        var send = open.filter(function (o) { return !o[O.fac]; }), at = x.list.filter(function (o) { return o[O.fac] === "sent"; }).length;
        if (at) head.appendChild(el("span", "tag a", num(at), " " + T("atFac")));
        if (send.length) head.appendChild(btn(T("allToFac") + " (" + send.length + ")", "", function () { P.send("fac", { os: send.map(function (o) { return o[O.no]; }), st: "sent" }, T("allToFac") + " ×" + send.length); }));
      }
      main.appendChild(head);
      var movable = can() && open.length > 1, k = 0;
      var t = A.table([[T("workOrder")], [T("orderNo")], [T("custName")], [T("mobile")], [T("pcs"), 1], [T("sumWin")]].concat(fac ? [[T("factory")]] : [], [[T("status")]]), x.list.map(function (o) {
        var q = pcsOf(o), isO = A.isOpen(o), rank = el("span", "dvr", ltr(String(++k)));
        if (movable && isO) {
          var i = open.indexOf(o), up = btn("▲", "x", function () { P.send("prio", { o: o[O.no], d: -1 }, "▲ #" + o[O.no]); }), dn = btn("▼", "x", function () { P.send("prio", { o: o[O.no], d: 1 }, "▼ #" + o[O.no]); });
          up.disabled = i === 0; dn.disabled = i === open.length - 1; up.setAttribute("aria-label", T("earlier") + " #" + o[O.no]); dn.setAttribute("aria-label", T("later2") + " #" + o[O.no]);
          rank.appendChild(up); rank.appendChild(dn);
        }
        var note = q.p && q.g >= q.p ? T("givenPcs") : [q.rd ? T("rdy") + " " + txt(q.rd) : "", q.g ? T("givenPcs") + " " + txt(q.g) : "", q.left ? T("leftPcs") + " " + txt(q.left) : ""].filter(Boolean).join(" · ");
        return [rank, A.orderLink(o[O.no]), o[O.name], ltr(o[O.mob] || "—"), el("span", "dvq", el("b", "", ltr(txt(q.p))), bar(q), el("small", "", note)), swText({ s: o[O.sum], w: o[O.win] })]
          .concat(fac ? [facCell(o, isO)] : [], [A.stateTag(o)]);
      }), [T("total"), "", "", "", num(x.p), swText(ds)].concat(fac ? [""] : [], [""]));
      t.classList.add("dvt"); main.appendChild(t);
    });
    if (can()) main.appendChild(el("p", "hint", T("prioHint")));
  }
  // A4: the shop's name, the totals, one table a day with a ✓ box to tick on paper
  function printIt(r, G, tot) {
    var box = el("div"), s = sw([].concat.apply([], G.map(function (x) { return x.list; }))), fac = A.factories().length > 0;
    box.appendChild(el("p", "", el("b", "", T("ordersN") + " "), num(sum(G, function (x) { return x.list.length; })), " · " + T("pcs") + " ", num(tot.p), " · " + T("rdy") + " ", num(tot.rd), " · " + T("leftPcs") + " ", num(tot.left), " · " + T("givenPcs") + " ", num(tot.g), " · " + swText(s)));
    G.forEach(function (x) {
      box.appendChild(el("h3", "", dayName(x.d) + " ", show(x.d), " – ", num(x.list.length), " " + T("ordersN") + " · ", num(x.p), " " + T("pcs") + " · " + swText(sw(x.list))));
      box.appendChild(A.table([["#"], [T("orderNo")], [T("custName")], [T("mobile")], [T("pcs"), 1], [T("rdy"), 1], [T("leftPcs"), 1], [T("sumWin")]].concat(fac ? [[T("factory")]] : [], [["✓"]]), x.list.map(function (o, i) {
        var q = pcsOf(o); return [ltr(String(i + 1)), ltr("#" + o[O.no]), o[O.name], ltr(o[O.mob] || "—"), num(q.p), num(q.rd), num(q.left), swText({ s: o[O.sum], w: o[O.win] })].concat(fac ? [o[O.fac] === "sent" ? T("facSent") : o[O.fac] === "back" ? T("facBack") : ""] : [], [q.p && q.g >= q.p ? "✔" : "☐"]);
      }), [T("total"), "", "", "", num(x.p), num(x.rd), num(x.left), ""].concat(fac ? [""] : [], [""])));
    });
    A.print(T("pv_sched") + " " + r[0].split("-").reverse().join("-") + (r[0] === r[1] ? "" : " → " + r[1].split("-").reverse().join("-")), box);
  }

  // ---------------------------------------------------------------- the fabric barcode
  function texOf(id) { return data().goods.tex.filter(function (x) { return x[X.no] === id; })[0]; }
  function cutState(o) {
    if (!o) return el("span", "tag n", T("closed"));
    if (o[O.off]) return el("span", "tag r", T("cancelled"));
    if (!A.isOpen(o)) return el("span", "tag g", T("delivered"));
    return o[O.cut] >= o[O.pcs] && o[O.pcs] ? el("span", "tag g", T("cutAll") + " ✔") : o[O.cut] > 0 ? el("span", "tag a", T("cutAll") + " " + txt(o[O.cut]) + "/" + txt(o[O.pcs])) : el("span", "tag r", T("notCut2"));
  }
  function notCut(o) { return o && !o[O.off] && A.isOpen(o) && o[O.cut] < o[O.pcs]; }
  function fabricsOf(no) {   // all the fabrics of one order
    var rows = data().fab.filter(function (y) { return y[F.order] === no; });
    return A.table([[T("fabric"), "t"], [T("barcode")], [T("pcs"), 1], [T("season")]], rows.map(function (y) {
      var z = texOf(y[F.tex]), code = z ? String(z[X.code] || "") : "";
      return [z ? z[X.name] : T("ownFabric") + (y[F.model] ? " – " + y[F.model] : ""), code ? btn(code, "lk", function () { ui.fbq = code; ui.fbo = ""; A.draw(); }) : "—", num(y[F.q]), y[F.s] ? (/صيف|^S$/i.test(y[F.s]) ? T("S") : /شتو|^W$/i.test(y[F.s]) ? T("W") : y[F.s]) : z && z[X.s] ? (/صيف/.test(z[X.s]) ? T("S") : /شتو/.test(z[X.s]) ? T("W") : z[X.s]) : "—"];
    }), [T("total"), "", num(sum(rows, function (y) { return y[F.q]; })), ""]);
  }
  function fabric(main) {
    if (!A.need(["fab", "goods"])) { main.appendChild(A.waiting()); return; }
    var q = el("input"), o = el("input"), out = el("div"), mode = ui.fbm || "nc";
    q.type = "search"; q.placeholder = T("fabQ"); q.setAttribute("aria-label", T("fabQ")); q.value = ui.fbq || ""; q.className = "grow"; q.id = "fbq";
    o.type = "search"; o.inputMode = "numeric"; o.placeholder = T("fabO"); o.setAttribute("aria-label", T("fabO")); o.value = ui.fbo || ""; o.className = "grow";
    q.onkeydown = function (e) { if (e.key === "Enter") { ui.fbq = q.value.trim(); ui.fbo = ""; A.draw(); } };
    o.onkeydown = function (e) { if (e.key === "Enter") { ui.fbo = o.value.trim(); ui.fbq = ""; A.draw(); } };
    main.appendChild(el("div", "bar", q, btn(T("nSearch"), "go", function () { ui.fbq = q.value.trim(); ui.fbo = ""; A.draw(); })));
    main.appendChild(el("div", "bar", o, btn(T("nSearch"), "", function () { ui.fbo = o.value.trim(); ui.fbq = ""; A.draw(); })));
    main.appendChild(out);
    var no = +P.digits(ui.fbo || "").replace(/\D/g, "");
    if (no) {   // an order: all its fabrics
      var ord = A.orderOf(no), has = data().fab.some(function (y) { return y[F.order] === no; });
      if (!has) { out.appendChild(el("p", "empty", T("noFabOrder") + " (#" + no + ")")); return; }
      if (ord) out.appendChild(A.grid([A.tile(T("orderNo"), frag(A.orderLink(no)), ord[O.name]), A.tile(T("pcs"), num(ord[O.pcs])), A.tile(T("appt"), show(ord[O.appt])), A.tile(T("status"), cutState(ord))]));
      var ft = fabricsOf(no); out.appendChild(A.tools(T("allFabOf") + " #" + no + (ord ? " – " + ord[O.name] : ""), ft)); out.appendChild(ft); return;
    }
    var s = A.plain(ui.fbq || ""), c = P.digits(ui.fbq || "").trim().toUpperCase(), code = function (x) { return String(x[X.code] == null ? "" : x[X.code]).trim().toUpperCase(); }; if (!s) return;
    var texs = data().goods.tex.filter(function (x) { return code(x) === c || String(x[X.no]) === c; });
    if (!texs.length) texs = data().goods.tex.filter(function (x) { return (code(x) && code(x).indexOf(c) === 0) || A.plain(x[X.name]).indexOf(s) >= 0; }).slice(0, 30);
    if (!texs.length) { out.appendChild(el("p", "empty", T("noSuchTex"))); return; }
    var ids = {}; texs.forEach(function (x) { ids[x[X.no]] = x; });
    var rows = data().fab.filter(function (y) { return ids[y[F.tex]]; }), open = rows.filter(function (y) { return notCut(A.orderOf(y[F.order])); }), qs = function (a) { return sum(a, function (y) { return y[F.q]; }); };
    var cutN = rows.filter(function (y) { var x = A.orderOf(y[F.order]); return x && A.isOpen(x) && !x[O.off] && x[O.cut] >= x[O.pcs]; }).length;
    out.appendChild(A.grid([A.tile(T("fabric"), texs.length === 1 ? texs[0][X.name] : num(texs.length), texs.length === 1 ? ltr(String(texs[0][X.code] || "")) : T("fabrics3")), A.tile(T("notCut2"), num(open.length), frag(num(qs(open)), " " + T("pcs")), open.length ? "bad" : ""),
      A.tile(T("all"), num(rows.length), frag(num(qs(rows)), " " + T("pcs"))), A.tile(T("cutAll"), num(cutN), null, "good")]));
    out.appendChild(A.chips([["nc", T("notCut2") + " (" + open.length + ")"], ["all", T("all") + " (" + rows.length + ")"]], mode, function (k) { ui.fbm = k; A.draw(); }));
    var a = (mode === "nc" ? open : rows).slice().sort(function (x, y) { var i = A.orderOf(x[F.order]), j = A.orderOf(y[F.order]), di = i ? dayOf(i[O.appt]) || "9" : "9", dj = j ? dayOf(j[O.appt]) || "9" : "9"; return di < dj ? -1 : di > dj ? 1 : x[F.order] - y[F.order]; });
    if (!a.length) { out.appendChild(el("p", "empty", rows.length ? T("allCut") : T("empty"))); return; }
    var t = A.table([["#"], [T("orderNo")], [T("custName")], [T("mobile")], [T("fabric"), "t"], [T("thisFab"), 1], [T("season")], [T("orderPcs"), 1], [T("appt")], [T("status")]], a.slice(0, 300).map(function (y, i) {
      var x = A.orderOf(y[F.order]), z = ids[y[F.tex]], late = x && notCut(x) && dayOf(x[O.appt]) && dayOf(x[O.appt]) < today();
      return [ltr(String(i + 1)), A.orderLink(y[F.order]), x ? x[O.name] : "", x ? ltr(x[O.mob] || "—") : "", frag(z[X.name], " ", ltr(String(z[X.code] || ""))), num(y[F.q]), y[F.s] ? (/صيف|^S$/i.test(y[F.s]) ? T("S") : /شتو|^W$/i.test(y[F.s]) ? T("W") : y[F.s]) : "—",
        x ? num(x[O.pcs]) : "—", x ? el("span", late ? "bad" : "", show(x[O.appt])) : "—", cutState(x)];
    }), [T("total"), "", "", "", "", num(qs(a)), "", "", "", ""]);
    out.appendChild(A.tools(T("pv_fab") + " " + (texs.length === 1 ? texs[0][X.name] + " " + (texs[0][X.code] || "") : ui.fbq) + " – " + (mode === "nc" ? T("notCut2") : T("all")), t)); out.appendChild(t);
  }

  // ---------------------------------------------------------------- the screen: open orders (admin.js), schedule, fabric barcode
  var openOrders = A.SCREENS.plan;
  A.SCREENS.plan = function (main) {
    var v = ui.pv || "open";
    main.appendChild(A.chips([["open", T("pv_open")], ["sched", T("pv_sched")], ["fab", T("pv_fab")]], v, function (k) { ui.pv = k; A.draw(); }));
    if (v === "sched") schedule(main); else if (v === "fab") fabric(main); else openOrders(main);
  };
})();
