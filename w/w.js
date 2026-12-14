/* Active – a worker's own app: he types the order number and the pieces he made; the owner's PC checks it with Active's rules and saves it.
   He sees the pieces left per order (numbers only), his own work and – when the owner allows it – his own pay.
   The link: /w/#w=base64url("W1|project|apiKey|account") – the part after # never goes to a server. */
(function () {
  "use strict";
  var P = window.ActivePhone({ ns: "wrk", par: "w", mark: "W1", src: "wrk", mine: ["me", "open", "seen", "kind"], onQueue: function (finished) { strip(); if (me) { left(); going(); todo(); } if (finished) load(); }, onOut: function () { out(); }, onInstall: function () { installBtn(); } });
  var $ = P.$, el = P.el, frag = P.frag, ltr = P.ltr, btn = P.btn, num = P.num, show = P.show;

  // ---------------------------------------------------------------- words
  var NAMES = { en: "English", ar: "العربية", ur: "اردو", hi: "हिन्दी" };
  var WORDS = {
    en: {
      title: "My work", pin: "PIN (6 digits)", enter: "Open", wrong: "Wrong PIN.", many: "Too many tries. Wait a little, then try again.", stopped: "This link was stopped. Ask the shop for a new one.", offline: "No internet", bad: "The link is not complete. Open the whole link the shop sent you.",
      no: "Order number", qty: "Pieces", day: "Day of the work", fit: "Fitting piece finished too", save: "Save", anyway: "Send anyway", leftIs: "Left on this order: {n}", none: "This order is not in the open list.", over: "Only {n} left on this order.", typeNo: "Type the order number.", typeQty: "Type the pieces (a half is 0.5).",
      wait: "waiting for internet", sent: "sent, the shop has not answered yet", done: "Saved", not: "Not saved", today: "Today", empty: "Nothing yet.", undo: "Take off", undoAsk: "Take off a wrong entry", ok: "Take off", back: "Back", days: "Last days", months: "By month", month: "Month", orders: "Orders", alts: "Alterations", pay: "My pay",
      install: "Install the app", ios: "Press Share in Safari, then “Add to Home Screen”.", menu: "In the browser's menu (⋮) choose “Install app” or “Add to Home screen”.", reload: "Refresh", out: "Sign out", fresh: "From the shop: {t}", old: "From the shop: {t} – the shop's PC may be off", number: "Type a correct number.", pcs: "pcs",
      start: "Start work", going: "My work in progress", finish: "Finished", give: "Give back", since: "since {n}", took: "Time", what1: "Which work?", pick: "Choose summer or winter.", S: "Summer", W: "Winter", fresh1: "new", inWork: "with others: {n}", already: "You have this order in progress.", bellOn: "Sound: on", bellOff: "Sound: off", u: ["min", "h", "d"],
      todo: "Work for me", noTodo: "No open work.", late: "late", notCut: "not cut yet", more: "Show more", had: "My work on this order: {n}", scan: "Scan the barcode", aim: "Hold the paper's barcode in front of the camera.", noCam: "The camera did not open. Allow it, or type the number.", notNo: "This is not an order's barcode.", entries: "Payments, bonuses, deductions", day0: "Date", what: "For", sum: "Amount",
      money: { PAID: "Paid", BONUS: "Bonus", DED: "Deduction", ADV: "Advance", ADVBACK: "Advance paid back" },
      kinds: { CUT: "Cutting", STITCH: "Stitching", HINGE: "Buttons", MEASURE: "Measuring", EMBROIDERY: "Embroidery", ARRIVE: "Arrived at the workshop" },
      payRows: ["Work", "Salary", "Extra pieces", "Bonus", "Deduction", "Absence", "Advance part", "Net", "Paid", "Left", "Advance left"],
      codes: { season: "Choose summer or winter.", sleft: "Only {n} left of this season.", off: "This link was stopped.", order: "Order not found or cancelled.", left: "Only {n} left on this order.", qty: "The pieces are not right.", day: "That day is not allowed.", fit: "No fitting piece is open on this order.", kind: "Your kind of work is not chosen. Tell the shop.", old: "Too old. Tell the shop.", gone: "This work was not found.", rules: "The shop's settings are not ready. Tell the shop.", error: "Something went wrong. Tell the shop." }
    },
    ar: {
      title: "عملي", pin: "الرقم السري (6 أرقام)", enter: "دخول", wrong: "الرقم السري غير صحيح.", many: "محاولات كثيرة. انتظر قليلاً ثم حاول.", stopped: "هذا الرابط موقوف. اطلب رابطاً جديداً من المحل.", offline: "لا يوجد إنترنت", bad: "الرابط ناقص. افتح الرابط كاملاً كما أرسله المحل.",
      no: "رقم الطلب", qty: "عدد القطع", day: "يوم العمل", fit: "البروفة جاهزة أيضاً", save: "حفظ", anyway: "أرسل على أي حال", leftIs: "المتبقي في هذا الطلب: {n}", none: "هذا الطلب ليس في القائمة المفتوحة.", over: "المتبقي في هذا الطلب {n} فقط.", typeNo: "اكتب رقم الطلب.", typeQty: "اكتب عدد القطع (النصف 0.5).",
      wait: "بانتظار الإنترنت", sent: "أُرسل، والمحل لم يرد بعد", done: "تم الحفظ", not: "لم يُحفظ", today: "اليوم", empty: "لا يوجد شيء بعد.", undo: "حذف", undoAsk: "حذف إدخال خاطئ", ok: "حذف", back: "رجوع", days: "الأيام الأخيرة", months: "حسب الشهر", month: "الشهر", orders: "الطلبات", alts: "التعديلات", pay: "راتبي",
      install: "تثبيت التطبيق", ios: "اضغط زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».", menu: "من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».", reload: "تحديث", out: "خروج", fresh: "من المحل: {t}", old: "من المحل: {t} – قد يكون جهاز المحل مغلقاً", number: "اكتب رقماً صحيحاً.", pcs: "قطعة",
      start: "ابدأ العمل", going: "عملي الجاري", finish: "انتهيت", give: "إرجاع", since: "منذ {n}", took: "الوقت", what1: "أي عمل؟", pick: "اختر صيفي أو شتوي.", S: "صيفي", W: "شتوي", fresh1: "جديد", inWork: "عند غيري: {n}", already: "هذا الطلب عندك في العمل الجاري.", bellOn: "الصوت: يعمل", bellOff: "الصوت: مغلق", u: ["د", "س", "يوم"],
      todo: "العمل المطلوب مني", noTodo: "لا يوجد عمل مفتوح.", late: "متأخر", notCut: "لم يُقص بعد", more: "عرض المزيد", had: "عملي في هذا الطلب: {n}", scan: "مسح الباركود", aim: "ضع باركود الورقة أمام الكاميرا.", noCam: "لم تفتح الكاميرا. اسمح بها أو اكتب الرقم.", notNo: "هذا ليس باركود طلب.", entries: "الدفعات والمكافآت والخصومات", day0: "التاريخ", what: "البيان", sum: "المبلغ",
      money: { PAID: "مدفوع", BONUS: "مكافأة", DED: "خصم", ADV: "سلفة", ADVBACK: "سداد سلفة" },
      kinds: { CUT: "قص", STITCH: "خياطة", HINGE: "زرار", MEASURE: "مقاس", EMBROIDERY: "تطريز", ARRIVE: "وصل الورشة" },
      payRows: ["قيمة العمل", "الراتب", "القطع الزائدة", "مكافأة", "خصم", "غياب", "قسط السلفة", "الصافي", "المدفوع", "الباقي", "باقي السلفة"],
      codes: { season: "اختر صيفي أو شتوي.", sleft: "المتبقي من هذا الموسم {n} فقط.", off: "هذا الرابط موقوف.", order: "الطلب غير موجود أو ملغي.", left: "المتبقي في هذا الطلب {n} فقط.", qty: "عدد القطع غير صحيح.", day: "هذا اليوم غير مسموح.", fit: "لا توجد بروفة مطلوبة لهذا الطلب.", kind: "لم يُحدد نوع عملك. كلّم المحل.", old: "قديم. كلّم المحل.", gone: "لم يُعثر على هذا العمل.", rules: "إعدادات المحل غير جاهزة. كلّم المحل.", error: "حدث خطأ. كلّم المحل." }
    },
    ur: {
      title: "میرا کام", pin: "PIN (6 ہندسے)", enter: "کھولیں", wrong: "PIN غلط ہے۔", many: "بہت زیادہ کوششیں۔ تھوڑا انتظار کریں، پھر کوشش کریں۔", stopped: "یہ لنک بند ہے۔ دکان سے نیا لنک لیں۔", offline: "انٹرنیٹ نہیں ہے", bad: "لنک پورا نہیں ہے۔ دکان کا بھیجا ہوا پورا لنک کھولیں۔",
      no: "آرڈر نمبر", qty: "تعداد", day: "کام کا دن", fit: "ٹرائی والا پیس بھی تیار", save: "محفوظ کریں", anyway: "پھر بھی بھیجیں", leftIs: "اس آرڈر میں باقی: {n}", none: "یہ آرڈر کھلی فہرست میں نہیں ہے۔", over: "اس آرڈر میں صرف {n} باقی ہیں۔", typeNo: "آرڈر نمبر لکھیں۔", typeQty: "تعداد لکھیں (آدھا = 0.5)۔",
      wait: "انٹرنیٹ کا انتظار", sent: "بھیج دیا، دکان کا جواب ابھی نہیں آیا", done: "محفوظ ہو گیا", not: "محفوظ نہیں ہوا", today: "آج", empty: "ابھی کچھ نہیں۔", undo: "ہٹائیں", undoAsk: "غلط اندراج ہٹائیں", ok: "ہٹائیں", back: "واپس", days: "پچھلے دن", months: "مہینے کے حساب سے", month: "مہینہ", orders: "آرڈر", alts: "آلٹریشن", pay: "میری تنخواہ",
      install: "ایپ انسٹال کریں", ios: "Safari میں Share دبائیں، پھر “Add to Home Screen”۔", menu: "براؤزر کے مینو (⋮) میں “Install app” یا “Add to Home screen” چنیں۔", reload: "تازہ کریں", out: "باہر نکلیں", fresh: "دکان سے: {t}", old: "دکان سے: {t} – شاید دکان کا کمپیوٹر بند ہے", number: "صحیح نمبر لکھیں۔", pcs: "پیس",
      start: "کام شروع کریں", going: "میرا جاری کام", finish: "مکمل", give: "واپس کریں", since: "{n} سے", took: "وقت", what1: "کون سا کام؟", pick: "گرمی یا سردی والا چنیں۔", S: "گرمی", W: "سردی", fresh1: "نیا", inWork: "دوسروں کے پاس: {n}", already: "یہ آرڈر آپ کے جاری کام میں ہے۔", bellOn: "آواز: چالو", bellOff: "آواز: بند", u: ["منٹ", "گھنٹے", "دن"],
      todo: "میرے لیے کام", noTodo: "کوئی کھلا کام نہیں۔", late: "لیٹ", notCut: "ابھی کٹا نہیں", more: "اور دکھائیں", had: "اس آرڈر میں میرا کام: {n}", scan: "بارکوڈ سکین کریں", aim: "کاغذ کا بارکوڈ کیمرے کے سامنے رکھیں۔", noCam: "کیمرہ نہیں کھلا۔ اجازت دیں یا نمبر لکھیں۔", notNo: "یہ آرڈر کا بارکوڈ نہیں ہے۔", entries: "ادائیگی، انعام، کٹوتی", day0: "تاریخ", what: "تفصیل", sum: "رقم",
      money: { PAID: "ادا شدہ", BONUS: "انعام", DED: "کٹوتی", ADV: "ایڈوانس", ADVBACK: "ایڈوانس واپس" },
      kinds: { CUT: "کٹائی", STITCH: "سلائی", HINGE: "بٹن", MEASURE: "ناپ", EMBROIDERY: "کڑھائی", ARRIVE: "ورکشاپ پہنچا" },
      payRows: ["کام", "تنخواہ", "زیادہ پیس", "انعام", "کٹوتی", "غیر حاضری", "ایڈوانس کی قسط", "کل", "ادا شدہ", "باقی", "باقی ایڈوانس"],
      codes: { season: "گرمی یا سردی والا چنیں۔", sleft: "اس موسم کے صرف {n} باقی ہیں۔", off: "یہ لنک بند ہے۔", order: "آرڈر نہیں ملا یا منسوخ ہے۔", left: "اس آرڈر میں صرف {n} باقی ہیں۔", qty: "تعداد صحیح نہیں۔", day: "اس دن کی اجازت نہیں۔", fit: "اس آرڈر میں ٹرائی والا پیس نہیں ہے۔", kind: "آپ کا کام نہیں چنا گیا۔ دکان کو بتائیں۔", old: "پرانا ہے۔ دکان کو بتائیں۔", gone: "یہ کام نہیں ملا۔", rules: "دکان کی سیٹنگ تیار نہیں۔ دکان کو بتائیں۔", error: "کچھ غلط ہوا۔ دکان کو بتائیں۔" }
    },
    hi: {
      title: "मेरा काम", pin: "PIN (6 अंक)", enter: "खोलें", wrong: "PIN गलत है।", many: "बहुत ज़्यादा कोशिशें। थोड़ा रुकें, फिर कोशिश करें।", stopped: "यह लिंक बंद है। दुकान से नया लिंक लें।", offline: "इंटरनेट नहीं है", bad: "लिंक पूरा नहीं है। दुकान का भेजा पूरा लिंक खोलें।",
      no: "ऑर्डर नंबर", qty: "पीस", day: "काम का दिन", fit: "ट्रायल वाला पीस भी तैयार", save: "सेव करें", anyway: "फिर भी भेजें", leftIs: "इस ऑर्डर में बाकी: {n}", none: "यह ऑर्डर खुली लिस्ट में नहीं है।", over: "इस ऑर्डर में सिर्फ {n} बाकी हैं।", typeNo: "ऑर्डर नंबर लिखें।", typeQty: "पीस लिखें (आधा = 0.5)।",
      wait: "इंटरनेट का इंतज़ार", sent: "भेज दिया, दुकान का जवाब अभी नहीं आया", done: "सेव हो गया", not: "सेव नहीं हुआ", today: "आज", empty: "अभी कुछ नहीं।", undo: "हटाएँ", undoAsk: "गलत एंट्री हटाएँ", ok: "हटाएँ", back: "वापस", days: "पिछले दिन", months: "महीने के हिसाब से", month: "महीना", orders: "ऑर्डर", alts: "अल्टरेशन", pay: "मेरी तनख्वाह",
      install: "ऐप इंस्टॉल करें", ios: "Safari में Share दबाएँ, फिर “Add to Home Screen”।", menu: "ब्राउज़र के मेन्यू (⋮) में “Install app” या “Add to Home screen” चुनें।", reload: "ताज़ा करें", out: "बाहर निकलें", fresh: "दुकान से: {t}", old: "दुकान से: {t} – शायद दुकान का कंप्यूटर बंद है", number: "सही नंबर लिखें।", pcs: "पीस",
      start: "काम शुरू करें", going: "मेरा चालू काम", finish: "पूरा हुआ", give: "वापस करें", since: "{n} से", took: "समय", what1: "कौन सा काम?", pick: "गर्मी या सर्दी वाला चुनें।", S: "गर्मी", W: "सर्दी", fresh1: "नया", inWork: "दूसरों के पास: {n}", already: "यह ऑर्डर आपके चालू काम में है।", bellOn: "आवाज़: चालू", bellOff: "आवाज़: बंद", u: ["मिनट", "घंटे", "दिन"],
      todo: "मेरे लिए काम", noTodo: "कोई खुला काम नहीं।", late: "लेट", notCut: "अभी कटा नहीं", more: "और दिखाएँ", had: "इस ऑर्डर में मेरा काम: {n}", scan: "बारकोड स्कैन करें", aim: "कागज़ का बारकोड कैमरे के सामने रखें।", noCam: "कैमरा नहीं खुला। इजाज़त दें या नंबर लिखें।", notNo: "यह ऑर्डर का बारकोड नहीं है।", entries: "भुगतान, बोनस, कटौती", day0: "तारीख", what: "विवरण", sum: "रकम",
      money: { PAID: "दिया गया", BONUS: "बोनस", DED: "कटौती", ADV: "एडवांस", ADVBACK: "एडवांस वापस" },
      kinds: { CUT: "कटाई", STITCH: "सिलाई", HINGE: "बटन", MEASURE: "नाप", EMBROIDERY: "कढ़ाई", ARRIVE: "वर्कशॉप पहुँचा" },
      payRows: ["काम", "तनख्वाह", "ज़्यादा पीस", "बोनस", "कटौती", "गैरहाज़िरी", "एडवांस की किस्त", "कुल", "दिया गया", "बाकी", "बाकी एडवांस"],
      codes: { season: "गर्मी या सर्दी वाला चुनें।", sleft: "इस मौसम के सिर्फ {n} बाकी हैं।", off: "यह लिंक बंद है।", order: "ऑर्डर नहीं मिला या कैंसिल है।", left: "इस ऑर्डर में सिर्फ {n} बाकी हैं।", qty: "पीस सही नहीं हैं।", day: "इस दिन की इजाज़त नहीं।", fit: "इस ऑर्डर में ट्रायल वाला पीस नहीं है।", kind: "आपका काम चुना नहीं गया। दुकान को बताएँ।", old: "पुराना है। दुकान को बताएँ।", gone: "यह काम नहीं मिला।", rules: "दुकान की सेटिंग तैयार नहीं। दुकान को बताएँ।", error: "कुछ गलत हुआ। दुकान को बताएँ।" }
    }
  };
  var lang = P.kept("lang") || (navigator.language || "en").slice(0, 2).toLowerCase();
  if (!WORDS[lang]) lang = "en";
  function T(k, n) { var s = WORDS[lang][k]; return n === undefined ? s : s.replace("{n}", n).replace("{t}", n); }
  function said(x) { return ((x.c && WORDS[lang].codes[x.c]) || x.en || WORDS[lang].codes.error).replace("{n}", P.txt(x.n)); }

  // ---------------------------------------------------------------- the shop's numbers (kept, so the app also opens without internet)
  var me = null, open = null, at = "", loading = false, offline = false;
  var LEFT = { CUT: 1, STITCH: 2, HINGE: 4, MEASURE: 6, ARRIVE: 8, EMBROIDERY: 13 }, FIT = 10, FITCUT = 11, FITDONE = 12, DUE = 15, HELD = 16, SEAS = 17;   // WorkLink.OrderRows + WorkerApps.OpenRows
  var START = ["CUT", "STITCH", "HINGE", "EMBROIDERY"];   // WorkNow.CanStart
  function kind() { var k = P.kept("kind"); return me.kinds.indexOf(k) >= 0 ? k : me.kinds[0]; }   // which of his kinds of work he is looking at
  function stats() { return me.stats[kind()] || { months: [], work: [] }; }
  function kept() {
    try { var m = JSON.parse(P.kept("me") || "null"); if (m && m.v.kinds) { me = m.v; at = m.at; } open = JSON.parse(P.kept("open") || "null"); } catch (e) { me = open = null; }
  }
  async function load() {
    if (loading || !P.signedIn()) return;
    loading = true;
    try {
      if (!P.uid()) { out(); loading = false; return; }
      var d = await P.doc("wrk/" + P.uid()), w = await P.doc("wrkall/open").catch(function (e) { if (e.code === 404) return { v: "[]" }; throw e; });
      me = JSON.parse(d.v); open = JSON.parse(w.v); news(); at = (w.at || "") > (d.at || "") ? w.at : d.at;
      P.keep("me", JSON.stringify({ v: me, at: at })); P.keep("open", JSON.stringify(open));
      offline = false;
    } catch (e) {
      if (e.code === 401) { loading = false; out(); return; }
      if (e.code === 403 || e.code === 404) { loading = false; out(T("stopped")); return; }
      offline = true;
    }
    loading = false;
    draw();
  }
  function day() { return P.today(5); }   // the shop's day runs 05:00 → 05:00
  function hasDay() { return me && (kind() === "HINGE" || kind() === "EMBROIDERY"); }
  function orderRow(no) { return (open || []).filter(function (r) { return r[0] === no; })[0]; }
  function sentQ(no, ks) { return P.sum(P.queue().filter(function (x) { return ks.indexOf(x.k) >= 0 && x.v.o === no && x.v.k === kind() && (x.st === "wait" || x.st === "sent"); }), function (x) { return x.v.q; }); }
  function mineNow(no) { return P.sum(me.now.filter(function (n) { return n[0] === no && n[1] === kind(); }), function (n) { return n[3]; }); }
  function others(r) { return Math.max(0, ((r[HELD] || {})[kind()] || 0) - mineNow(r[0])); }
  // pieces he may enter; freeOf: without the ones he has started himself
  function leftOf(r) { return Math.max(0, r[LEFT[kind()]] - others(r) - sentQ(r[0], ["add"])); }
  function freeOf(r) { return Math.max(0, leftOf(r) - mineNow(r[0]) - sentQ(r[0], ["start"])); }
  // an order of both seasons: what is left of each (cutting and stitching only)
  function seasons(r) {
    var x = r && r[SEAS], i = kind() === "CUT" ? 2 : kind() === "STITCH" ? 4 : 0;
    return !x || !i || !(x[0] > 0 && x[1] > 0) || Math.abs(x[0] + x[1] - r[3]) > 0.01 ? null : { S: Math.max(0, x[0] - x[i]), W: Math.max(0, x[1] - x[i + 1]) };
  }
  function seasonTag(r) {   // the season; of both: what is left of each, where that is known
    var x = r[SEAS], l = seasons(r);
    return !x ? "" : ["S", "W"].filter(function (k, i) { return l ? l[k] > 0 : x[i] > 0; }).map(function (k) { return T(k) + (l && l.S > 0 && l.W > 0 ? " " + P.txt(l[k]) : ""); }).join(" · ");
  }
  function span(min) {   // 45 min | 2:15 h | 1 d 3 h
    min = Math.max(0, Math.round(min)); var u = WORDS[lang].u, h = Math.floor(min / 60);
    return min < 60 ? min + " " + u[0] : h < 24 ? h + ":" + ("0" + min % 60).slice(-2) + " " + u[1] : Math.floor(h / 24) + " " + u[2] + (h % 24 ? " " + h % 24 + " " + u[1] : "");
  }

  // ---------------------------------------------------------------- adding work
  var sure = "";   // what was asked about once ("not in the list", "more than left"): the second press sends it
  function typed() { return { no: P.value($("no").value), q: P.value($("qty").value) }; }
  function left() {
    var l = $("left"), t = typed(), r = t.no > 0 ? orderRow(t.no) : null, can = r && !!r[FIT] && (kind() === "CUT" ? !r[FITCUT] && !r[FITDONE] : kind() === "STITCH" && !r[FITDONE]);
    l.className = !r ? "" : leftOf(r) > 0 ? "ok" : "bad";
    l.textContent = r ? T("leftIs", P.txt(leftOf(r))) + (others(r) ? " · " + T("inWork", P.txt(others(r))) : "") + (mineNow(t.no) ? " · " + T("already") : "") : t.no > 0 && open && String(t.no).length >= 3 ? T("none") : "";
    var did = me && t.no > 0 ? stats().work.filter(function (w) { return w[1] === t.no; }) : [], h = $("had");
    h.textContent = "";
    if (did.length) { var s = T("had").split("{n}"); h.appendChild(frag(s[0])); did.slice(0, 5).forEach(function (w, i) { h.appendChild(frag(i ? " · " : "", show(w[0]), " ", ltr("×" + P.txt(w[2])))); }); h.appendChild(frag(s[1])); }
    var se = seasons(r), sb = $("season");
    sb.hidden = !se; if (!se) season = ""; else if (se.S <= 0 !== se.W <= 0) season = se.S > 0 ? "S" : "W";   // only one of them is left
    sb.textContent = "";
    if (se) ["S", "W"].forEach(function (k) { var b = btn(T(k) + " (" + P.txt(se[k]) + ")", "chip", function () { season = k; left(); }); b.setAttribute("aria-pressed", String(season === k)); b.disabled = se[k] <= 0; sb.appendChild(b); });
    $("start").hidden = !me || START.indexOf(kind()) < 0;
    $("fitbox").hidden = !can; if (!can) $("fit").checked = false;
    $("save").textContent = sure && sure === t.no + "/" + t.q ? T("anyway") : T("save");
  }
  function bad(text) { var l = $("left"); l.className = "bad"; l.textContent = text; }
  var season = "";
  function add(e) { e.preventDefault(); enterWork(false); }
  function enterWork(start) {
    var t = typed(), r = orderRow(t.no), fit = !start && $("fit").checked, key = t.no + "/" + t.q, may = r ? (start ? freeOf(r) : leftOf(r)) : 0;
    if (!(t.no > 0) || t.no % 1) { bad(T("typeNo")); $("no").focus(); return; }
    if (!(t.q > 0 || (fit && t.q === 0)) || t.q * 2 % 1 || t.q > 1000) { bad(T("typeQty")); $("qty").focus(); return; }
    if (r && seasons(r) && !season && t.q > 0) { bad(T("pick")); return; }
    if (start && r && t.q > may) { bad(T("over", P.txt(may))); return; }
    if (sure !== key && (!r || t.q > may)) { sure = key; left(); bad(r ? T("over", P.txt(may)) : T("none")); return; }
    sure = "";
    var v = { o: t.no, q: t.q, k: kind(), s: season, t: Date.now() };
    if (fit) v.fit = 1;
    if (!start && hasDay() && $("day").value) v.d = $("day").value;
    P.send(start ? "start" : "add", v, (start ? T("start") + " " : "") + "#" + t.no + " ×" + P.txt(t.q) + (fit ? " + " + T("fit") : ""));
    $("no").value = ""; $("qty").value = "1"; $("fit").checked = false; season = "";
    left(); todo(); if (start) window.scrollTo(0, 0); else $("no").focus();
  }
  // whole pieces; below one: a half (two workers on one piece)
  function step(n) { var q = typed().q; q = isNaN(q) || !q ? 1 : n < 0 ? (q <= 1 ? 0.5 : q - 1) : q < 1 ? 1 : q + 1; $("qty").value = P.txt(q).replace(/,/g, ""); sure = ""; left(); }
  function undo(d, no, q) {
    P.ask(T("undoAsk"), [{ type: "info", label: frag(ltr("#" + no), " – ", show(d)) }, { k: "q", label: T("qty"), type: "num", value: q }], { ok: T("ok"), cancel: T("back"), number: T("number") },
      function (v) { return v.q <= 0 || v.q > q || v.q * 2 % 1 ? T("number") : null; },
      function (v) { P.send("undo", { o: no, q: v.q, d: d, k: kind() }, T("undo") + " #" + no + " ×" + P.txt(v.q)); });
  }

  // ---------------------------------------------------------------- "work for me": the open orders with pieces left for his kind, the first to deliver first
  var shown = 8;
  function choose(no) { delete fresh[kind() + no]; $("no").value = String(no); $("qty").value = "1"; sure = season = ""; left(); $("add").scrollIntoView(); }
  function todo() {
    var box = $("todo"); box.textContent = ""; box.hidden = !me || !open;
    if (box.hidden) return;
    var now = day(), list = open.map(function (r) {
      var n = freeOf(r), can = ready(r, kind(), n);
      return { no: r[0], n: can || n, wait: !can, d: P.dayOf(r[DUE]), s: seasonTag(r), fresh: fresh[kind() + r[0]] };
    }).filter(function (x) { return x.n > 0; }).sort(function (a, b) { return a.wait - b.wait || (a.d || "9").localeCompare(b.d || "9") || a.no - b.no; });
    box.appendChild(el("h2", "", T("todo"), " ", el("span", "m", ltr("(" + list.length + ")"))));
    if (!list.length) box.appendChild(el("p", "m", T("noTodo")));
    list.slice(0, shown).forEach(function (x) {
      var late = x.d.length === 10 && x.d < now, b = btn(null, "item", function () { choose(x.no); });
      b.appendChild(el("b", "", ltr("#" + x.no)));
      b.appendChild(el("span", "", num(x.n), " " + T("pcs"), x.s ? el("small", "m", " " + x.s) : null, x.fresh ? el("span", "tag new", T("fresh1")) : null, x.wait ? el("span", "tag", T("notCut")) : null));
      b.appendChild(el("span", late ? "due late" : "due", x.d.length === 10 ? show(x.d) : "", late ? " " + T("late") : null));
      box.appendChild(b);
    });
    if (list.length > shown) box.appendChild(btn(T("more"), "", function () { shown += 20; todo(); }));
  }
  function ready(r, k, n) { return k === "STITCH" ? Math.min(n, Math.max(0, n - r[LEFT.CUT])) : n; }   // only what is cut can be stitched

  // ---------------------------------------------------------------- new work: a sound, and the word "new" in the list
  var fresh = {}, ac = null;
  function bell() { return P.kept("bell") !== "0"; }
  function news() {
    var now = [], had = null;
    me.kinds.forEach(function (k) { open.forEach(function (r) { if (ready(r, k, r[LEFT[k]] - ((r[HELD] || {})[k] || 0)) > 0) now.push(k + r[0]); }); });
    try { had = JSON.parse(P.kept("seen") || "null"); } catch (e) { }
    P.keep("seen", JSON.stringify(now));
    if (!had) return;   // the first time everything is new
    var mark = {}, n = 0; had.forEach(function (x) { mark[x] = 1; });
    now.forEach(function (x) { if (!mark[x]) { fresh[x] = 1; n++; } });
    if (n && bell()) ring();
  }
  // a browser lets a page make a sound only after the first touch
  function wake() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch (e) { } }
  function ring() {
    if (navigator.vibrate) try { navigator.vibrate([120, 80, 120]); } catch (e) { }
    P.rang = (P.rang || 0) + 1;
    if (!ac) return;
    [0, 0.22, 0.44].forEach(function (d, i) {
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d;
      o.frequency.value = [660, 880, 1100][i]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.21);
    });
  }

  // ---------------------------------------------------------------- started and not finished yet
  function going() {
    var box = $("going"), list = me ? me.now : [];
    box.textContent = ""; box.hidden = !list.length;
    if (box.hidden) return;
    box.appendChild(el("h2", "", T("going")));
    list.forEach(function (n) {
      var busy = P.queue().some(function (x) { return (x.k === "drop" || x.k === "add") && x.v.o === n[0] && x.v.k === n[1] && x.v.s === n[2] && (x.st === "wait" || x.st === "sent"); });
      var about = frag(ltr("#" + n[0]), " – ", num(n[3]), " " + T("pcs"), n[2] ? " – " + T(n[2]) : "");
      var a = btn(T("finish"), "done", function () { finish(n); }), b = btn(T("give"), "", function () {
        P.ask(T("give"), [{ type: "info", label: frag(ltr("#" + n[0]), " – ", num(n[3]), " " + T("pcs")) }], { ok: T("give"), cancel: T("back"), number: T("number") }, null, function () { P.send("drop", { o: n[0], k: n[1], s: n[2] }, T("give") + " #" + n[0]); });
      });
      a.disabled = b.disabled = busy;
      box.appendChild(el("div", "now", el("div", "", el("b", "", about), el("div", "m", (me.kinds.length > 1 ? WORDS[lang].kinds[n[1]] + " · " : "") + T("since", span((Date.now() - Date.parse(n[4])) / 60000)))), el("div", "acts", a, b)));
    });
  }
  function finish(n) {
    var r = orderRow(n[0]), fit = r && r[FIT] && (n[1] === "CUT" ? !r[FITCUT] && !r[FITDONE] : n[1] === "STITCH" && !r[FITDONE]);
    P.ask(T("finish") + " #" + n[0], [{ type: "info", label: T("since", span((Date.now() - Date.parse(n[4])) / 60000)) }, { k: "q", label: T("qty"), type: "num", value: n[3] }].concat(fit ? [{ k: "fit", label: T("fit"), type: "check" }] : []),
      { ok: T("finish"), cancel: T("back"), number: T("number") },
      function (v) { return v.q <= 0 || v.q * 2 % 1 ? T("typeQty") : v.q > n[3] ? T("over", P.txt(n[3])) : null; },
      function (v) { var x = { o: n[0], q: v.q, k: n[1], s: n[2], t: Date.now() }; if (v.fit) x.fit = 1; P.send("add", x, T("finish") + " #" + n[0] + " ×" + P.txt(v.q)); });
  }
  function kinds() {
    var b = $("kinds"); b.hidden = !me || me.kinds.length < 2; b.textContent = "";
    if (!b.hidden) me.kinds.forEach(function (k) { var c = btn(WORDS[lang].kinds[k], "chip", function () { P.keep("kind", k); sure = season = ""; shown = 8; draw(); }); c.setAttribute("aria-pressed", String(k === kind())); b.appendChild(c); });
  }

  // the barcode of the order's paper, read by the camera (Chrome on Android; other phones have no reader: no button there)
  function canScan() { return "BarcodeDetector" in window && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  async function scan() {
    var d = el("dialog", "cam"), v = el("video"), say = el("p", "m", T("aim")), stream = null, over = false;
    function shut() { over = true; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); if (d.open) d.close(); d.remove(); }
    v.muted = true; v.setAttribute("playsinline", ""); say.setAttribute("role", "status");
    d.appendChild(v); d.appendChild(say); d.appendChild(btn(T("back"), "", shut));
    d.addEventListener("close", shut);
    document.body.appendChild(d); d.showModal();
    try {
      var all = ["code_39", "code_128", "code_93", "codabar", "itf", "qr_code"], has = await window.BarcodeDetector.getSupportedFormats();
      var det = new window.BarcodeDetector({ formats: all.filter(function (f) { return has.indexOf(f) >= 0; }) });
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      if (over) { shut(); return; }
      v.srcObject = stream; await v.play();
      while (!over) {
        var got = await det.detect(v).catch(function () { return []; });
        if (over) return;
        if (got.length) {
          var m = /^\D?0*([1-9]\d{0,8})\D?$/.exec(String(got[0].rawValue).trim());
          if (m) { shut(); choose(+m[1]); if (navigator.vibrate) navigator.vibrate(60); return; }
          say.textContent = T("notNo");
        }
        await new Promise(function (r) { setTimeout(r, 200); });
      }
    } catch (e) { if (!over) say.textContent = T("noCam"); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); }
  }

  // ---------------------------------------------------------------- screens
  function parts(S, W) { return [S ? T("S") + " " + P.txt(S) : "", W ? T("W") + " " + P.txt(W) : ""].filter(Boolean).join(" · "); }
  function row(w) {   // [day, order, pieces, summer, winter, minutes]
    var more = [parts(w[3], w[4]), w[5] ? T("took") + " " + span(w[5]) : ""].filter(Boolean).join(" · ");
    var r = el("div", "row", el("b", "", ltr("#" + w[1])), el("span", "", num(w[2]), " " + T("pcs"), more ? el("small", "m", el("br"), more) : null));
    if (w[0] >= P.add(day(), -(me.undo || 0))) { var b = btn(T("undo"), "", function () { undo(w[0], w[1], w[2]); }); b.setAttribute("aria-label", T("undo") + " #" + w[1]); r.appendChild(b); }
    return r;
  }
  function tbl(head, rows) {
    var t = el("table"), h = el("tr"), b = el("tbody");
    head.forEach(function (x, i) { var c = el("th", i ? "n" : "", x); c.scope = "col"; h.appendChild(c); });
    t.appendChild(el("thead", "", h));
    rows.forEach(function (r) { var x = el("tr"); r.forEach(function (c, i) { x.appendChild(el("td", i ? "n" : "", c)); }); b.appendChild(x); });
    t.appendChild(b);
    return el("div", "wrap", t);
  }
  function mine() {
    var box = $("mine"), s = stats(), now = day(), days = [];
    var opened = {}; box.querySelectorAll("details[open]").forEach(function (d) { opened[d.id] = 1; });
    box.textContent = "";
    var td = s.work.filter(function (w) { return w[0] === now; });
    var c = el("section", "card", el("h2", "", T("today")), el("div", "big", num(P.sum(td, function (w) { return w[2]; })), el("span", "m", " " + T("pcs")))), sw = parts(P.sum(td, function (w) { return w[3]; }), P.sum(td, function (w) { return w[4]; })), min = P.sum(td, function (w) { return w[5]; });
    if (sw || min) c.appendChild(el("p", "m", [sw, min ? T("took") + " " + span(min) : ""].filter(Boolean).join(" · ")));
    if (!td.length) c.appendChild(el("p", "m", T("empty")));
    td.forEach(function (w) { c.appendChild(row(w)); });
    box.appendChild(c);

    s.work.forEach(function (w) { if (w[0] !== now && days.indexOf(w[0]) < 0) days.push(w[0]); });
    if (days.length) {
      var l = el("section", "card", el("h2", "", T("days")));
      days.slice(0, 14).forEach(function (d) {
        var ws = s.work.filter(function (w) { return w[0] === d; }), x = el("details", "", el("summary", "", el("span", "", show(d)), el("b", "", num(P.sum(ws, function (w) { return w[2]; })))));
        x.id = "d" + d; if (opened[x.id]) x.open = true;
        ws.forEach(function (w) { x.appendChild(row(w)); });
        l.appendChild(x);
      });
      box.appendChild(l);
    }
    if (s.months.length) box.appendChild(el("section", "card", el("h2", "", T("months")), tbl([T("month"), T("qty"), T("S"), T("W"), T("orders"), T("alts")], s.months.map(function (m) { return [ym(m[0]), num(m[1]), num(m[5]), num(m[6]), num(m[2]), num(m[3])]; }))));
    if (me.pay) {
      var p = me.pay, names = WORDS[lang].payRows;
      box.appendChild(el("section", "card", el("h2", "", T("pay")), tbl([""].concat(p.map(function (m) { return ym(m[0]); })), names.map(function (n, i) { return [n].concat(p.map(function (m) { return num(m[i + 1]); })); })
        .filter(function (r, i) { return (i >= 7 && i <= 9) || p.some(function (m) { return m[i + 1]; }); })),
        me.money && me.money.length ? el("h2", "gap", T("entries")) : null,
        me.money && me.money.length ? tbl([T("day0"), T("what"), T("sum")], me.money.map(function (m) { return [show(m[0]), frag(WORDS[lang].money[m[2]] || m[2], m[4] ? " – " + m[4] : ""), num(m[3])]; })) : null));
    }
  }
  function ym(m) { return ltr(m.slice(5) + "-" + m.slice(0, 4)); }
  function strip() {
    var s = $("strip"); s.textContent = "";
    P.queue().forEach(function (x) {
      var end = x.st === "done" || x.st === "no";
      var d = el("div", "job " + x.st, el("span", "", (x.st === "done" ? "✔ " : x.st === "no" ? "✘ " : "… ") + x.label + " – " + (x.st === "done" ? T("done") : x.st === "no" ? T("not") + ": " + said(x) : T(x.st === "wait" ? "wait" : "sent"))));
      if (end) { var b = btn("✕", "x", function () { P.drop(x.id); }); b.setAttribute("aria-label", T("back")); d.appendChild(b); }
      s.appendChild(d);
    });
  }
  function installBtn() { var b = $("install"); b.hidden = P.standalone(); b.textContent = T("install"); }
  function words() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" || lang === "ur" ? "rtl" : "ltr";
    [["ltitle", "title"], ["lpin", "pin"], ["lgo", "enter"], ["tno", "no"], ["tqty", "qty"], ["tday", "day"], ["tfit", "fit"], ["reload", "reload"], ["out", "out"], ["scan", "scan"], ["start", "start"]].forEach(function (x) { $(x[0]).textContent = T(x[1]); });
    document.querySelectorAll(".lang").forEach(function (s) { s.value = lang; });
    $("how").textContent = "";
    $("bell").textContent = T(bell() ? "bellOn" : "bellOff"); $("bell").setAttribute("aria-pressed", String(bell()));
  }
  function draw() {
    words();
    if ($("app").hidden) return;
    strip(); installBtn();
    $("add").hidden = !me;
    var m = at ? Math.max(0, Math.round((Date.now() - Date.parse(at)) / 60000)) : -1, f = $("fresh"), when = "";
    if (m >= 0) { var d = new Date(Date.parse(at)); when = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(d); }
    f.textContent = (offline ? T("offline") + (when ? " · " : "") : "") + (when ? T(m > 45 ? "old" : "fresh", when) : "");
    f.className = offline || m > 45 ? "old" : "";
    if (!me) { $("name").textContent = T("title"); $("kind").textContent = ""; return; }
    $("name").textContent = me.name;
    $("kind").textContent = me.kinds.map(function (k) { return WORDS[lang].kinds[k]; }).join(" + ") + " · " + me.shop;
    $("daybox").hidden = !hasDay();
    if (hasDay()) { var b = $("day"); b.max = day(); b.min = P.add(day(), -62); if (!b.value || document.activeElement !== b && b.value > b.max) b.value = day(); }
    if (!$("qty").value) $("qty").value = "1";
    $("scan").hidden = !canScan();
    kinds(); left(); going(); todo(); mine();
  }
  function login(msg) {
    $("app").hidden = true; $("login").hidden = false; fresh = {}; $("mine").textContent = $("going").textContent = $("todo").textContent = $("had").textContent = "";
    words();
    $("lerr").hidden = !msg; $("lerr").textContent = msg || "";
    $("lform").hidden = !P.cfg;
    if (P.cfg) { $("lname").value = P.cfg.email; $("pin").focus(); }
  }
  function out(msg) { P.signOut(); me = open = null; at = ""; P.keep("me", null); P.keep("open", null); login(msg); }
  function enter() { $("login").hidden = true; $("app").hidden = false; kept(); draw(); load(); P.flush(true); }

  // ---------------------------------------------------------------- start
  document.querySelectorAll(".lang").forEach(function (s) {
    Object.keys(NAMES).forEach(function (k) { var x = el("option", "", NAMES[k]); x.value = k; s.appendChild(x); });
    s.onchange = function () { lang = this.value; P.keep("lang", lang); if ($("app").hidden) login(P.cfg ? "" : T("bad")); else draw(); };
  });
  $("lform").addEventListener("submit", async function (e) {
    e.preventDefault();
    var b = $("lgo"), pin = P.digits($("pin").value).trim();
    b.disabled = true; $("lerr").hidden = true;
    try { await P.signIn("aw-" + pin, true); $("pin").value = ""; enter(); }
    catch (x) { var w = P.why(x); $("lerr").textContent = w ? T(w) : "Firebase " + x.code + " " + x.text; $("lerr").hidden = false; }
    b.disabled = false;
  });
  $("add").addEventListener("submit", add);
  $("no").oninput = $("qty").oninput = function () { sure = ""; left(); };
  $("scan").onclick = scan;
  $("start").onclick = function () { enterWork(true); };
  $("bell").onclick = function () { P.keep("bell", bell() ? "0" : "1"); wake(); if (bell()) ring(); words(); };
  document.addEventListener("pointerdown", wake);
  $("less").onclick = function () { step(-1); };
  $("more").onclick = function () { step(1); };
  $("reload").onclick = function () { load(); P.flush(true); };
  $("out").onclick = function () { out(); };
  $("install").onclick = function () { var w = P.install(); $("how").textContent = w ? T(w) : ""; };
  if (!P.readLink()) login(T("bad"));
  else if (P.signedIn()) enter();
  else login();
  function quiet() { return document.hidden || P.asking() || $("app").hidden; }
  // with the sound on it goes on looking while another app is in front (as long as the phone lets it)
  setInterval(function () { if (!quiet() || (document.hidden && bell() && me && !$("app").hidden)) load(); }, 60000);
  document.addEventListener("visibilitychange", function () { if (!quiet()) { load(); P.flush(true); } });
})();
