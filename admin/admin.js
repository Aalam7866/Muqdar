/* Active – the owner's page: the shop's orders, money and workers (adm/* of the shop's own Firebase, read with the link's account), and
   the changes he asks for: each goes as a request to the owner's PC, which checks it with Active's rules and saves it (phone.js, PhoneJobs.cs).
   The link: /admin/#a=base64url("M1|project|apiKey|account") – the part after # never goes to a server. */
(function () {
  "use strict";
  var P = window.ActivePhone({ ns: "adm", par: "a", mark: "M1", src: "adm", onQueue: function (finished) { strip(); if (finished) load(); }, onOut: function () { signOut(); }, onInstall: function () { installBtn(); } });
  var $ = P.$, el = P.el, frag = P.frag, ltr = P.ltr, btn = P.btn, num = P.num, sum = P.sum, today = P.today, add = P.add, dayOf = P.dayOf, show = P.show;
  // ---------------------------------------------------------------- words
  var AR = {
    title: "إدارة المحل", loginHint: "اكتب كلمة مرور رابط الإدارة.", password: "كلمة المرور", keep: "ابقَ مسجلاً على هذا الجهاز", signin: "دخول", reload: "تحديث", signout: "خروج",
    other: "English", badLink: "الرابط ناقص أو غير صحيح. افتح الرابط كاملاً كما ظهر في Active.", wrong: "كلمة المرور غير صحيحة.", many: "محاولات كثيرة. انتظر قليلاً ثم حاول.",
    stopped: "هذا الرابط موقوف. اطلب رابطاً جديداً من جهاز المالك.", offline: "لا يوجد اتصال", wait: "جاري التحميل…", none: "لم تصل بيانات من المحل بعد. اترك Active مفتوحاً على جهاز المالك.",
    fresh: "آخر تحديث من المحل: ", now: "الآن", min: "قبل {n} دقيقة", hour: "قبل {n} ساعة", day: "قبل {n} يوم", oldNote: " – جهاز المالك مغلق أو بدون إنترنت",
    all: "كل الفروع", home: "الرئيسية", orders: "الطلبات", money: "المال", workers: "العمال",
    today: "اليوم", yesterday: "أمس", d7: "آخر 7 أيام", month: "هذا الشهر", last: "الشهر الماضي",
    recv: "المقبوض", spent: "المصروف", net: "الصافي", newOrders: "طلبات جديدة", pcs: "ثياب", due: "تسليم اليوم", late: "متأخر", ready: "جاهز للتسليم", work: "في العمل", unpaid: "الباقي على العملاء", sales: "المبيعات", ordersN: "طلب",
    cash: "نقد", card: "شبكة", transfer: "تحويل", otherPay: "أخرى", total: "المجموع", date: "التاريخ", kind: "النوع",
    search: "رقم الطلب، الاسم أو الجوال", every: "الكل", week: "تسليم خلال 7 أيام", unpaidChip: "غير مدفوع", found: "{n} طلب", more: "عرض المزيد", empty: "لا يوجد شيء هنا.",
    appt: "موعد التسليم", mobile: "الجوال", paid: "المدفوع", left: "الباقي", cut: "تم القص", sewn: "تمت الخياطة", given: "تم التسليم", items: "التفاصيل", status: "الحالة", cancelled: "ملغي", delivered: "مُسلَّم", done: "مدفوع", branch: "الفرع",
    moves: "الحركات", receipt: "قبض", voucher: "صرف", note: "البيان",
    worker: "العامل", doneWork: "العمل المنجز", pay: "الرواتب", kinds: { CUT: "قص", STITCH: "خياطة", HINGE: "زرار", MEASURE: "مقاس", EMBROIDERY: "تطريز", FINISH: "تشطيب", ARRIVE: "وصول" },
    basic: "الراتب", commission: "أجر العمل", bonus: "مكافأة", deduct: "خصم", absent: "غياب", adv: "قسط السلفة", netPay: "المستحق", advLeft: "باقي السلفة", guessed: "* نوع الراتب لم يُحدد في Active بعد",
    measured: "المقاس", finished: "التفنيش", notes: "الملاحظات", ok: "حفظ", cancel: "رجوع", badNumber: "اكتب رقماً صحيحاً.",
    install: "تثبيت التطبيق", ios: "على الآيفون: اضغط زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».", menu: "من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».",
    pWait: "بانتظار الإنترنت", pSent: "بانتظار جهاز المالك", pDone: "تم", pNo: "لم يُحفظ", close: "إغلاق",
    rules: "رفض Firebase: انشر القواعد الجديدة (Active ← نسخ القواعد ← Publish) أو الرابط موقوف.", lookOnly: "التعديل من الجوال مغلق في Active.",
    aPay: "قبض مبلغ", aStep: "تسجيل عمل", aDeliver: "تسليم", aDue: "موعد التسليم", aCust: "بيانات العميل", aNote: "إضافة ملاحظة", aWhats: "واتساب",
    discount: "خصم", leftIs: "الباقي: {n}", tooMuch: "أكثر من الباقي ({n}).", typeAmount: "اكتب المبلغ.", typeQty: "اكتب عدد القطع.", onlyLeft: "المتبقي {n} فقط.",
    step: "المرحلة", pieces: "عدد القطع", who: "العامل (اختياري)", noOne: "— بدون —", owesOk: "سلّم حتى لو بقي مبلغ على العميل", owesNow: "على العميل {n}. ضع علامة للتسليم على أي حال.",
    custName: "اسم العميل", typeName: "اكتب الاسم.", sameMobile: "احفظ حتى لو كان الجوال لعميل آخر", typeNote: "اكتب الملاحظة.",
    aExp: "مصروف جديد", cat: "البند", payee: "المستفيد", why: "سبب الإلغاء", typeWhy: "اكتب السبب.", aCancel: "إلغاء السند",
    plan: "التسليم", noDate: "بدون موعد", nothingDue: "لا توجد طلبات مفتوحة لها موعد.", d30: "المقبوض في آخر 30 يوماً", byWho: "من عمل عليه", log: "سجل العمل", logHint: "اضغط على العامل لترى الطلبات التي عمل عليها.", order: "الطلب", wReady: "واتساب: الثياب جاهزة", wDue: "واتساب: تذكير بالمبلغ", readySent: "أُرسلت رسالة الجاهز",
    nowWork: "العمل الجاري الآن", since: "منذ", took: "الوقت", free: "إرجاع", freeAsk: "إرجاع العمل من العامل؟", season: "الموسم", S: "صيفي", W: "شتوي", units: ["د", "س", "يوم"],
    aWork: "عمل لعامل", aSal: "دفع راتب", aAdv: "سلفة", aBonus: "مكافأة", aDed: "خصم على عامل", amount: "المبلغ", monthOf: "الشهر", firstMonth: "أول شهر للخصم", months: "على كم شهر", method: "الطريقة", orderNo: "رقم الطلب", pickWorker: "اختر العامل.", pickOrder: "الطلب غير موجود.", dayDone: "اليوم", fitting: "مع قص / خياطة البروفة"
  };
  var EN = {
    title: "Shop admin", loginHint: "Type the admin link's password.", password: "Password", keep: "Stay signed in on this device", signin: "Sign in", reload: "Refresh", signout: "Sign out",
    other: "العربية", badLink: "The link is not complete. Open the whole link as Active shows it.", wrong: "Wrong password.", many: "Too many tries. Wait a little, then try again.",
    stopped: "This link was stopped. Ask for a new one from the owner's PC.", offline: "No connection", wait: "Loading…", none: "Nothing has come from the shop yet. Keep Active open on the owner's PC.",
    fresh: "Last update from the shop: ", now: "just now", min: "{n} min ago", hour: "{n} h ago", day: "{n} days ago", oldNote: " – the owner's PC is off or has no internet",
    all: "All branches", home: "Home", orders: "Orders", money: "Money", workers: "Workers",
    today: "Today", yesterday: "Yesterday", d7: "Last 7 days", month: "This month", last: "Last month",
    recv: "Received", spent: "Spent", net: "Net", newOrders: "New orders", pcs: "thobes", due: "Due today", late: "Late", ready: "Ready to deliver", work: "In work", unpaid: "Customers owe", sales: "Sales", ordersN: "orders",
    cash: "Cash", card: "Card", transfer: "Transfer", otherPay: "Other", total: "Total", date: "Date", kind: "Type",
    search: "Order no., name or mobile", every: "All", week: "Due in 7 days", unpaidChip: "Unpaid", found: "{n} orders", more: "Show more", empty: "Nothing here.",
    appt: "Delivery date", mobile: "Mobile", paid: "Paid", left: "Left", cut: "Cut", sewn: "Stitched", given: "Delivered", items: "Details", status: "Status", cancelled: "Cancelled", delivered: "Delivered", done: "Paid", branch: "Branch",
    moves: "Entries", receipt: "Receipt", voucher: "Voucher", note: "For",
    worker: "Worker", doneWork: "Work done", pay: "Salaries", kinds: { CUT: "Cut", STITCH: "Stitched", HINGE: "Buttons", MEASURE: "Measured", EMBROIDERY: "Embroidery", FINISH: "Finishing", ARRIVE: "Arrived" },
    basic: "Salary", commission: "Piece pay", bonus: "Bonus", deduct: "Deduction", absent: "Absence", adv: "Advance part", netPay: "Due", advLeft: "Advance left", guessed: "* pay type not chosen in Active yet",
    measured: "Measured", finished: "Finished", notes: "Notes", ok: "Save", cancel: "Back", badNumber: "Type a correct number.",
    install: "Install the app", ios: "On an iPhone: press Share in Safari, then “Add to Home Screen”.", menu: "In the browser's menu (⋮) choose “Install app” or “Add to Home screen”.",
    pWait: "waiting for internet", pSent: "waiting for the owner's PC", pDone: "Saved", pNo: "Not saved", close: "Close",
    rules: "Firebase refused: publish the new rules (Active → Copy the rules → Publish), or the link was stopped.", lookOnly: "Changes from the phone are switched off in Active.",
    aPay: "Take payment", aStep: "Work done", aDeliver: "Deliver", aDue: "Delivery date", aCust: "Customer", aNote: "Add a note", aWhats: "WhatsApp",
    discount: "Discount", leftIs: "Left: {n}", tooMuch: "More than the balance ({n}).", typeAmount: "Type the amount.", typeQty: "Type the pieces.", onlyLeft: "Only {n} left.",
    step: "Step", pieces: "Pieces", who: "Worker (optional)", noOne: "— nobody —", owesOk: "Deliver even if money is still owed", owesNow: "The customer still owes {n}. Tick the box to deliver anyway.",
    custName: "Customer's name", typeName: "Type the name.", sameMobile: "Save even if the mobile is another customer's", typeNote: "Type the note.",
    aExp: "New expense", cat: "Category", payee: "Paid to", why: "Why cancel it?", typeWhy: "Type the reason.", aCancel: "Cancel entry",
    plan: "Deliveries", noDate: "No date", nothingDue: "No open orders with a date.", d30: "Received, last 30 days", byWho: "Who worked on it", log: "Work log", logHint: "Tap a worker to see the orders he worked on.", order: "Order", wReady: "WhatsApp: thobes ready", wDue: "WhatsApp: money reminder", readySent: "“Ready” message sent",
    nowWork: "In work now", since: "Since", took: "Time", free: "Give back", freeAsk: "Take this work back from the worker?", season: "Season", S: "Summer", W: "Winter", units: ["min", "h", "d"],
    aWork: "Work of a worker", aSal: "Pay salary", aAdv: "Advance", aBonus: "Bonus", aDed: "Deduction", amount: "Amount", monthOf: "Month", firstMonth: "First month to cut", months: "Over how many months", method: "Paid by", orderNo: "Order no.", pickWorker: "Choose the worker.", pickOrder: "No such order.", dayDone: "Day", fitting: "With the fitting piece"
  };

  var en = P.kept("lang") === "en";
  function T(k, n) { var s = (en ? EN : AR)[k]; return n === undefined ? s : s.replace("{n}", n); }
  function range(k) {
    var t = today(), m = t.slice(0, 8) + "01";
    if (k === "yesterday") return [add(t, -1), add(t, -1)];
    if (k === "d7") return [add(t, -6), t];
    if (k === "month") return [m, t];
    if (k === "last") { var e = add(m, -1); return [e.slice(0, 8) + "01", e]; }
    return [t, t];
  }

  function doc(id) { return P.doc("adm/" + id); }
  function signOut(msg) {
    data = null; hashes = {}; failed = "";
    P.signOut();
    login(msg);
  }
  // ---------------------------------------------------------------- the shop's numbers
  var data = null, hashes = {}, busy = false, failed = "";
  async function load() {
    if (busy) return;
    busy = true;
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
    draw();
  }
  async function fetchAll() {
    var m = await doc("meta"), meta = JSON.parse(m.v), next = { meta: meta, at: m.at }, names = ["orders", "pays", "work", "pay"];
    for (var i = 0; i < names.length; i++) {
      var n = names[i], s = meta.sets[n];
      if (data && hashes[n] === s.h) { next[n] = data[n]; continue; }
      var ids = [];
      for (var k = 0; k < s.n; k++) ids.push(n + "." + k);
      var parts = await Promise.all(ids.map(doc));
      for (k = 0; k < parts.length; k++) if (parts[k].h !== s.h) throw "changing";
      next[n] = JSON.parse(parts.map(function (p) { return p.v; }).join(""));
    }
    names.forEach(function (x) { hashes[x] = meta.sets[x].h; });
    data = next;
  }

  // rows as Active sends them (AdminPage.cs)
  var O = { no: 0, br: 1, date: 2, appt: 3, name: 4, mob: 5, net: 6, paid: 7, pcs: 8, cut: 9, sewn: 10, given: 11, st: 12, off: 13, items: 14, mea: 15, fin: 16, note: 17, sent: 18 };
  var P2 = { no: 0, date: 1, br: 2, order: 3, name: 4, total: 5, cash: 6, card: 7, tr: 8, other: 9, disc: 10, type: 11, note: 12 };
  var W = { day: 0, emp: 1, kind: 2, qty: 3, order: 4, season: 5, min: 6 }, N = { emp: 0, order: 1, kind: 2, season: 3, qty: 4, at: 5 };
  var S = { ym: 0, emp: 1, name: 2, br: 3, type: 4, pcs: 5, work: 6, basic: 7, com: 8, bonus: 9, ded: 10, abs: 11, adv: 12, net: 13, paid: 14, left: 15, advLeft: 16, guess: 17 };
  var WAYS = [["cash", P2.cash], ["card", P2.card], ["transfer", P2.tr], ["otherPay", P2.other]];
  var ui = { open: 0, group: "", log: "", tab: "home", branch: "", q: "", chip: "every", n: 40, money: "today", work: "today", ym: "" };
  function mine(a, i) { return ui.branch === "" ? a : a.filter(function (r) { return String(r[i]) === ui.branch; }); }
  function between(a, i, r) { return a.filter(function (x) { var d = dayOf(x[i]); return d >= r[0] && d <= r[1]; }); }
  function isOpen(o) { return !o[O.off] && o[O.given] < o[O.pcs]; }
  function owes(o) { return o[O.off] ? 0 : Math.max(0, o[O.net] - o[O.paid]); }
  function isDebt(o) { return owes(o) > 0.5; }
  function isLate(o) { var d = dayOf(o[O.appt]); return isOpen(o) && d.length === 10 && d < today(); }
  function isReady(o) { return isOpen(o) && o[O.pcs] > 0 && o[O.sewn] >= o[O.pcs]; }
  function isWeek(o) { var d = dayOf(o[O.appt]), t = today(); return isOpen(o) && d >= t && d <= add(t, 7); }
  var FILTER = { late: isLate, week: isWeek, work: isOpen, ready: isReady, unpaidChip: isDebt };
  function branchName(id) { var b = data.meta.branches.filter(function (x) { return String(x[0]) === String(id); })[0]; return b ? b[1] : id; }
  function empName(id) {
    var e = data.meta.emps.filter(function (x) { return x[0] === id; })[0], p = e ? null : data.pay.filter(function (x) { return x[S.emp] === id; })[0];
    return e ? e[1] : p ? p[S.name] : "#" + id;
  }
  function span(min) {   // 45 min | 2:15 h | 1 d 3 h
    min = Math.max(0, Math.round(min)); var u = T("units"), h = Math.floor(min / 60);
    return min < 60 ? min + " " + u[0] : h < 24 ? h + ":" + ("0" + min % 60).slice(-2) + " " + u[1] : Math.floor(h / 24) + " " + u[2] + (h % 24 ? " " + h % 24 + " " + u[1] : "");
  }
  function seasons(rows) { return ["S", "W"].map(function (k) { var q = sum(rows, function (x) { return x[W.season] === k ? x[W.qty] : 0; }); return q ? T(k) + " " + P.txt(q) : ""; }).filter(Boolean).join(" · "); }
  function byDue(x, y) { var i = dayOf(x[O.appt]), j = dayOf(y[O.appt]); return i < j ? -1 : i > j ? 1 : x[O.no] - y[O.no]; }
  function go(tab, chip) { ui.tab = tab; ui.n = 40; if (chip) { ui.chip = chip; ui.q = ""; } draw(); window.scrollTo(0, 0); }

  // ---------------------------------------------------------------- screens
  function tile(label, value, small, cls, click) {
    var t = el(click ? "button" : "div", "tile " + (cls || ""), el("span", "", label), el("b", "", value), small ? el("small", "", small) : null);
    if (click) { t.type = "button"; t.onclick = click; }
    return t;
  }
  function grid(list) { var g = el("div", "grid"); list.forEach(function (x) { g.appendChild(x); }); return g; }
  function table(head, rows, foot) {   // head: [text, is a number]
    var t = el("table"), tr = el("tr"), b = el("tbody");
    head.forEach(function (h) { var c = el("th", h[1] ? "n" : "", h[0]); c.scope = "col"; tr.appendChild(c); });
    t.appendChild(el("thead", "", tr));
    rows.concat(foot ? [foot] : []).forEach(function (r) { var x = el("tr"); r.forEach(function (c, i) { x.appendChild(el(r === foot ? "th" : "td", head[i][1] ? "n" : "", c)); }); b.appendChild(x); });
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
    function touch(e) { var r = plot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; pick(Math.floor((document.documentElement.dir === "rtl" ? 1 - x : x) * n)); }
    plot.addEventListener("pointermove", touch); plot.addEventListener("pointerdown", touch);
    plot.tabIndex = 0; plot.setAttribute("role", "img"); plot.setAttribute("aria-label", title + ": " + P.txt(sum(vals, function (v) { return v; })));
    plot.addEventListener("keydown", function (e) { var d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (d) { e.preventDefault(); pick(at + (document.documentElement.dir === "rtl" ? -d : d)); } });
    say.setAttribute("aria-live", "polite");
    box.appendChild(say); box.appendChild(plot);
    box.appendChild(el("div", "ends", el("span", "", show(days[0])), el("span", "", show(days[n - 1]))));
    pick(at);
    return box;
  }

  function home(main) {
    var t = today(), os = mine(data.orders, O.br), ps = mine(data.pays, P2.br), td = sums(between(ps, P2.date, [t, t])), mo = sums(between(ps, P2.date, range("month")));
    var live = os.filter(function (o) { return !o[O.off]; }), newT = between(live, O.date, [t, t]), newM = between(live, O.date, range("month"));
    var due = live.filter(function (o) { return isOpen(o) && dayOf(o[O.appt]) === t; }), late = live.filter(isLate), work = live.filter(isOpen), ready = live.filter(isReady), debt = live.filter(isDebt);
    var pcs = function (a) { return frag(num(sum(a, function (o) { return o[O.pcs]; })), " " + T("pcs")); };
    var toMoney = function (k) { return function () { ui.money = k; go("money"); }; }, toOrders = function (k) { return function () { go("orders", k); }; };
    main.appendChild(el("h2", "", T("today")));
    main.appendChild(grid([
      tile(T("recv"), num(td.recv), frag(T("cash") + " ", num(sum(td.r, function (x) { return x[P2.cash]; })), " · " + T("card") + " ", num(sum(td.r, function (x) { return x[P2.card]; }))), "good", toMoney("today")),
      tile(T("spent"), num(td.spent), null, td.spent > 0 ? "bad" : "", toMoney("today")),
      tile(T("newOrders"), num(newT.length), pcs(newT)),
      tile(T("due"), num(due.length), pcs(due), "", toOrders("week"))]));
    main.appendChild(el("h2", "", T("orders")));
    main.appendChild(grid([
      tile(T("late"), num(late.length), pcs(late), late.length ? "bad" : "", toOrders("late")),
      tile(T("work"), num(work.length), pcs(work), "", toOrders("work")),
      tile(T("ready"), num(ready.length), pcs(ready), "good", toOrders("ready")),
      tile(T("unpaid"), num(sum(debt, owes)), frag(num(debt.length), " " + T("ordersN")), "", toOrders("unpaidChip"))]));
    main.appendChild(el("h2", "", T("month")));
    main.appendChild(grid([
      tile(T("sales"), num(sum(newM, netOf)), frag(num(newM.length), " " + T("ordersN"))),
      tile(T("recv"), num(mo.recv), null, "good", toMoney("month")),
      tile(T("spent"), num(mo.spent), null, "", toMoney("month")),
      tile(T("net"), num(mo.recv - mo.spent), null, mo.recv < mo.spent ? "bad" : "")]));
    main.appendChild(el("h2", "", T("d30")));
    var got = {}, days = [];
    ps.forEach(function (x) { if (x[P2.type] === 1) { var d = dayOf(x[P2.date]); got[d] = (got[d] || 0) + x[P2.total]; } });
    for (var b = 29; b >= 0; b--) days.push(add(t, -b));
    main.appendChild(bars(T("d30"), days, days.map(function (d) { return got[d] || 0; })));
    main.appendChild(el("h2", "", T("d7")));
    var rows = [];
    for (var i = 0; i < 7; i++) { var d = add(t, -i), x = sums(between(ps, P2.date, [d, d])); rows.push([show(d), num(between(live, O.date, [d, d]).length), num(x.recv), num(x.spent)]); }
    main.appendChild(table([[T("date")], [T("newOrders"), 1], [T("recv"), 1], [T("spent"), 1]], rows));
    if (ui.branch === "" && data.meta.branches.length > 1) {
      main.appendChild(el("h2", "", T("branch") + " – " + T("month")));
      main.appendChild(table([[T("branch")], [T("newOrders"), 1], [T("sales"), 1], [T("recv"), 1]], data.meta.branches.map(function (b) {
        var bo = newM.filter(function (o) { return o[O.br] === b[0]; }), bp = sums(mo.r.filter(function (p) { return p[P2.br] === b[0]; }));
        return [b[1], num(bo.length), num(sum(bo, netOf)), num(bp.recv)];
      })));
    }
  }

  function orderCard(o) {
    var left = owes(o), d = el("details");
    var tag = o[O.off] ? el("span", "tag r", T("cancelled")) : isLate(o) ? el("span", "tag r", T("late")) : isReady(o) ? el("span", "tag g", T("ready")) : isOpen(o) ? el("span", "tag", T("work")) : el("span", "tag g", T("delivered"));
    d.appendChild(el("summary", "", el("span", "", ltr("#" + o[O.no]), " ", el("b", "", o[O.name] || "—")), el("span", "e", tag),
      el("span", "m", show(o[O.appt]), " · ", num(o[O.pcs]), " " + T("pcs")), el("span", "e m", left > 0.5 ? frag(T("left") + " ", num(left)) : o[O.off] ? "" : T("done"))));
    function fill() {
      if (d.children.length > 1) return;
      var l = el("dl"), row = function (k, v) { l.appendChild(el("dt", "", T(k))); l.appendChild(el("dd", "", v)); };
      var mob = String(o[O.mob] || "").replace(/[^\d+]/g, ""), of = function (v) { return frag(num(v), " / ", num(o[O.pcs])); };
      row("status", data.meta.status[o[O.st]] || "—");
      row("date", show(o[O.date])); row("appt", show(o[O.appt]));
      if (mob) { var a = el("a", "", mob); a.href = "tel:" + mob; a.dir = "ltr"; row("mobile", a); }
      if (data.meta.branches.length > 1) row("branch", branchName(o[O.br]));
      row("total", num(o[O.net])); row("paid", num(o[O.paid])); row("left", num(left));
      row("measured", of(o[O.mea])); row("cut", of(o[O.cut])); row("sewn", of(o[O.sewn])); row("finished", of(o[O.fin])); row("given", of(o[O.given]));
      var did = {}, who = el("div");
      data.work.forEach(function (w) { if (w[W.order] === o[O.no]) { var k = w[W.kind] + "|" + w[W.emp]; (did[k] = did[k] || { kind: w[W.kind], emp: w[W.emp], q: 0, m: 0, d: w[W.day] }).q += w[W.qty]; did[k].m += w[W.min]; } });
      (data.meta.now || []).forEach(function (w) { if (w[N.order] === o[O.no]) who.appendChild(el("div", "", T("nowWork") + ": " + (T("kinds")[w[N.kind]] || w[N.kind]) + " – " + empName(w[N.emp]) + " ", ltr("×" + P.txt(w[N.qty])), " (" + span((Date.now() - Date.parse(w[N.at])) / 60000) + ")")); });
      KINDS.concat([""]).forEach(function (k) { Object.keys(did).forEach(function (x) { var w = did[x]; if (w.kind === k || (!k && KINDS.indexOf(w.kind) < 0)) who.appendChild(el("div", "", (T("kinds")[w.kind] || w.kind || "—") + ": " + empName(w.emp) + " ", ltr("×" + P.txt(w.q)), " (", show(w.d), w.m ? " · " + span(w.m) : "", ")")); }); });
      if (who.children.length) row("byWho", who);
      if (o[O.sent]) row("readySent", frag(show(o[O.sent]), " ", ltr(String(o[O.sent]).slice(11, 16))));
      if (o[O.items]) row("items", o[O.items]);
      if (o[O.note]) row("notes", o[O.note]);
      d.appendChild(el("div", "in", l, orderActs(o, mob)));
    }
    // an opened order stays open when the page is drawn again
    if (ui.open === o[O.no]) { fill(); d.open = true; }
    d.addEventListener("toggle", function () { if (d.open) { ui.open = o[O.no]; fill(); } else if (ui.open === o[O.no]) ui.open = 0; });
    return d;
  }

  // ---------------------------------------------------------------- changes: a small form, then a request to the owner's PC
  function can() { return data && data.meta.edit === 1; }
  function W2() { return { ok: T("ok"), cancel: T("cancel"), number: T("badNumber") }; }
  function money4(v) { return [{ k: "c", label: T("cash"), type: "num", value: v || "" }, { k: "p", label: T("card"), type: "num" }, { k: "t", label: T("transfer"), type: "num" }, { k: "x", label: T("otherPay"), type: "num" }]; }
  function total(v) { return Math.round((v.c + v.p + v.t + v.x) * 100) / 100; }
  function ask(title, fields, check, k, more, label) {
    P.ask(title, fields, W2(), check, function (v) { P.send(k, Object.assign(more || {}, v), title + " – " + label(v)); });
  }
  function emps(kinds) { return data.meta.emps.filter(function (e) { return !kinds || kinds.indexOf(e[3]) >= 0; }).map(function (e) { return [String(e[0]), e[1]]; }); }
  var KINDS = ["MEASURE", "CUT", "STITCH", "HINGE", "EMBROIDERY", "FINISH", "ARRIVE"];
  // the shop's own WhatsApp words (Wa.cs), with this order's name, number, pieces and money
  function waText(o, code) {
    var t = data.meta.wa[code], pcs = o[O.pcs], rest = Math.max(1, pcs - o[O.given]), n = Math.min(rest, Math.max(1, o[O.sewn] - o[O.given])), line = "";
    if (code === "ready") {
      if (pcs > 1) line = n >= pcs ? "جميع القطع جاهزة (" + pcs + " قطع)" : "عدد القطع الجاهزة: " + n + " من أصل " + pcs + " قطع";
      var cut = t.indexOf("\n\n");
      t = t.indexOf("{ready_pcs}") >= 0 ? t.split("{ready_pcs}").join(line) : !line ? t : cut >= 0 ? t.slice(0, cut) + "\n" + line + t.slice(cut) : t + "\n" + line;
    }
    [["{order}", o[O.no]], ["{pcs}", pcs], ["{amount}", Math.round(owes(o) * 100) / 100], ["{name}", o[O.name] || ""]].forEach(function (x) { t = t.split(x[0]).join(String(x[1])); });
    return t;
  }
  function waLink(mob, text, label, done) {
    var w = el("a", "btn", label);
    w.href = "https://wa.me/" + mob.replace(/^\+|^00/, "").replace(/^0(?=5\d{8}$)/, "966") + (text ? "?text=" + encodeURIComponent(text) : "");
    w.target = "_blank"; w.rel = "noopener noreferrer";
    if (done) w.addEventListener("click", done);
    return w;
  }
  function orderActs(o, mob) {
    var b = el("div", "bar acts"), no = o[O.no], tag = "#" + no, left = owes(o), pcs = o[O.pcs];
    if (mob) {
      var noted = function (code, label) { return can() ? function () { P.send("wa", { o: no, t: code }, label + " " + tag); } : null; }, wa = data.meta.wa;
      b.appendChild(waLink(mob, "", T("aWhats")));
      if (wa && isReady(o)) b.appendChild(waLink(mob, waText(o, "ready"), T("wReady"), noted("ready", T("wReady"))));
      if (wa && left > 0.5 && !o[O.off]) b.appendChild(waLink(mob, waText(o, "due"), T("wDue"), noted("due", T("wDue"))));
    }
    if (!can() || o[O.off]) return b;
    if (left > 0.5) b.appendChild(btn(T("aPay"), "", function () {
      ask(T("aPay") + " " + tag, [{ type: "info", label: T("leftIs", P.txt(left)) }].concat(money4(), [{ k: "d", label: T("discount"), type: "num" }, { k: "n", label: T("note"), type: "text" }]),
        function (v) { var s = total(v) + v.d; return s <= 0 ? T("typeAmount") : s > left + 0.01 ? T("tooMuch", P.txt(left)) : null; },
        "pay", { o: no }, function (v) { return P.txt(total(v)) + (v.d ? " + " + T("discount") + " " + P.txt(v.d) : ""); });
    }));
    if (isOpen(o)) {
      b.appendChild(btn(T("aStep"), "", function () {
        var st = [[2, "measured", O.mea], [3, "cut", O.cut], [4, "sewn", O.sewn], [7, "finished", O.fin]].filter(function (x) { return pcs - o[x[2]] > 0; });
        ask(T("aStep") + " " + tag, [{ k: "s", label: T("step"), type: "select", options: st.map(function (x) { return [String(x[0]), T(x[1]) + " (" + P.txt(pcs - o[x[2]]) + ")"]; }) },
          { k: "q", label: T("pieces"), type: "int", value: st.length ? pcs - o[st[0][2]] : "" }, { k: "e", label: T("who"), type: "select", options: [["", T("noOne")]].concat(emps()) }],
          function (v) { var x = st.filter(function (y) { return String(y[0]) === v.s; })[0]; return !x || v.q <= 0 ? T("typeQty") : v.q > pcs - o[x[2]] ? T("onlyLeft", pcs - o[x[2]]) : null; },
          "step", { o: no }, function (v) { return T(st.filter(function (y) { return String(y[0]) === v.s; })[0][1]) + " ×" + v.q; });
      }));
      b.appendChild(btn(T("aDeliver"), "", function () {
        var rest = pcs - o[O.given];
        ask(T("aDeliver") + " " + tag, [{ k: "q", label: T("pieces"), type: "int", value: rest }].concat(left > 0.5 ? [{ type: "info", label: T("leftIs", P.txt(left)) }].concat(money4(), [{ k: "f", label: T("owesOk"), type: "check" }]) : []),
          function (v) { if (left <= 0.5) return v.q <= 0 ? T("typeQty") : v.q > rest ? T("onlyLeft", rest) : null;
            return v.q <= 0 ? T("typeQty") : v.q > rest ? T("onlyLeft", rest) : total(v) > left + 0.01 ? T("tooMuch", P.txt(left)) : left - total(v) > 0.5 && !v.f ? T("owesNow", P.txt(left - total(v))) : null; },
          "deliver", { o: no }, function (v) { return "×" + v.q + (v.c !== undefined && total(v) > 0 ? " + " + P.txt(total(v)) : ""); });
      }));
    }
    b.appendChild(btn(T("aDue"), "", function () { ask(T("aDue") + " " + tag, [{ k: "d", label: T("appt"), type: "date", value: dayOf(o[O.appt]) }], function (v) { return v.d.length === 10 ? null : T("badNumber"); }, "due", { o: no }, function (v) { return v.d; }); }));
    b.appendChild(btn(T("aCust"), "", function () {
      ask(T("aCust") + " " + tag, [{ k: "name", label: T("custName"), type: "text", value: o[O.name] }, { k: "mob", label: T("mobile"), type: "text", value: o[O.mob] }, { k: "f", label: T("sameMobile"), type: "check" }],
        function (v) { v.mob = P.digits(v.mob); return v.name ? null : T("typeName"); }, "cust", { o: no }, function (v) { return v.name + " " + v.mob; });
    }));
    b.appendChild(btn(T("aNote"), "", function () { ask(T("aNote") + " " + tag, [{ k: "n", label: T("notes"), type: "area" }], function (v) { return v.n ? null : T("typeNote"); }, "note", { o: no }, function (v) { return v.n.slice(0, 40); }); }));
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
  function workerActs(main) {
    if (!can()) return;
    var bar = el("div", "bar"), t = today(), m = t.slice(0, 7), kinds = ["MEASURE", "CUT", "STITCH", "HINGE", "EMBROIDERY", "ARRIVE"];
    var name = function (e) { return (data.meta.emps.filter(function (x) { return String(x[0]) === e; })[0] || ["", e])[1]; };
    var months = [0, -1].map(function (n) { var d = add(add(m + "-01", 0), n * 15); return d.slice(0, 7); }), way = [["Cash", T("cash")], ["Span", T("card")], ["Bank Transfer", T("transfer")]];
    var later = [m]; for (var i = 0; i < 5; i++) later.push(add(later[i] + "-28", 6).slice(0, 7));
    var sel = function (list) { return { k: "e", label: T("worker"), type: "select", options: [["", "—"]].concat(list) }; };
    var good = function (v) { return !v.e ? T("pickWorker") : v.a <= 0 ? T("typeAmount") : null; }, says = function (v) { return name(v.e) + " " + P.txt(v.a); };
    var a = { k: "a", label: T("amount"), type: "num" }, n = { k: "n", label: T("note"), type: "text" }, ym = { k: "ym", label: T("monthOf"), type: "select", options: months.map(function (x) { return [x, x]; }) }, how = { k: "m", label: T("method"), type: "select", options: way };
    bar.appendChild(btn(T("aWork"), "", function () {
      ask(T("aWork"), [sel([].concat.apply([], data.meta.emps.map(function (e) { return (e[4] || [e[3]]).filter(function (k) { return kinds.indexOf(k) >= 0; }).map(function (k) { return [e[0] + ":" + k, e[1] + " – " + T("kinds")[k]]; }); }))),
        { k: "o", label: T("orderNo"), type: "int" }, { k: "q", label: T("pieces"), type: "num" }, { k: "d", label: T("dayDone"), type: "date", value: today(5) }, { k: "s", label: T("season"), type: "select", options: [["", "—"], ["S", T("S")], ["W", T("W")]] }, { k: "fit", label: T("fitting"), type: "check" }],
        function (v) { var p = v.e.split(":"); v.e = p[0]; v.k = p[1] || ""; return !v.e ? T("pickWorker") : !data.orders.some(function (o) { return o[O.no] === v.o; }) ? T("pickOrder") : v.q <= 0 && !v.fit ? T("typeQty") : null; }, "work", {}, function (v) { return name(v.e) + " #" + v.o + " ×" + P.txt(v.q); });
    }));
    bar.appendChild(btn(T("aSal"), "", function () { ask(T("aSal"), [sel(emps()), ym, a, how, n], good, "sal", {}, says); }));
    bar.appendChild(btn(T("aAdv"), "", function () {
      ask(T("aAdv"), [sel(emps()), a, { k: "ym", label: T("firstMonth"), type: "select", options: later.map(function (x) { return [x, x]; }) }, { k: "mo", label: T("months"), type: "int", value: 1 }, how, n],
        function (v) { return good(v) || (v.mo < 1 || v.mo > 24 ? T("badNumber") : null); }, "adv", {}, says);
    }));
    bar.appendChild(btn(T("aBonus"), "", function () { ask(T("aBonus"), [sel(emps()), ym, a, n], good, "bonus", {}, says); }));
    bar.appendChild(btn(T("aDed"), "", function () { ask(T("aDed"), [sel(emps()), ym, a, n], good, "ded", {}, says); }));
    main.appendChild(bar);
  }
  // what was sent and what the shop said
  function strip() {
    var s = $("strip"); s.textContent = "";
    P.queue().forEach(function (x) {
      var said = x.c === "rules" ? T("rules") : (en ? x.en : x.ar) || "";
      var d = el("div", "job " + x.st, el("span", "", x.st === "done" ? "✔ " + (said || T("pDone")) : x.st === "no" ? "✘ " + T("pNo") + ": " + x.label + " – " + said : "… " + x.label + " – " + T(x.st === "wait" ? "pWait" : "pSent")));
      if (x.st === "done" || x.st === "no") { var b = btn("✕", "x", function () { P.drop(x.id); }); b.setAttribute("aria-label", T("close")); d.appendChild(b); }
      s.appendChild(d);
    });
  }
  function installBtn() { var b = $("install"); b.hidden = P.standalone(); b.textContent = T("install"); }
  // Arabic digits and letter forms typed on a phone find the same names
  function plain(s) { return String(s || "").toLowerCase().replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); }).replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim(); }
  function orders(main) {
    var bar = el("div", "bar"), q = el("input"), list = el("div");
    q.type = "search"; q.value = ui.q; q.placeholder = T("search"); q.setAttribute("aria-label", T("search"));
    bar.appendChild(q);
    main.appendChild(bar);
    main.appendChild(chips(["every", "late", "week", "work", "ready", "unpaidChip"], ui.chip, function (k) { ui.chip = k; ui.n = 40; draw(); }));
    main.appendChild(list);
    function fill() {
      var s = plain(ui.q), dig = s.replace(/\D/g, "").replace(/^0/, ""), a = mine(data.orders, O.br);
      if (s) a = a.filter(function (o) { return String(o[O.no]) === s.replace("#", "") || plain(o[O.name]).indexOf(s) >= 0 || (dig.length >= 4 && String(o[O.mob] || "").replace(/\D/g, "").indexOf(dig) >= 0); });
      if (FILTER[ui.chip]) a = a.filter(FILTER[ui.chip]);
      if (ui.chip === "late" || ui.chip === "week") a = a.slice().sort(byDue);
      list.textContent = "";
      if (!a.length) { list.appendChild(el("p", "empty", T("empty"))); return; }
      list.appendChild(el("p", "", T("found", a.length), ui.chip === "unpaidChip" ? frag(" – ", num(sum(a, owes))) : null));
      a.slice(0, ui.n).forEach(function (o) { list.appendChild(orderCard(o)); });
      if (a.length > ui.n) list.appendChild(btn(T("more"), "", function () { ui.n += 60; fill(); }));
    }
    q.oninput = function () { ui.q = q.value; ui.n = 40; fill(); };
    fill();
  }

  // the open orders by delivery day: the late ones, then day by day; a day opens to its orders
  function plan(main) {
    var t = today(), list = mine(data.orders, O.br).filter(isOpen).sort(byDue), groups = [], by = {};
    list.forEach(function (o) {
      var d = dayOf(o[O.appt]), k = d.length !== 10 ? "none" : d < t ? "late" : d;
      if (!by[k]) { by[k] = []; groups.push(k); }
      by[k].push(o);
    });
    groups.sort(function (a, b) { var f = function (k) { return k === "late" ? "0" : k === "none" ? "9" : k; }; return f(a) < f(b) ? -1 : 1; });
    if (!groups.length) { main.appendChild(el("p", "empty", T("nothingDue"))); return; }
    var dow = new Intl.DateTimeFormat(en ? "en-GB" : "ar-SA-u-ca-gregory", { weekday: "long", timeZone: "UTC" });
    groups.forEach(function (k) {
      var a = by[k], d = el("details", "group"), pcs = sum(a, function (o) { return o[O.pcs]; }), part = function (key, i) { return frag(T(key) + " ", num(sum(a, function (o) { return Math.min(o[i], o[O.pcs]); })), " / ", num(pcs)); };
      d.appendChild(el("summary", "", el("b", k === "late" ? "bad" : "", k === "late" ? T("late") : k === "none" ? T("noDate") : frag(k === t ? T("today") + " – " : "", dow.format(new Date(k + "T12:00:00Z")) + " ", show(k))),
        el("span", "e", num(a.length), " " + T("ordersN"), " · ", num(pcs), " " + T("pcs")), el("span", "m", part("cut", O.cut), " · ", part("sewn", O.sewn)), el("span", "e m", a.some(isReady) ? frag(T("ready") + ": ", num(a.filter(isReady).length)) : "")));
      function fill() { if (d.children.length < 2) { var l = el("div", "in"); a.forEach(function (o) { l.appendChild(orderCard(o)); }); d.appendChild(l); } }
      if (ui.group === k) { fill(); d.open = true; }
      d.addEventListener("toggle", function () { if (d.open) { ui.group = k; fill(); } else if (ui.group === k) ui.group = ""; });
      main.appendChild(d);
    });
  }

  function money(main) {
    main.appendChild(chips(["today", "yesterday", "d7", "month", "last"], ui.money, function (k) { ui.money = k; ui.n = 40; draw(); }));
    var a = between(mine(data.pays, P2.br), P2.date, range(ui.money)), s = sums(a);
    main.appendChild(grid([tile(T("recv"), num(s.recv), null, "good"), tile(T("spent"), num(s.spent), null, s.spent > 0 ? "bad" : ""), tile(T("net"), num(s.recv - s.spent), null, s.recv < s.spent ? "bad" : "")]));
    main.appendChild(el("h2", "", T("total")));
    main.appendChild(table([[T("kind")], [T("recv"), 1], [T("spent"), 1]], WAYS.map(function (w) { var f = function (x) { return x[w[1]]; }; return [T(w[0]), num(sum(s.r, f)), num(sum(s.v, f))]; })));
    moneyActs(main);
    main.appendChild(el("h2", "", T("moves")));
    if (!a.length) { main.appendChild(el("p", "empty", T("empty"))); return; }
    main.appendChild(table([[T("date")], [T("kind")], [T("total"), 1], [T("note")]].concat(can() ? [[""]] : []), a.slice(0, ui.n).map(function (x) {
      var way = WAYS.filter(function (w) { return x[w[1]] > 0; }).map(function (w) { return T(w[0]); }).join(" + ");
      return [frag(show(x[P2.date]), " ", ltr(String(x[P2.date]).slice(11, 16))), el("span", "tag " + (x[P2.type] === 1 ? "g" : "r"), T(x[P2.type] === 1 ? "receipt" : "voucher")), num(x[P2.total]),
              frag(x[P2.name], x[P2.order] ? frag(" ", ltr("#" + x[P2.order])) : "", x[P2.note] ? " – " + x[P2.note] : "", way ? " (" + way + ")" : "")].concat(can() ? [cancelBtn(x)] : []);
    })));
    if (a.length > ui.n) main.appendChild(btn(T("more"), "", function () { ui.n += 100; draw(); }));
  }

  function workers(main) {
    var names = {}, br = {}, kinds = [], per = {};
    data.pay.forEach(function (x) { names[x[S.emp]] = x[S.name]; br[x[S.emp]] = x[S.br]; });
    workerActs(main);
    var now = (data.meta.now || []).filter(function (x) { return ui.branch === "" || String(br[x[N.emp]]) === ui.branch; });
    if (now.length) {
      main.appendChild(el("h2", "", T("nowWork")));
      now.forEach(function (x) {
        var at = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(x[N.at]));
        main.appendChild(el("div", "nowjob", el("div", "", el("b", "", empName(x[N.emp])), " – ", ltr("#" + x[N.order]), " ", ltr("×" + P.txt(x[N.qty])),
            el("div", "hint", (T("kinds")[x[N.kind]] || x[N.kind]) + (x[N.season] ? " " + T(x[N.season]) : "") + " · " + T("since") + " " + span((Date.now() - Date.parse(x[N.at])) / 60000) + " (", ltr(at), ")")),
          can() ? btn(T("free"), "", function () { ask(T("freeAsk"), [{ type: "info", label: empName(x[N.emp]) + " – #" + x[N.order] + " ×" + P.txt(x[N.qty]) }], null, "free", { e: x[N.emp], o: x[N.order], k: x[N.kind], s: x[N.season] }, function () { return empName(x[N.emp]) + " #" + x[N.order]; }); }) : null));
      });
    }
    main.appendChild(el("h2", "", T("doneWork")));
    main.appendChild(chips(["today", "yesterday", "d7", "month", "last"], ui.work, function (k) { ui.work = k; draw(); }));
    between(data.work, W.day, range(ui.work)).filter(function (x) { return ui.branch === "" || String(br[x[W.emp]]) === ui.branch; }).forEach(function (x) {
      if (kinds.indexOf(x[W.kind]) < 0) kinds.push(x[W.kind]);
      var e = per[x[W.emp]] = per[x[W.emp]] || {};
      e[x[W.kind]] = (e[x[W.kind]] || 0) + x[W.qty];
    });
    var ids = Object.keys(per), shownWork = between(data.work, W.day, range(ui.work));
    kinds.sort(function (a, b) { return KINDS.indexOf(a) - KINDS.indexOf(b); });
    if (!ids.length) main.appendChild(el("p", "empty", T("empty")));
    else main.appendChild(table([[T("worker")]].concat(kinds.map(function (k) { return [T("kinds")[k] || k || "—", 1]; })),
      ids.map(function (id) { return [names[id] || "#" + id].concat(kinds.map(function (k) { return per[id][k] ? num(per[id][k]) : "—"; })); }),
      [T("total")].concat(kinds.map(function (k) { return num(sum(ids, function (id) { return per[id][k] || 0; })); }))));
    if (ids.length) { main.appendChild(el("h2", "", T("log"))); main.appendChild(el("p", "hint", T("logHint"))); }
    ids.forEach(function (id) {
      var a = shownWork.filter(function (x) { return String(x[W.emp]) === id; }), d = el("details"), n = 100;
      d.appendChild(el("summary", "", el("span", "", names[id] || "#" + id), el("b", "e", num(sum(a, function (x) { return x[W.qty]; }))),
        el("span", "m", seasons(a)), el("span", "e m", sum(a, function (x) { return x[W.min]; }) ? T("took") + ": " + span(sum(a, function (x) { return x[W.min]; })) : "")));
      function fill() {
        if (d.children.length > 1) d.lastChild.remove();
        var box = el("div", "in", table([[T("date")], [T("order")], [T("step")], [T("pieces"), 1], [T("season")], [T("took")]], a.slice(0, n).map(function (x) { return [show(x[W.day]), ltr("#" + x[W.order]), T("kinds")[x[W.kind]] || x[W.kind] || "—", num(x[W.qty]), x[W.season] ? T(x[W.season]) : "—", x[W.min] ? span(x[W.min]) : "—"]; })));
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
    main.appendChild(table([[T("worker")]].concat(cols.map(function (c) { return [T(c[0]), 1]; })),
      p.map(function (x) { return [x[S.name] + (x[S.guess] ? " *" : "")].concat(cols.map(function (c) { return num(x[c[1]]); })); }),
      [T("total")].concat(cols.map(function (c) { return num(sum(p, function (x) { return x[c[1]]; })); }))));
    if (p.some(function (x) { return x[S.guess]; })) main.appendChild(el("p", "empty", T("guessed")));
  }
  var SCREENS = { home: home, orders: orders, plan: plan, money: money, workers: workers };

  // ---------------------------------------------------------------- drawing
  function freshLine() {
    var f = $("fresh"), m = data && data.at ? Math.max(0, Math.round((Date.now() - Date.parse(data.at)) / 60000)) : -1, old = m > 30;
    var ago = m < 2 ? T("now") : m < 90 ? T("min", m) : m < 2880 ? T("hour", Math.round(m / 60)) : T("day", Math.round(m / 1440));
    f.textContent = (m >= 0 ? T("fresh") + ago + (old ? T("oldNote") : "") + (failed ? " · " : "") : "") + failed;
    f.className = old || failed ? "old" : "";
  }
  function words() {
    document.documentElement.lang = en ? "en" : "ar";
    document.documentElement.dir = en ? "ltr" : "rtl";
    document.querySelectorAll("[data-t]").forEach(function (e) { e.textContent = T(e.getAttribute("data-t")); });
    document.querySelectorAll(".lang").forEach(function (e) { e.textContent = T("other"); });
  }
  function draw() {
    words();
    if ($("app").hidden) return;
    freshLine(); strip(); installBtn();
    $("shop").textContent = data ? data.meta.shop : T("title");
    var sel = $("branch"), tabs = $("tabs"), main = $("main");
    sel.hidden = !data || data.meta.branches.length < 2;
    sel.setAttribute("aria-label", T("branch"));
    sel.textContent = "";
    if (data) [["", T("all")]].concat(data.meta.branches).forEach(function (b) { var o = el("option", "", b[1]); o.value = String(b[0]); sel.appendChild(o); });
    sel.value = ui.branch;
    tabs.textContent = "";
    Object.keys(SCREENS).forEach(function (k) { var b = btn(T(k), "", function () { go(k); }); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(ui.tab === k)); tabs.appendChild(b); });
    main.textContent = "";
    if (!data) main.appendChild(el("p", "empty", failed || T("wait")));
    else SCREENS[ui.tab](main);
  }
  function login(msg) {
    $("app").hidden = true; $("main").textContent = ""; $("login").hidden = false;
    words();
    $("lerr").hidden = !msg; $("lerr").textContent = msg || "";
    $("lform").hidden = $("lhint").hidden = !P.cfg;
    if (P.cfg) { $("lname").value = P.cfg.email; $("lpw").focus(); }
  }
  function enter() { $("login").hidden = true; $("app").hidden = false; draw(); load(); P.flush(true); }

  // ---------------------------------------------------------------- start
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
  document.querySelectorAll(".lang").forEach(function (b) { b.onclick = function () { en = !en; P.keep("lang", en ? "en" : "ar"); if ($("app").hidden) login(P.cfg ? "" : T("badLink")); else draw(); }; });
  $("branch").onchange = function () { ui.branch = this.value; ui.n = 40; draw(); };
  $("reload").onclick = function () { load(); P.flush(true); };
  $("install").onclick = function () { var w = P.install(); if (w) { $("fresh").textContent = T(w); $("fresh").className = "old"; window.scrollTo(0, 0); } };
  $("out").onclick = function () { signOut(); };
  if (!P.readLink()) login(T("badLink"));
  else if (P.signedIn()) enter();
  else login();
  // while the page is looked at: every minute; someone reading an opened order or typing is not disturbed
  function reading() { return P.asking() || document.querySelector("details[open]") || (document.activeElement && document.activeElement.type === "search"); }
  setInterval(function () { if ($("app").hidden || document.hidden) return; if (reading()) freshLine(); else load(); }, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !$("app").hidden && !reading()) load(); });
})();
