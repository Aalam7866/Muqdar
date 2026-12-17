/* Active – the owner's page: the daily reports. The day's sales, payments and deliveries as a table and as the picture the shop sends on WhatsApp,
   the workers' day as a picture, the orders without an invoice by month, and the money summary (more.js). A line taken off changes only the paper. */
(function () {
  "use strict";
  var A = window.ActiveAdmin, P = A.P, T = A.T, O = A.O, P2 = A.P2, W = A.W, ui = A.ui;
  var el = P.el, frag = P.frag, ltr = P.ltr, btn = P.btn, num = P.num, txt = P.txt, sum = P.sum, today = P.today, add = P.add, dayOf = P.dayOf;
  var data = A.data;

  function two(v) { return Math.round((+v || 0) * 100) / 100; }
  function dmy(d) { return d.split("-").reverse().join("-"); }
  function m2(v) { return (+v || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  // [order, day, pieces] handed over; [line, day] taken off
  var G = { order: 0, day: 1, q: 2 }, H = { key: 0, day: 1 };
  // the lines taken off: what the PC has, and what was asked here a moment ago
  function hidden() {
    var h = {}; (data().hid || []).forEach(function (x) { h[x[H.key]] = x[H.day]; });
    P.queue().forEach(function (x) { if (x.k === "dhide" && x.st !== "no") (x.v.keys || []).forEach(function (k) { if (x.v.back) delete h[k]; else h[k] = x.v.day; }); });
    return h;
  }

  // ---------------------------------------------------------------- the day: one line for each order sold, each payment, each delivery, each refund
  function waysOf(p) {   // [its name on the sheet, how much]
    var w = [["BANK", p[P2.tr]], ["SPAN", p[P2.card]], ["CASH", p[P2.cash]], [/tabby|تابي/i.test(p[P2.way]) ? "TABBY" : /tamara|تمارا/i.test(p[P2.way]) ? "TAMARA" : "OTHER", p[P2.other]]].filter(function (x) { return x[1]; });
    var rest = two(p[P2.total] - sum(w, function (x) { return x[1]; })); if (rest) w.push(["OTHER", rest]);
    return w;
  }
  function wayNames(list) { var n = []; list.forEach(function (p) { waysOf(p).forEach(function (w) { if (n.indexOf(w[0]) < 0) n.push(w[0]); }); }); return n.join("+"); }
  A.daySheet = function (day) {
    var h = hidden(), rec = {}, lines = [], all = A.mine(data().pays, P2.br).filter(function (p) { return dayOf(p[P2.date]) === day; }), os = {};
    A.mine(data().orders, O.br).forEach(function (o) { os[o[O.no]] = o; });
    var ps = all.filter(function (p) { return p[P2.type] === 1 && !h["P:" + p[P2.no]]; }).sort(function (a, b) { return a[P2.no] - b[P2.no]; });
    var isBack = function (p) { return p[P2.kind] === "RETURN" || p[P2.total] < 0; };
    // SELL: the orders booked that day, with what was paid down that day
    Object.keys(os).map(function (k) { return os[k]; }).filter(function (o) { return !o[O.off] && dayOf(o[O.date]) === day && !h["O:" + o[O.no]]; })
      .sort(function (a, b) { return (a[O.inv] ? 1 : 0) - (b[O.inv] ? 1 : 0) || String(a[O.inv] || "").localeCompare(String(b[O.inv] || ""), "en", { numeric: true }) || a[O.no] - b[O.no]; }).forEach(function (o) {
        var ds = ps.filter(function (p) { return p[P2.order] === o[O.no] && p[P2.kind] !== "DUE" && !isBack(p); });
        ds.forEach(function (p) { rec[p[P2.no]] = 1; });
        lines.push({ no: o[O.no], inv: o[O.inv], name: o[O.name], total: o[O.net], down: ds.length ? sum(ds, function (p) { return p[P2.total]; }) : null, due: 0, method: o[O.gift] ? "GIFT" : wayNames(ds), sell: "SELL", type: "SELL", src: "SELL", gift: o[O.gift], keys: ["O:" + o[O.no]].concat(ds.map(function (p) { return "P:" + p[P2.no]; })) });
      });
    // PAY / DELIVER: the other payments (a deposit on an older order too: that order was sold on its own day)
    ps.forEach(function (p) {
      if (rec[p[P2.no]] || isBack(p)) return;
      var o = os[p[P2.order]], q = p[P2.q];
      lines.push({ no: p[P2.order], inv: o ? o[O.inv] : "", name: p[P2.name] || (o ? o[O.name] : ""), total: null, down: null, due: p[P2.total], method: wayNames([p]) || (p[P2.disc] ? "DISC." : "Paid"), sell: q > 0 ? "DELIVER" : "PAY", type: q > 0 ? "DELIVER" : "PAY", src: p[P2.total] ? "PAY" : "", q: q, keys: ["P:" + p[P2.no]] });
    });
    // DELIVER without money: handed over that day, less what the day's receipts say
    (data().gave || []).forEach(function (g) {
      if (g[G.day] !== day) return;
      var o = os[g[G.order]], key = "D:" + g[G.order] + ":" + day.replace(/-/g, ""), q = g[G.q] - sum(all, function (p) { return p[P2.type] === 1 && p[P2.order] === g[G.order] ? p[P2.q] : 0; });
      if (!o || o[O.off] || q <= 0 || h[key]) return;
      lines.push({ no: o[O.no], inv: o[O.inv], name: o[O.name], total: null, down: null, due: 0, method: A.owes(o) <= 0.5 ? "Paid" : "", sell: "DELIVER", type: "DELIVER", src: "", q: q, keys: [key] });
    });
    ps.filter(isBack).forEach(function (p) { var o = os[p[P2.order]]; lines.push({ no: p[P2.order], inv: o ? o[O.inv] : "", name: p[P2.name], total: null, down: null, due: p[P2.total], method: wayNames([p]), sell: "RETURN", type: "RETURN", src: "REFUND", keys: ["P:" + p[P2.no]] }); });
    // the money by its way
    var ms = ["Bank Transfer", "SPAN", "CASH", "TABBY", "TAMARA", "FREE GIFT"].map(function (n) { return [n, 0, 0]; });
    ps.forEach(function (p) { waysOf(p).forEach(function (w) { var n = w[0] === "BANK" ? "Bank Transfer" : w[0], m = ms.filter(function (x) { return x[0] === n; })[0]; if (!m) ms.push(m = [n, 0, 0]); m[1] = two(m[1] + w[1]); m[2]++; }); });
    ms[5][2] = lines.filter(function (l) { return l.gift; }).length;
    var of = function (n) { return sum(ms, function (x) { return x[0] === n ? x[1] : 0; }); }, tot = function (f) { return two(sum(lines, f)); };
    var spent = two(sum(all, function (p) { return p[P2.type] === 1 ? 0 : p[P2.total]; })), back = -tot(function (l) { return l.src === "REFUND" ? l.due : 0; });
    var totals = [["TOTAL SELL", tot(function (l) { return l.total; }), 0], ["TOTAL DOWN PAYMENT", tot(function (l) { return l.down; }), 1], ["TOTAL DUE PAYMENT", tot(function (l) { return l.src === "PAY" ? l.due : 0; }), 2], ["TABBY", of("TABBY"), 1], ["TAMARA", of("TAMARA"), 1]];
    if (back) totals.push(["REFUNDS", back, 2]); if (spent) totals.push(["EXPENSES", spent, 2]);
    // what was taken off: a sold order counts once, with its receipts
    var off = Object.keys(h).filter(function (k) { return h[k] === day && /^[OPD]:/.test(k); }), lost = {}; off.forEach(function (k) { if (k[0] === "O") lost[k.slice(2)] = 1; });
    var offN = off.filter(function (k) { if (k[0] !== "P") return true; var p = all.filter(function (x) { return x[P2.no] === +k.slice(2); })[0]; return !p || !lost[p[P2.order]]; }).length;
    return { day: day, lines: lines, methods: ms, totals: totals, off: off, offN: offN };
  };

  // ---------------------------------------------------------------- pictures: the same sheet, colours and sizes as the shop's own Excel
  var PURPLE = "rgb(76,40,80)", LAV = "rgb(241,237,248)", GRID = "rgb(200,200,200)", BAND = "rgb(232,232,232)", PEACH = "rgb(252,228,214)", TOTL = "rgb(246,246,246)", NAMES = '"Segoe UI", Tahoma, Arial, sans-serif';
  function F(px, bold, fam) { return (bold ? "bold " : "") + px + "px " + (fam || 'Calibri, Carlito, "Segoe UI", Arial, sans-serif'); }
  function pic(w, h) {
    var c = el("canvas", "dimg"), g; c.width = w * 2; c.height = h * 2; g = c.getContext("2d"); g.scale(2, 2);
    var me = { c: c, g: g,
      box: function (color, x, y, w, h) { g.fillStyle = color; g.fillRect(x, y, w, h); },
      line: function (color, w, x1, y1, x2, y2) { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); },
      frame: function (x, y, w, h) { g.strokeStyle = "#000"; g.lineWidth = 1.6; g.strokeRect(x, y, w, h); },
      text: function (t, font, color, x, y, w, h, align) {
        t = t == null ? "" : String(t); if (!t) return; align = align || "center";
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.font = font; g.fillStyle = color; g.textBaseline = "middle"; g.textAlign = align;
        var ls = t.split("\n"), lh = parseFloat(/([\d.]+)px/.exec(font)[1]) * 1.15;
        ls.forEach(function (s, i) { while (s.length > 1 && g.measureText(s).width > w) s = s.slice(0, -2) + "…"; g.fillText(s, align === "left" ? x : align === "right" ? x + w : x + w / 2, y + h / 2 + (i - (ls.length - 1) / 2) * lh); });
        g.restore();
      } };
    me.box("#fff", 0, 0, w, h); return me;
  }
  function edges(cols) { var x = [0]; cols.forEach(function (c, i) { x.push(x[i] + c[1]); }); return x; }

  var HEAD = [["S.No", 75], ["Invoice.No", 85], ["Order NO", 75], ["Name", 230], ["Total", 78], ["Down\nPayment", 83], ["Pay Due\nAmount", 124], ["Method", 56], ["Sell / deliver", 85], ["Total Method", 141], ["Total Paid", 82], ["Paid\nCustomer", 62], ["Type", 64], ["Source", 68]];
  A.dayPic = function (r) {
    var rows = Math.max(12, r.lines.length + 3, r.methods.length + 1), x = edges(HEAD), w = x[HEAD.length], p = pic(w, 145 + rows * 30 + r.totals.length * 30 + 6), y = 145;
    var cell = F(16.5, 1), small = F(13.5, 1), at = function (t, i, ry, font, color) { p.text(t, font || cell, color || "#000", x[i] + 1, ry, HEAD[i][1] - 2, 30); };
    p.box(BAND, 0, 0, w, 70); p.text(dmy(r.day), F(30, 1), "#000", 0, 0, x[10], 70); p.line("#000", 1.6, x[13] - 2, 0, x[13] - 2, 70);
    p.box(PURPLE, 0, 70, w, 75); p.line("rgb(70,140,200)", 2, 0, 70, w, 70); HEAD.forEach(function (c, i) { p.text(c[0], small, "#fff", x[i] + 2, 70, c[1] - 4, 75); });
    for (var i = 0; i < rows; i++) {
      var ry = y + i * 30, l = r.lines[i], m = r.methods[i];
      if (i % 2 === 1) { p.box(LAV, 0, ry, x[9], 30); p.box(LAV, x[10], ry, w - x[10], 30); }
      if (m) p.box(LAV, x[9], ry, HEAD[9][1], 30);
      if (l) {
        at(i + 1, 0, ry); at(l.inv, 1, ry); at(l.no || "—", 2, ry); at(l.name, 3, ry, F(15, 0, NAMES));
        if (l.total != null) at(txt(l.total), 4, ry); if (l.down != null) at(txt(l.down), 5, ry); if (l.due != null) at(txt(l.due), 6, ry, cell, l.due < 0 ? "rgb(139,0,0)" : "#000");
        at(l.method.replace("+", "+\n"), 7, ry, l.method.length > 5 ? F(11.5, 1) : cell); at(l.sell, 8, ry); at(l.type, 12, ry, l.type.length > 5 ? small : cell); at(l.src, 13, ry);
      }
      if (m) { p.text(m[0], small, PURPLE, x[9] + 8, ry, HEAD[9][1] - 10, 30, "left"); at(m[1] ? m2(m[1]) : "-", 10, ry); at(m[2] || "-", 11, ry); }
      p.line(GRID, 1, 0, ry + 30, w, ry + 30);
    }
    var end = y + rows * 30; for (i = 1; i < HEAD.length; i++) p.line(GRID, 1, x[i], y, x[i], end);
    p.frame(0.8, 70, w - 1.6, end - 70); p.line("#000", 1.6, x[13], 70, x[13], end); p.line("#000", 1.6, x[3], y, x[3], end);
    r.totals.forEach(function (t, n) {
      var ty = end + n * 30, c = [TOTL, LAV, PEACH][t[2]]; p.box(c, x[9], ty, HEAD[9][1], 30); p.box(n ? c : BAND, x[10], ty, HEAD[10][1], 30);
      p.text(t[0], F(12.5, 1), t[2] === 1 && n > 2 ? PURPLE : "#000", x[9] + 2, ty, HEAD[9][1] - 6, 30, "right"); p.text(txt(t[1]), F(13.5, 1), "#000", x[10], ty, HEAD[10][1] - 4, 30, "right"); p.line(GRID, 1, x[9], ty + 30, x[11], ty + 30);
    });
    p.frame(x[9], end, HEAD[9][1] + HEAD[10][1], r.totals.length * 30); p.line(GRID, 1, x[10], end, x[10], end + r.totals.length * 30);
    return p.c;
  };

  // ---------------------------------------------------------------- the workers' day: pieces, orders and the month so far (measuring is not in it)
  // finishing is not in it: the tailor's own step on pieces he stitched (never counted twice)
  var KIND = [["CUT", "Cutting"], ["STITCH", "Stitching"], ["HINGE", "Hinge / Zip"], ["EMBROIDERY", "Embroidery"], ["BOTTOM", "Bottom cut"]];
  A.workSheet = function (day) {
    var from = day.slice(0, 8) + "01", who = {}, known = function (k) { return KIND.some(function (x) { return x[0] === k; }); }, word = function (k) { return KIND.filter(function (x) { return x[0] === k; })[0][1]; };
    function man(id) { return who[id] = who[id] || { id: id, name: A.empName(id), kinds: [], day: {}, orders: {}, total: 0, month: 0 }; }
    data().meta.emps.forEach(function (e) { var k = (e[4] || [e[3]]).filter(known); if (k.length && (ui.branch === "" || String(e[2]) === ui.branch)) man(e[0]).kinds = k; });
    data().work.forEach(function (w) {
      var k = w[W.kind], q = w[W.qty]; if (!known(k) || w[W.day] < from || w[W.day] > day || (ui.branch !== "" && String(A.empBranch(w[W.emp])) !== ui.branch)) return;
      var m = man(w[W.emp]); m.month += q; if (m.kinds.indexOf(k) < 0) m.kinds.push(k);
      if (w[W.day] !== day) return;
      m.day[k] = (m.day[k] || 0) + q; m.total += q; var o = m.orders[k] = m.orders[k] || {}; o[w[W.order]] = (o[w[W.order]] || 0) + q;
    });
    var rows = Object.keys(who).map(function (id) {
      var m = who[id], ks = Object.keys(m.orders); m.work = m.kinds.map(word).join(", ");
      m.ord = ks.map(function (k) { return (ks.length > 1 ? word(k) + ": " : "") + Object.keys(m.orders[k]).sort(function (a, b) { return a - b; }).map(function (n) { var q = m.orders[k][n]; return (+n ? n : "—") + (q === 1 ? "" : " ×" + txt(q)); }).join(", "); }).join("   ");
      return m;
    }).sort(function (a, b) { return (b.total > 0) - (a.total > 0) || a.id - b.id; }), tot = {};
    KIND.forEach(function (k) { tot[k[0]] = sum(rows, function (m) { return m.day[k[0]] || 0; }); });
    return { day: day, rows: rows, tot: tot, total: sum(rows, function (m) { return m.total; }), month: sum(rows, function (m) { return m.month; }) };
  };
  A.workPic = function (r) {
    var cols = [["S.No", 52], ["Name", 170], ["Work", 120], ["Orders (order ×pcs)", 400]].concat(KIND.map(function (k) { return [k[1].replace(" / ", "/\n"), 78]; }), [["Total\ntoday", 74], ["This\nmonth", 74]]);
    var x = edges(cols), w = x[cols.length], ti = 4 + KIND.length, ord = F(14.5, 0), cell = F(16.5, 1), g0 = el("canvas").getContext("2d"); g0.font = ord;
    // a busy worker's orders go over several lines: his row grows
    function wrap(t) { var out = [], cur = ""; t.split(/(, |   )/).forEach(function (s) { if (cur && g0.measureText(cur + s).width > cols[3][1] - 14) { out.push(cur.trim()); cur = s; } else cur += s; }); if (cur.trim()) out.push(cur.trim()); return out; }
    var lines = r.rows.map(function (m) { return wrap(m.ord); }), high = lines.map(function (l) { return Math.max(30, l.length * 19 + 11); }), spare = Math.max(0, 8 - r.rows.length);
    var p = pic(w, 132 + sum(high, function (h) { return h; }) + spare * 30 + 30 + 40), y = 132, n0 = function (v) { return v ? txt(v) : ""; };
    p.box(BAND, 0, 0, w, 70); p.text(dmy(r.day), F(30, 1), "#000", 0, 0, x[4], 70); p.text("WORKERS DAILY REPORT", F(20, 1), PURPLE, x[4], 0, w - x[4], 70);
    p.box(PURPLE, 0, 70, w, 62); p.line("rgb(70,140,200)", 2, 0, 70, w, 70); cols.forEach(function (c, i) { p.text(c[0], F(13.5, 1), "#fff", x[i] + 2, 70, c[1] - 4, 62); });
    r.rows.forEach(function (m, i) {
      var h = high[i]; if (i % 2 === 1) p.box(LAV, 0, y, w, h); if (m.total) p.box(PEACH, x[ti], y, cols[ti][1], h);
      p.text(i + 1, cell, "#000", 0, y, 52, h); p.text(m.name, F(15, 1, NAMES), "#000", x[1] + 8, y, cols[1][1] - 12, h, "left"); p.text(m.work, F(13, 0), "#333", x[2] + 4, y, cols[2][1] - 8, h);
      lines[i].forEach(function (l, k) { p.text(l, ord, "#000", x[3] + 8, y + 5 + k * 19, cols[3][1] - 12, 20, "left"); });
      KIND.forEach(function (k, j) { p.text(n0(m.day[k[0]]), cell, "#000", x[4 + j], y, 78, h); });
      p.text(m.total ? txt(m.total) : "-", cell, m.total ? "#000" : "rgb(150,150,150)", x[ti], y, 74, h); p.text(n0(m.month), cell, "#000", x[ti + 1], y, 74, h);
      y += h; p.line(GRID, 1, 0, y, w, y);
    });
    for (var i = 0; i < spare; i++) { if ((r.rows.length + i) % 2 === 1) p.box(LAV, 0, y, w, 30); y += 30; p.line(GRID, 1, 0, y, w, y); }
    p.box(BAND, 0, y, w, 30); p.text("TOTAL", F(15.5, 1), PURPLE, x[1] + 8, y, 300, 30, "left");
    KIND.forEach(function (k, j) { p.text(txt(r.tot[k[0]]), cell, "#000", x[4 + j], y, 78, 30); }); p.text(txt(r.total), cell, "#000", x[ti], y, 74, 30); p.text(txt(r.month), cell, "#000", x[ti + 1], y, 74, 30);
    for (i = 1; i < cols.length; i++) p.line(GRID, 1, x[i], 132, x[i], y + 30);
    p.frame(0.8, 70, w - 1.6, y + 30 - 70); p.line("#000", 1.6, x[4], 132, x[4], y + 30); p.line("#000", 1.6, x[ti], 132, x[ti], y + 30); p.line("#000", 1.6, 0, y, w, y);
    p.text("Pieces from the work log (worker links and program).  This month = from the 1st of the month to this day.", F(12.5, 0), "rgb(110,110,110)", 8, y + 34, w - 16, 32, "left");
    return p.c;
  };

  // ---------------------------------------------------------------- orders without an invoice, by month
  A.noInvoice = function (ym) {
    var h = hidden(), a = A.mine(data().orders, O.br).filter(function (o) { return !o[O.off] && !o[O.inv] && dayOf(o[O.date]).slice(0, 7) === ym; }).sort(function (x, y) { return dayOf(x[O.date]) < dayOf(y[O.date]) ? -1 : dayOf(x[O.date]) > dayOf(y[O.date]) ? 1 : x[O.no] - y[O.no]; });
    return { ym: ym, list: a.filter(function (o) { return !h["N:" + o[O.no]]; }), off: a.filter(function (o) { return h["N:" + o[O.no]]; }) };
  };
  function noInvPic(r) {
    var cols = [["S.No", 56], ["Date", 110], ["Order No", 100], ["Name", 330, "left"], ["Qty", 80], ["Amount", 130, "right"], ["Paid", 130, "right"], ["Balance", 130, "right"]], x = edges(cols), w = x[8], n = Math.max(10, r.list.length), p = pic(w, 116 + n * 30 + 70), y = 116;
    var tot = function (i) { return sum(r.list, function (o) { return o[i]; }); }, row = function (v, ry, font) { v.forEach(function (t, i) { var a = cols[i][2]; p.text(t, i === 3 ? font || F(15, 1, NAMES) : F(16.5, 1), font && i === 3 ? PURPLE : "#000", x[i] + (a === "left" ? 8 : a ? 4 : 0), ry, cols[i][1] - (a ? 12 : 0), 30, a); }); };
    p.box(BAND, 0, 0, w, 70); p.text(new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(r.ym + "-15T12:00:00Z")), F(30, 1), "#000", 12, 0, w * 0.45, 70, "left"); p.text("ORDERS WITHOUT INVOICE", F(20, 1), PURPLE, w * 0.4, 0, w * 0.6 - 14, 70, "right");
    p.box(PURPLE, 0, 70, w, 46); p.line("rgb(70,140,200)", 2, 0, 70, w, 70); cols.forEach(function (c, i) { p.text(c[0], F(14, 1), "#fff", x[i] + 2, 70, c[1] - 4, 46); });
    for (var i = 0; i < n; i++) { if (i % 2 === 1) p.box(LAV, 0, y, w, 30); var o = r.list[i]; if (o) row([i + 1, dmy(dayOf(o[O.date])), o[O.no], o[O.name], txt(o[O.pcs]), m2(o[O.net]), m2(o[O.paid]), m2(o[O.net] - o[O.paid])], y); y += 30; p.line(GRID, 1, 0, y, w, y); }
    p.box(BAND, 0, y, w, 30); row(["", "", "", "TOTAL – " + r.list.length + (r.list.length === 1 ? " order" : " orders"), txt(tot(O.pcs)), m2(tot(O.net)), m2(tot(O.paid)), m2(tot(O.net) - tot(O.paid))], y, F(15.5, 1));
    for (i = 1; i < cols.length; i++) p.line(GRID, 1, x[i], 116, x[i], y + 30);
    p.frame(0.8, 70, w - 1.6, y + 30 - 70); p.line("#000", 1.6, 0, y, w, y);
    p.text("Orders of this month (booking date) without an invoice number." + (r.off.length ? "  " + r.off.length + " hidden order(s) not counted." : ""), F(12.5, 0), "rgb(110,110,110)", 8, y + 34, w - 16, 32, "left");
    return p.c;
  }

  // ---------------------------------------------------------------- the tools of a picture: WhatsApp, share, print, zoom
  A.printPic = function (c) {
    var p = P.$("print"), n = el("canvas"); p.textContent = ""; n.width = c.width; n.height = c.height; n.getContext("2d").drawImage(c, 0, 0);
    p.appendChild(el("style", "", "@page { size:A4 " + (c.height > c.width ? "portrait" : "landscape") + "; margin:8mm; } #print canvas { display:block; margin:auto; max-width:100%; max-height:" + (c.height > c.width ? 278 : 190) + "mm; }"));
    p.appendChild(n); window.print();
  };
  function picTools(main, c, name) {
    var no = el("input"), say = el("p", "hint"), box = el("div", "dwrap" + (ui.zoom ? " big" : ""), c), file = function () { return new Promise(function (ok) { c.toBlob(ok, "image/png"); }); };
    no.type = "tel"; no.dir = "ltr"; no.value = P.kept("dwa") || ""; no.placeholder = T("waNo"); no.setAttribute("aria-label", T("waNo")); no.className = "grow"; no.onchange = function () { P.keep("dwa", no.value.trim() || null); };
    say.setAttribute("role", "status");
    async function share() {
      var b = await file(), f = new File([b], name + ".png", { type: "image/png" });
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return true; } } catch (e) { if (e && e.name === "AbortError") return true; }
      var a = el("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 20000);
      say.textContent = T("picSaved"); return false;
    }
    // with a number: the picture is copied and that chat opens, paste it there; without: the phone's own share list
    async function whats() {
      var n = A.mobOf(P.digits(no.value)); P.keep("dwa", no.value.trim() || null);
      if (n.replace(/\D/g, "").length < 9) { await share(); return; }
      var ok = false; try { await navigator.clipboard.write([new window.ClipboardItem({ "image/png": file() })]); ok = true; } catch (e) { }
      if (!ok) { await share(); return; }
      var l = A.waLink(n, "", T("openChat")), w = null; say.textContent = T("picCopied") + " "; say.appendChild(l);
      try { w = window.open(l.href, "_blank"); if (w) w.opener = null; } catch (e) { }
    }
    main.appendChild(el("div", "bar", no, btn(T("aWhats"), "wago", whats)));
    main.appendChild(el("div", "bar", btn(T("sharePic"), "", share), btn(T("print"), "", function () { A.printPic(c); }), btn(T(ui.zoom ? "fitPic" : "zoomPic"), "", function () { ui.zoom = !ui.zoom; A.draw(); })));
    main.appendChild(say); main.appendChild(box);
  }
  // ‹ date › Today
  function dayBar(main, type, now, first, move, pick) {
    var i = el("input"), prev = btn("‹", "", function () { pick(move(now, -1)); }), next = btn("›", "", function () { pick(move(now, 1)); }); prev.setAttribute("aria-label", T("prevDay")); next.setAttribute("aria-label", T("nextDay"));
    i.type = type; i.value = now; i.className = "grow"; i.id = "dday"; i.setAttribute("aria-label", T("date")); i.onchange = function () { if (i.value.length === now.length) pick(i.value); };
    main.appendChild(el("div", "bar", prev, i, next, btn(T(type === "month" ? "month" : "today"), "", function () { pick(first); })));
  }
  // the lines of a sheet with a tick each, to take them off the paper or put them back
  function ticks(title, rows, word, day, back) {   // rows: [keys, text, small, value]
    var box = el("details"), sel = {}, go = btn(T(word), "", function () {
      var pick = rows.filter(function (r, i) { return sel[i]; }); if (!pick.length) return;
      P.ask(T(word) + " (" + pick.length + ")", pick.slice(0, 12).map(function (r) { return { type: "info", label: r[1] + " – " + r[2] }; }).concat([{ type: "info", label: T("offHint") }]), A.W2(), null, function () { send(day, [].concat.apply([], pick.map(function (r) { return r[0]; })), back); });
    }), l = el("div", "in"); go.disabled = true;
    box.appendChild(el("summary", "", el("b", "", title), el("span", "e", num(rows.length)))); l.appendChild(el("p", "hint", T("offHint")));
    rows.forEach(function (r, i) { var c = el("input"); c.type = "checkbox"; c.onchange = function () { sel[i] = c.checked; go.disabled = !rows.some(function (x, n) { return sel[n]; }); }; l.appendChild(el("label", "k tick", c, el("span", "grow", r[1], el("small", "", " " + r[2])), r[3])); });
    l.appendChild(el("div", "bar", go)); box.appendChild(l); return box;
  }
  function send(day, keys, back) { P.send("dhide", { day: day, keys: keys, back: back ? 1 : 0 }, T(back ? "putBack" : "takeOff") + " – " + dmy(day)); A.draw(); }

  // ---------------------------------------------------------------- the screens
  var VIEW = {
    table: function (main) {
      var r = A.daySheet(ui.dd), n = Math.max(r.lines.length, r.methods.length), t = el("table", "dst"), b = el("tbody"), h = el("tr"), dm = function (i) { return i > 8 && i < 12 ? "dm" : ""; };
      HEAD.forEach(function (c, i) { var x = el("th", dm(i), c[0].replace("\n", " ")); x.scope = "col"; h.appendChild(x); }); t.appendChild(el("thead", "", h));
      for (var i = 0; i < n; i++) (function (l, m, i) {
        var tr = el("tr"), v = (l ? [i + 1, ltr(l.inv || ""), l.no ? A.orderLink(l.no) : "—", l.name, l.total == null ? "" : num(l.total), l.down == null ? "" : num(l.down), l.due == null ? "" : el("span", l.due < 0 ? "neg" : "", num(l.due)), l.method, l.sell + (l.q ? " ×" + txt(l.q) : "")] : ["", "", "", "", "", "", "", "", ""])
          .concat(m ? [m[0], m[1] ? ltr(m2(m[1])) : "-", m[2] || "-"] : ["", "", ""], l ? [el("span", "ty ty-" + l.type.toLowerCase(), l.type), l.src] : ["", ""]);
        v.forEach(function (c, k) { tr.appendChild(el("td", dm(k) + (k === 3 ? " nm" : k === 9 ? " mn" : ""), c)); });
        if (l && l.no) { tr.className = "row"; tr.onclick = function (e) { if (!e.target.closest("button")) A.openOrder(l.no); }; } b.appendChild(tr);
      })(r.lines[i], r.methods[i], i);
      t.appendChild(b);
      var tot = el("div", "dtot"), box = el("div", "dsheet", el("div", "dband", "Daily sheet ", ltr(dmy(r.day))), el("div", "dscroll", t), tot); box.dir = "ltr";   // like the Excel sheet, in every language
      r.totals.forEach(function (x) { tot.appendChild(el("div", ["c0", "c1", "c2"][x[2]], el("span", "", x[0]), el("b", "", num(x[1])))); });
      main.appendChild(box); if (!r.lines.length) main.appendChild(el("p", "empty", T("noDay")));
      if (r.offN) main.appendChild(el("p", "hint", T("offN", r.offN)));
      main.appendChild(el("div", "bar", btn(T("print"), "", function () { A.printPic(A.dayPic(r)); }), btn("Excel (CSV)", "", function () { A.csv("daily_" + r.day, t); })));
    },
    pic: function (main) {
      var r = A.daySheet(ui.dd); picTools(main, A.dayPic(r), "Daily sheet " + dmy(r.day));
      if (!A.can()) return;
      if (r.lines.length) main.appendChild(ticks(T("sheetLines"), r.lines.map(function (l) { return [l.keys, "#" + (l.no || "—") + " " + l.name, l.sell + (l.method ? " · " + l.method : ""), num(l.total == null ? l.due : l.total)]; }), "takeOff", r.day, 0));
      if (r.off.length) main.appendChild(el("div", "bar", btn(T("putBack") + " (" + r.offN + ")", "", function () { send(r.day, r.off, 1); })));
    },
    work: function (main) { var r = A.workSheet(ui.dw); picTools(main, A.workPic(r), "Workers report " + dmy(r.day)); if (ui.dw < add(today(), -62)) main.appendChild(el("p", "hint", T("work95"))); },
    noinv: function (main) {
      var r = A.noInvoice(ui.dm), line = function (o) { return [["N:" + o[O.no]], "#" + o[O.no] + " " + o[O.name], dmy(dayOf(o[O.date])) + " · " + txt(o[O.pcs]) + " " + T("pcs"), num(o[O.net])]; };
      picTools(main, noInvPic(r), "Orders without invoice " + r.ym);
      if (!A.can()) return;
      if (r.list.length) main.appendChild(ticks(T("sheetLines"), r.list.map(line), "takeOff", r.ym, 0));
      if (r.off.length) main.appendChild(ticks(T("offLines"), r.off.map(line), "putBack", r.ym, 1));
    }
  };
  A.SCREENS.daily = function (main) {
    var v = ui.dv = ui.dv || "table", t = today();
    main.appendChild(A.chips([["table", T("d_table")], ["pic", T("d_pic")], ["work", T("d_work")], ["noinv", T("d_noinv")], ["money", T("d_money")]], v, function (k) { ui.dv = k; A.draw(); }));
    if (v === "money") { A.moneyDay(main); return; }
    if (v === "noinv") { ui.dm = ui.dm || t.slice(0, 7); dayBar(main, "month", ui.dm, t.slice(0, 7), function (m, n) { return add(m + "-15", n * 30).slice(0, 7); }, function (m) { ui.dm = m; A.draw(); }); }
    else if (v === "work") { ui.dw = ui.dw || today(5); dayBar(main, "date", ui.dw, today(5), add, function (d) { ui.dw = d; A.draw(); }); }
    else { ui.dd = ui.dd || t; dayBar(main, "date", ui.dd, t, add, function (d) { ui.dd = d; A.draw(); }); }
    if (!A.need(["gave", "hid"])) { main.appendChild(A.waiting()); return; }
    VIEW[v](main);
  };
})();
