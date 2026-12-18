/* Active – a worker's own app: he types the order number and the pieces he made; the owner's PC checks it with Active's rules and saves it.
   He sees the pieces left per order (numbers only), his own work and – when the owner allows it – his own pay.
   The link: /w/#w=base64url("W1|project|apiKey|account|name") (older links: no name) – the part after # never goes to a server. */
(function () {
  "use strict";
  var P = window.ActivePhone({ ns: "wrk", par: "w", mark: "W1", src: "wrk", each: ["me", "seen", "kind", "who"], onQueue: function (finished) { strip(); if (me) { tabs(); left(); going(); sentq(); todo(); } if (finished) load(); }, onOut: function () { out(); }, onInstall: function () { installBtn(); } });
  var $ = P.$, el = P.el, frag = P.frag, ltr = P.ltr, btn = P.btn, num = P.num, show = P.show;

  // ---------------------------------------------------------------- words
  var NAMES = { en: "English", ar: "العربية", ur: "اردو", hi: "हिन्दी" };
  var WORDS = {
    en: {
      title: "My work", pin: "PIN (6 digits)", enter: "Open", wrong: "Wrong PIN.", many: "Too many tries. Wait a little, then try again.", stopped: "This link was stopped. Open the newest link from the shop, or ask for a new one.", offline: "No internet", bad: "The link is not complete. Open the whole link the shop sent you.",
      no: "Order number", qty: "Pieces", day: "Day of the work", fit: "Fitting piece finished too", save: "Save", anyway: "Send anyway", leftIs: "Left on this order: {n}", none: "This order is not in the open list.", over: "Only {n} left on this order.", typeNo: "Type the order number.", typeQty: "Type the pieces (a half is 0.5).",
      wait: "waiting for internet", sent: "sent, the shop has not answered yet", done: "Saved", not: "Not saved", today: "Today", empty: "Nothing yet.", undo: "Take off", undoAsk: "Take off a wrong entry", ok: "Take off", back: "Back", days: "Last days", months: "By month", month: "Month", orders: "Orders", alts: "Alterations", pay: "My pay",
      install: "Install the app", ios: "Press Share in Safari, then “Add to Home Screen”.", menu: "In the browser's menu (⋮) choose “Install app” or “Add to Home screen”.", reload: "Refresh", out: "Sign out", fresh: "From the shop: {t}", old: "From the shop: {t} – the shop's PC may be off", number: "Type a correct number.", pcs: "pcs",
      start: "Start work", going: "My work in progress", finish: "Finished", give: "Give back", since: "since {n}", took: "Time", what1: "Which work?", pick: "Choose summer or winter.", S: "Summer", W: "Winter", fresh1: "new", inWork: "with others: {n}", already: "You have this order in progress.", bellOn: "Sound: on", bellOff: "Sound: off", u: ["min", "h", "d"],
      todo: "Work for me", noTodo: "No open work.", late: "late", notCut: "not cut yet", more: "Show more", had: "My work on this order: {n}", scan: "Scan the barcode", aim: "Hold the paper's barcode in front of the camera.", noCam: "The camera did not open. Allow it, or type the number.", notNo: "This is not an order's barcode.", entries: "Payments, bonuses, deductions", day0: "Date", what: "For", sum: "Amount",
      money: { PAID: "Paid", BONUS: "Bonus", DED: "Deduction", ADV: "Advance", ADVBACK: "Advance paid back" },
      kinds: { CUT: "Cutting", STITCH: "Stitching", HINGE: "Buttons", MEASURE: "Measuring", EMBROIDERY: "Embroidery", BOTTOM: "Bottom cutting", FINISH: "Finishing (ready)", ARRIVE: "Arrived at the workshop" },
      payRows: ["Work", "Salary", "Extra pieces", "Bonus", "Deduction", "Absence", "Advance part", "Net", "Paid", "Left", "Advance left"],
      codes: { season: "Choose summer or winter.", sleft: "Only {n} left of this season.", off: "This link was stopped.", order: "Order not found or cancelled.", left: "Only {n} left on this order.", qty: "The pieces are not right.", day: "That day is not allowed.", fit: "No fitting piece is open on this order.", kind: "Your kind of work is not chosen. Tell the shop.", old: "Too old. Tell the shop.", gone: "This work was not found.", rules: "The shop's settings are not ready. Tell the shop.", error: "Something went wrong. Tell the shop." }
    },
    ar: {
      title: "عملي", pin: "الرقم السري (6 أرقام)", enter: "دخول", wrong: "الرقم السري غير صحيح.", many: "محاولات كثيرة. انتظر قليلاً ثم حاول.", stopped: "هذا الرابط موقوف. افتح آخر رابط أرسله المحل، أو اطلب رابطاً جديداً.", offline: "لا يوجد إنترنت", bad: "الرابط ناقص. افتح الرابط كاملاً كما أرسله المحل.",
      no: "رقم الطلب", qty: "عدد القطع", day: "يوم العمل", fit: "البروفة جاهزة أيضاً", save: "حفظ", anyway: "أرسل على أي حال", leftIs: "المتبقي في هذا الطلب: {n}", none: "هذا الطلب ليس في القائمة المفتوحة.", over: "المتبقي في هذا الطلب {n} فقط.", typeNo: "اكتب رقم الطلب.", typeQty: "اكتب عدد القطع (النصف 0.5).",
      wait: "بانتظار الإنترنت", sent: "أُرسل، والمحل لم يرد بعد", done: "تم الحفظ", not: "لم يُحفظ", today: "اليوم", empty: "لا يوجد شيء بعد.", undo: "حذف", undoAsk: "حذف إدخال خاطئ", ok: "حذف", back: "رجوع", days: "الأيام الأخيرة", months: "حسب الشهر", month: "الشهر", orders: "الطلبات", alts: "التعديلات", pay: "راتبي",
      install: "تثبيت التطبيق", ios: "اضغط زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».", menu: "من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».", reload: "تحديث", out: "خروج", fresh: "من المحل: {t}", old: "من المحل: {t} – قد يكون جهاز المحل مغلقاً", number: "اكتب رقماً صحيحاً.", pcs: "قطعة",
      start: "ابدأ العمل", going: "عملي الجاري", finish: "انتهيت", give: "إرجاع", since: "منذ {n}", took: "الوقت", what1: "أي عمل؟", pick: "اختر صيفي أو شتوي.", S: "صيفي", W: "شتوي", fresh1: "جديد", inWork: "عند غيري: {n}", already: "هذا الطلب عندك في العمل الجاري.", bellOn: "الصوت: يعمل", bellOff: "الصوت: مغلق", u: ["د", "س", "يوم"],
      todo: "العمل المطلوب مني", noTodo: "لا يوجد عمل مفتوح.", late: "متأخر", notCut: "لم يُقص بعد", more: "عرض المزيد", had: "عملي في هذا الطلب: {n}", scan: "مسح الباركود", aim: "ضع باركود الورقة أمام الكاميرا.", noCam: "لم تفتح الكاميرا. اسمح بها أو اكتب الرقم.", notNo: "هذا ليس باركود طلب.", entries: "الدفعات والمكافآت والخصومات", day0: "التاريخ", what: "البيان", sum: "المبلغ",
      money: { PAID: "مدفوع", BONUS: "مكافأة", DED: "خصم", ADV: "سلفة", ADVBACK: "سداد سلفة" },
      kinds: { CUT: "قص", STITCH: "خياطة", HINGE: "زرار", MEASURE: "مقاس", EMBROIDERY: "تطريز", BOTTOM: "قص الذيل", FINISH: "التفنيش (جاهز)", ARRIVE: "وصل الورشة" },
      payRows: ["قيمة العمل", "الراتب", "القطع الزائدة", "مكافأة", "خصم", "غياب", "قسط السلفة", "الصافي", "المدفوع", "الباقي", "باقي السلفة"],
      codes: { season: "اختر صيفي أو شتوي.", sleft: "المتبقي من هذا الموسم {n} فقط.", off: "هذا الرابط موقوف.", order: "الطلب غير موجود أو ملغي.", left: "المتبقي في هذا الطلب {n} فقط.", qty: "عدد القطع غير صحيح.", day: "هذا اليوم غير مسموح.", fit: "لا توجد بروفة مطلوبة لهذا الطلب.", kind: "لم يُحدد نوع عملك. كلّم المحل.", old: "قديم. كلّم المحل.", gone: "لم يُعثر على هذا العمل.", rules: "إعدادات المحل غير جاهزة. كلّم المحل.", error: "حدث خطأ. كلّم المحل." }
    },
    ur: {
      title: "میرا کام", pin: "PIN (6 ہندسے)", enter: "کھولیں", wrong: "PIN غلط ہے۔", many: "بہت زیادہ کوششیں۔ تھوڑا انتظار کریں، پھر کوشش کریں۔", stopped: "یہ لنک بند ہے۔ دکان کا بھیجا ہوا سب سے نیا لنک کھولیں، یا نیا لنک لیں۔", offline: "انٹرنیٹ نہیں ہے", bad: "لنک پورا نہیں ہے۔ دکان کا بھیجا ہوا پورا لنک کھولیں۔",
      no: "آرڈر نمبر", qty: "تعداد", day: "کام کا دن", fit: "ٹرائی والا پیس بھی تیار", save: "محفوظ کریں", anyway: "پھر بھی بھیجیں", leftIs: "اس آرڈر میں باقی: {n}", none: "یہ آرڈر کھلی فہرست میں نہیں ہے۔", over: "اس آرڈر میں صرف {n} باقی ہیں۔", typeNo: "آرڈر نمبر لکھیں۔", typeQty: "تعداد لکھیں (آدھا = 0.5)۔",
      wait: "انٹرنیٹ کا انتظار", sent: "بھیج دیا، دکان کا جواب ابھی نہیں آیا", done: "محفوظ ہو گیا", not: "محفوظ نہیں ہوا", today: "آج", empty: "ابھی کچھ نہیں۔", undo: "ہٹائیں", undoAsk: "غلط اندراج ہٹائیں", ok: "ہٹائیں", back: "واپس", days: "پچھلے دن", months: "مہینے کے حساب سے", month: "مہینہ", orders: "آرڈر", alts: "آلٹریشن", pay: "میری تنخواہ",
      install: "ایپ انسٹال کریں", ios: "Safari میں Share دبائیں، پھر “Add to Home Screen”۔", menu: "براؤزر کے مینو (⋮) میں “Install app” یا “Add to Home screen” چنیں۔", reload: "تازہ کریں", out: "باہر نکلیں", fresh: "دکان سے: {t}", old: "دکان سے: {t} – شاید دکان کا کمپیوٹر بند ہے", number: "صحیح نمبر لکھیں۔", pcs: "پیس",
      start: "کام شروع کریں", going: "میرا جاری کام", finish: "مکمل", give: "واپس کریں", since: "{n} سے", took: "وقت", what1: "کون سا کام؟", pick: "گرمی یا سردی والا چنیں۔", S: "گرمی", W: "سردی", fresh1: "نیا", inWork: "دوسروں کے پاس: {n}", already: "یہ آرڈر آپ کے جاری کام میں ہے۔", bellOn: "آواز: چالو", bellOff: "آواز: بند", u: ["منٹ", "گھنٹے", "دن"],
      todo: "میرے لیے کام", noTodo: "کوئی کھلا کام نہیں۔", late: "لیٹ", notCut: "ابھی کٹا نہیں", more: "اور دکھائیں", had: "اس آرڈر میں میرا کام: {n}", scan: "بارکوڈ سکین کریں", aim: "کاغذ کا بارکوڈ کیمرے کے سامنے رکھیں۔", noCam: "کیمرہ نہیں کھلا۔ اجازت دیں یا نمبر لکھیں۔", notNo: "یہ آرڈر کا بارکوڈ نہیں ہے۔", entries: "ادائیگی، انعام، کٹوتی", day0: "تاریخ", what: "تفصیل", sum: "رقم",
      money: { PAID: "ادا شدہ", BONUS: "انعام", DED: "کٹوتی", ADV: "ایڈوانس", ADVBACK: "ایڈوانس واپس" },
      kinds: { CUT: "کٹائی", STITCH: "سلائی", HINGE: "بٹن", MEASURE: "ناپ", EMBROIDERY: "کڑھائی", BOTTOM: "دامن کی کٹائی", FINISH: "فنشنگ (تیار)", ARRIVE: "ورکشاپ پہنچا" },
      payRows: ["کام", "تنخواہ", "زیادہ پیس", "انعام", "کٹوتی", "غیر حاضری", "ایڈوانس کی قسط", "کل", "ادا شدہ", "باقی", "باقی ایڈوانس"],
      codes: { season: "گرمی یا سردی والا چنیں۔", sleft: "اس موسم کے صرف {n} باقی ہیں۔", off: "یہ لنک بند ہے۔", order: "آرڈر نہیں ملا یا منسوخ ہے۔", left: "اس آرڈر میں صرف {n} باقی ہیں۔", qty: "تعداد صحیح نہیں۔", day: "اس دن کی اجازت نہیں۔", fit: "اس آرڈر میں ٹرائی والا پیس نہیں ہے۔", kind: "آپ کا کام نہیں چنا گیا۔ دکان کو بتائیں۔", old: "پرانا ہے۔ دکان کو بتائیں۔", gone: "یہ کام نہیں ملا۔", rules: "دکان کی سیٹنگ تیار نہیں۔ دکان کو بتائیں۔", error: "کچھ غلط ہوا۔ دکان کو بتائیں۔" }
    },
    hi: {
      title: "मेरा काम", pin: "PIN (6 अंक)", enter: "खोलें", wrong: "PIN गलत है।", many: "बहुत ज़्यादा कोशिशें। थोड़ा रुकें, फिर कोशिश करें।", stopped: "यह लिंक बंद है। दुकान का भेजा सबसे नया लिंक खोलें, या नया लिंक लें।", offline: "इंटरनेट नहीं है", bad: "लिंक पूरा नहीं है। दुकान का भेजा पूरा लिंक खोलें।",
      no: "ऑर्डर नंबर", qty: "पीस", day: "काम का दिन", fit: "ट्रायल वाला पीस भी तैयार", save: "सेव करें", anyway: "फिर भी भेजें", leftIs: "इस ऑर्डर में बाकी: {n}", none: "यह ऑर्डर खुली लिस्ट में नहीं है।", over: "इस ऑर्डर में सिर्फ {n} बाकी हैं।", typeNo: "ऑर्डर नंबर लिखें।", typeQty: "पीस लिखें (आधा = 0.5)।",
      wait: "इंटरनेट का इंतज़ार", sent: "भेज दिया, दुकान का जवाब अभी नहीं आया", done: "सेव हो गया", not: "सेव नहीं हुआ", today: "आज", empty: "अभी कुछ नहीं।", undo: "हटाएँ", undoAsk: "गलत एंट्री हटाएँ", ok: "हटाएँ", back: "वापस", days: "पिछले दिन", months: "महीने के हिसाब से", month: "महीना", orders: "ऑर्डर", alts: "अल्टरेशन", pay: "मेरी तनख्वाह",
      install: "ऐप इंस्टॉल करें", ios: "Safari में Share दबाएँ, फिर “Add to Home Screen”।", menu: "ब्राउज़र के मेन्यू (⋮) में “Install app” या “Add to Home screen” चुनें।", reload: "ताज़ा करें", out: "बाहर निकलें", fresh: "दुकान से: {t}", old: "दुकान से: {t} – शायद दुकान का कंप्यूटर बंद है", number: "सही नंबर लिखें।", pcs: "पीस",
      start: "काम शुरू करें", going: "मेरा चालू काम", finish: "पूरा हुआ", give: "वापस करें", since: "{n} से", took: "समय", what1: "कौन सा काम?", pick: "गर्मी या सर्दी वाला चुनें।", S: "गर्मी", W: "सर्दी", fresh1: "नया", inWork: "दूसरों के पास: {n}", already: "यह ऑर्डर आपके चालू काम में है।", bellOn: "आवाज़: चालू", bellOff: "आवाज़: बंद", u: ["मिनट", "घंटे", "दिन"],
      todo: "मेरे लिए काम", noTodo: "कोई खुला काम नहीं।", late: "लेट", notCut: "अभी कटा नहीं", more: "और दिखाएँ", had: "इस ऑर्डर में मेरा काम: {n}", scan: "बारकोड स्कैन करें", aim: "कागज़ का बारकोड कैमरे के सामने रखें।", noCam: "कैमरा नहीं खुला। इजाज़त दें या नंबर लिखें।", notNo: "यह ऑर्डर का बारकोड नहीं है।", entries: "भुगतान, बोनस, कटौती", day0: "तारीख", what: "विवरण", sum: "रकम",
      money: { PAID: "दिया गया", BONUS: "बोनस", DED: "कटौती", ADV: "एडवांस", ADVBACK: "एडवांस वापस" },
      kinds: { CUT: "कटाई", STITCH: "सिलाई", HINGE: "बटन", MEASURE: "नाप", EMBROIDERY: "कढ़ाई", BOTTOM: "बॉटम कटाई", FINISH: "फ़िनिशिंग (तैयार)", ARRIVE: "वर्कशॉप पहुँचा" },
      payRows: ["काम", "तनख्वाह", "ज़्यादा पीस", "बोनस", "कटौती", "गैरहाज़िरी", "एडवांस की किस्त", "कुल", "दिया गया", "बाकी", "बाकी एडवांस"],
      codes: { season: "गर्मी या सर्दी वाला चुनें।", sleft: "इस मौसम के सिर्फ {n} बाकी हैं।", off: "यह लिंक बंद है।", order: "ऑर्डर नहीं मिला या कैंसिल है।", left: "इस ऑर्डर में सिर्फ {n} बाकी हैं।", qty: "पीस सही नहीं हैं।", day: "इस दिन की इजाज़त नहीं।", fit: "इस ऑर्डर में ट्रायल वाला पीस नहीं है।", kind: "आपका काम चुना नहीं गया। दुकान को बताएँ।", old: "पुराना है। दुकान को बताएँ।", gone: "यह काम नहीं मिला।", rules: "दुकान की सेटिंग तैयार नहीं। दुकान को बताएँ।", error: "कुछ गलत हुआ। दुकान को बताएँ।" }
    }
  };
  // words added with the old website's worker page (his month, all open orders, why an order waits, the right day)
  var MORE = {
    hello: ["Hello,", "أهلاً،", "سلام،", "नमस्ते,"], tWork: ["Work", "العمل", "کام", "काम"], tMine: ["My work", "حسابي", "میرا کام", "मेरा काम"], tCash: ["Deductions & paid", "الخصم والمدفوع", "کٹوتی اور ادائیگی", "कटौती और भुगतान"],
    again: ["Try again", "حاول مرة أخرى", "دوبارہ کوشش کریں", "फिर कोशिश करें"],
    myOrders: ["My orders", "طلباتي", "میرے آرڈر", "मेरे ऑर्डर"], sewEnd: ["Stitching done – add to my account", "انتهت الخياطة – أضف لحسابي", "سلائی مکمل – میرے حساب میں ڈالیں", "सिलाई पूरी – मेरे खाते में जोड़ें"],
    stCut: ["Cut", "قص", "کٹائی", "कटाई"], stSew: ["Stitch", "خياطة", "سلائی", "सिलाई"], stBtn: ["Buttons", "زرار", "بٹن", "बटन"], stBot: ["Bottom", "الذيل", "دامن", "बॉटम"],
    sewFin: ["Stitching & finishing", "الخياطة والتفنيش", "سلائی اور فنشنگ", "सिलाई और फ़िनिशिंग"],
    forYou: ["{n} pcs for you", "{n} قطعة لك", "آپ کے لیے {n} پیس", "आपके लिए {n} पीस"], waitW: ["waiting", "بالانتظار", "انتظار میں", "इंतज़ार में"], dueW: ["Due:", "التسليم:", "ڈیلیوری:", "डिलीवरी:"], fitP: ["Fitting piece", "بروفة", "ٹرائی پیس", "ट्रायल पीस"],
    findB: ["🔍 Find", "🔍 بحث", "🔍 تلاش", "🔍 खोजें"], noHint: ["Type the order number from the paper, or scan its barcode.", "اكتب رقم الطلب من الورقة، أو امسح الباركود.", "کاغذ سے آرڈر نمبر لکھیں، یا بارکوڈ سکین کریں۔", "कागज़ से ऑर्डर नंबर लिखें, या बारकोड स्कैन करें।"],
    sentT: ["Finished – waiting for the shop", "انتهى – بانتظار المحل", "مکمل – دکان کا انتظار", "पूरा – दुकान का इंतज़ार"], cutDone: ["Cutting done – add to my account", "انتهى القص – أضف لحسابي", "کٹائی مکمل – میرے حساب میں ڈالیں", "कटाई पूरी – मेरे खाते में जोड़ें"],
    ltCUT: ["Cutting – waiting to be cut", "القص – بانتظار القص", "کٹائی – کٹنے کے لیے", "कटाई – कटने के लिए"], ltSTITCH: ["Stitching – cut, ready to stitch", "الخياطة – مقصوص وجاهز للخياطة", "سلائی – کٹا ہوا، سلائی کے لیے تیار", "सिलाई – कटा हुआ, सिलाई के लिए तैयार"],
    ltHINGE: ["Buttons – stitched, ready for buttons", "الزرار – مخيط وجاهز للزرار", "بٹن – سلا ہوا، بٹن کے لیے تیار", "बटन – सिला हुआ, बटन के लिए तैयार"], ltEMBROIDERY: ["Embroidery – open orders", "التطريز – الطلبات المفتوحة", "کڑھائی – کھلے آرڈر", "कढ़ाई – खुले ऑर्डर"],
    ltBOTTOM: ["Bottom cutting – stitched pieces", "قص الذيل – قطع مخيطة", "دامن کی کٹائی – سلے ہوئے پیس", "बॉटम कटाई – सिले हुए पीस"], ltFINISH: ["Finishing – ready to finish", "التفنيش – جاهز للتفنيش", "فنشنگ – فنش کے لیے تیار", "फ़िनिशिंग – फ़िनिश के लिए तैयार"],
    monthPcs: ["Pieces this month", "قطع هذا الشهر", "اس مہینے کے پیس", "इस महीने के पीस"], earned: ["Earned", "الأجر", "کمائی", "कमाई"], toGet: ["Still to get", "الباقي لك", "باقی ملنا ہے", "बाकी मिलना है"], sar: ["SAR", "ر.س", "ریال", "रियाल"],
    salary: ["Salary", "الراتب", "تنخواہ", "तनख्वाह"], goal: ["Target", "الهدف", "ٹارگٹ", "टारगेट"], goalLeft: ["to the target: {n}", "الباقي للهدف: {n}", "ٹارگٹ تک باقی: {n}", "टारगेट तक बाकी: {n}"], extra: ["extra: {n}", "زائدة: {n}", "زیادہ: {n}", "ज़्यादा: {n}"],
    forMe: ["For me", "لي", "میرے لیے", "मेरे लिए"], allOpen: ["All open", "كل المفتوح", "سب کھلے", "सभी खुले"], cut: ["Cut", "مقصوص", "کٹا", "कटा"], sewn: ["Stitched", "مخيط", "سلا", "सिला"], busy: ["In work", "قيد العمل", "کام جاری", "काम चालू"], ofOrder: ["Order", "الطلب", "آرڈر", "ऑर्डर"],
    wCut: ["Waiting for the cutting", "بانتظار القص", "کٹائی کا انتظار", "कटाई का इंतज़ार"], wSew: ["Waiting for the stitching to finish", "بانتظار انتهاء الخياطة", "سلائی مکمل ہونے کا انتظار", "सिलाई पूरी होने का इंतज़ार"], wTail: ["Waiting for the tailor to start", "بانتظار بدء الخياطة", "سلائی شروع ہونے کا انتظار", "सिलाई शुरू होने का इंतज़ार"], wBusy: ["The rest is in work with others", "الباقي عند عمال آخرين", "باقی دوسروں کے پاس ہے", "बाकी दूसरों के पास है"],
    both: ["Both", "الاثنان", "دونوں", "दोनों"], noRate: ["Price not set yet", "السعر لم يحدد بعد", "ریٹ ابھی طے نہیں", "रेट अभी तय नहीं"], date1: ["Day", "يوم", "دن", "दिन"], all1: ["All", "الكل", "سب", "सब"], find1: ["Search an order number", "ابحث برقم الطلب", "آرڈر نمبر تلاش کریں", "ऑर्डर नंबर खोजें"],
    none2: ["No work in this time.", "لا يوجد عمل في هذه الفترة.", "اس عرصے میں کوئی کام نہیں۔", "इस समय में कोई काम नहीं।"], old3: ["The single orders are kept for the last 3 months.", "تفاصيل الطلبات لآخر 3 أشهر فقط.", "آرڈر کی تفصیل صرف پچھلے 3 مہینے کی ہے۔", "ऑर्डर की जानकारी सिर्फ पिछले 3 महीने की है।"],
    newDay: ["Change the day", "تغيير اليوم", "دن بدلیں", "दिन बदलें"], rightDay: ["The right day of this work", "يوم العمل الصحيح", "اس کام کا صحیح دن", "इस काम का सही दिन"], otherDay: ["Choose another day.", "اختر يوماً آخر.", "دوسرا دن چنیں۔", "दूसरा दिन चुनें।"], given: ["Given to you", "استلمت", "آپ کو دیا گیا", "आपको दिया गया"],
    mine2: ["Mine:", "لي:", "میرا:", "मेरा:"], doneAdd: ["Finished – add to my account", "انتهيت – أضف لحسابي", "مکمل – میرے حساب میں ڈالیں", "पूरा – मेरे खाते में जोड़ें"], perExtra: ["+{n} SAR each extra pc", "+{n} ر.س لكل قطعة زائدة", "+{n} ریال ہر زائد پیس پر", "+{n} रियाल हर ज़्यादा पीस पर"],
    wPrev: ["Waiting for the stitching / buttons", "بانتظار الخياطة / الزرار", "سلائی / بٹن کا انتظار", "सिलाई / बटन का इंतज़ार"], wBot: ["Waiting for the bottom cutting", "بانتظار قص الذيل", "دامن کی کٹائی کا انتظار", "बॉटम कटाई का इंतज़ार"],
    finTitle: ["Finishing to do", "التفنيش المتبقي", "باقی فنشنگ", "बाकी फ़िनिशिंग"],
    finHint: ["Your stitched pieces come here; once their buttons and bottom cutting are done, press when they are finished = ready. No extra pay – it is part of your stitching.", "قطعك المخيطة تظهر هنا؛ بعد الزرار وقص الذيل اضغط عند انتهاء التفنيش = جاهز. بدون أجر إضافي – جزء من خياطتك.", "آپ کے سلے ہوئے پیس یہاں آتے ہیں؛ بٹن اور دامن کی کٹائی کے بعد فنشنگ مکمل ہو تو دبائیں = تیار۔ الگ اجرت نہیں – یہ آپ کی سلائی کا حصہ ہے۔", "आपके सिले हुए पीस यहाँ आते हैं; बटन और बॉटम कटाई के बाद फ़िनिशिंग पूरी होने पर दबाएँ = तैयार। अलग पैसे नहीं – यह आपकी सिलाई का हिस्सा है।"],
    finBtn: ["✓ Ready", "✓ جاهز", "✓ تیار", "✓ तैयार"], finMine: ["stitched by you: {n}", "خياطتك: {n}", "آپ کی سلائی: {n}", "आपकी सिलाई: {n}"],
    wFor: ["Waiting for: {n}", "بانتظار: {n}", "انتظار: {n}", "इंतज़ार: {n}"],
    botDone: ["Bottom", "الذيل", "دامن", "बॉटम"], finDone: ["Ready", "جاهز", "تیار", "तैयार"], noPay: ["Finishing is part of your stitching – no extra price", "التفنيش جزء من خياطتك – بدون سعر إضافي", "فنشنگ آپ کی سلائی کا حصہ ہے – الگ ریٹ نہیں", "फ़िनिशिंग आपकी सिलाई का हिस्सा है – अलग रेट नहीं"]
  };
  Object.keys(MORE).forEach(function (k) { ["en", "ar", "ur", "hi"].forEach(function (l, i) { WORDS[l][k] = MORE[k][i]; }); });
  var lang = P.kept("lang") || (navigator.language || "en").slice(0, 2).toLowerCase();
  if (!WORDS[lang]) lang = "en";
  function T(k, n) { var s = WORDS[lang][k]; return n === undefined ? s : s.replace("{n}", n).replace("{t}", n); }
  function said(x) { return ((x.c && WORDS[lang].codes[x.c]) || x.en || WORDS[lang].codes.error).replace("{n}", P.txt(x.n)); }

  // ---------------------------------------------------------------- the shop's numbers (kept, so the app also opens without internet)
  var me = null, open = null, at = "", loading = false, offline = false;
  var LEFT = { CUT: 1, STITCH: 2, HINGE: 4, MEASURE: 6, ARRIVE: 8, EMBROIDERY: 13, BOTTOM: 20, FINISH: 21 }, FIT = 10, FITCUT = 11, FITDONE = 12, DUE = 15, HELD = 16, SEAS = 17, WHO = 18, SHOP = 19, BOT = 22, FIN = 23;   // WorkLink.OrderRows + WorkerApps.OpenRows
  // the steps (WorkLink.Flow): cut → stitch → buttons + bottom cutting side by side, on the stitched pieces → the tailor's finishing once both are done = ready
  function need(r, k) { return k === "BOTTOM" ? r[3] - Math.max(0, r[BOT] || 0) : k === "FINISH" ? r[3] - (r[FIN] || 0) : r[LEFT[k]] || 0; }
  // what an order still waits for before bottom cutting / finishing: "Waiting for: stitching / buttons / bottom cutting"
  function wait(r, k) {
    var w = [], K = WORDS[lang].kinds;
    if (r[LEFT.STITCH] > 0) w.push(K.STITCH);
    if (r[LEFT.EMBROIDERY] > 0) w.push(K.EMBROIDERY);
    if (k === "FINISH") { if (r[LEFT.HINGE] > 0) w.push(K.HINGE); if (r[BOT] >= 0 && r[BOT] < r[3]) w.push(K.BOTTOM); }
    return w.length ? T("wFor", w.join(" / ")) : T("wPrev");
  }
  var START = ["CUT", "STITCH", "HINGE", "EMBROIDERY"];   // WorkNow.CanStart
  // what a piece of this kind brings him: the PC sends 0 for work that is in his salary (one worker can have both)
  function rate(k) { return me && me.rates && me.plan ? +me.rates[k] || 0 : 0; }
  function sar(v) { return frag(num(v), " " + T("sar")); }
  function label(no) { var r = orderRow(no); return "#" + (r && r[SHOP] ? r[SHOP] + "-" : "") + no; }   // an order booked at another branch: B2-1250
  // a tailor who also finishes: one tab "Stitching & finishing" (his stitching, with the finishing card and his finishing entries)
  function together() { return !!me && me.kinds.indexOf("STITCH") >= 0 && me.kinds.indexOf("FINISH") >= 0; }
  function shownKinds() { return together() ? me.kinds.filter(function (k) { return k !== "FINISH"; }) : me.kinds; }
  function kname(k) { return k === "STITCH" && together() ? T("sewFin") : WORDS[lang].kinds[k]; }
  function kind() { var k = P.kept("kind"), ks = shownKinds(); return ks.indexOf(k) >= 0 ? k : ks[0]; }   // which of his kinds of work he is looking at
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
      if (me && me.name) P.keep("who", JSON.stringify({ n: String(me.name).slice(0, 40), s: String(me.shop || "").slice(0, 60) }));   // stays after sign-out: the PIN screen shows it
      offline = false;
      if (halted) { halted = P.hold = false; $("login").hidden = true; $("app").hidden = false; P.flush(true); }
    } catch (e) {
      loading = false;
      if (e.code === 401 && e.dead) { out(); return; }
      if (e.code === 403 || e.code === 404) { halt(); return; }
      if (halted) return;
      offline = true;
    }
    loading = false;
    draw();
  }
  // the shop's Firebase refuses this link: stopped (a newer link was made), or only for the moment. His numbers go off the screen and the phone,
  // the sign-in stays: it is tried again by itself, and the PIN is never asked twice for the same link
  var halted = false;
  function halt() { halted = P.hold = true; me = open = null; at = ""; P.keep("me", null); P.keep("open", null); login(T("stopped")); }
  function day() { return P.today(5); }   // the shop's day runs 05:00 → 05:00
  function hasDay() { return me && (kind() === "HINGE" || kind() === "EMBROIDERY"); }
  function orderRow(no) { return (open || []).filter(function (r) { return r[0] === no; })[0]; }
  function sentQ(no, ks) { return P.sum(P.queue().filter(function (x) { return ks.indexOf(x.k) >= 0 && x.v.o === no && x.v.k === kind() && (x.st === "wait" || x.st === "sent"); }), function (x) { return x.v.q; }); }
  function mineNow(no) { return P.sum(me.now.filter(function (n) { return n[0] === no && n[1] === kind(); }), function (n) { return n[3]; }); }
  function others(r) { return Math.max(0, ((r[HELD] || {})[kind()] || 0) - mineNow(r[0])); }
  // pieces he may enter; freeOf: without the ones he has started himself
  function leftOf(r) { return Math.max(0, (r[LEFT[kind()]] || 0) - others(r) - sentQ(r[0], ["add"])); }
  function freeOf(r) { return Math.max(0, leftOf(r) - mineNow(r[0]) - sentQ(r[0], ["start"])); }
  // an order of both seasons: what is left of each (cutting and stitching only)
  function seasons(r) {
    var x = r && r[SEAS], i = kind() === "CUT" ? 2 : kind() === "STITCH" ? 4 : 0;
    return !x || !i || !(x[0] > 0 && x[1] > 0) || Math.abs(x[0] + x[1] - r[3]) > 0.01 ? null : { S: Math.max(0, x[0] - x[i]), W: Math.max(0, x[1] - x[i + 1]) };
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
    about(r);
    l.className = !r ? "" : leftOf(r) > 0 ? "ok" : "bad";
    l.textContent = r ? T("leftIs", P.txt(leftOf(r))) + (others(r) ? " · " + T("inWork", P.txt(others(r))) : "") + (mineNow(t.no) ? " · " + T("already") : "") : t.no > 0 && open && String(t.no).length >= 3 ? T("none") : "";
    var did = me && t.no > 0 ? stats().work.filter(function (w) { return w[1] === t.no; }) : [], h = $("had");
    h.textContent = "";
    if (did.length) { var s = T("had").split("{n}"); h.appendChild(frag(s[0])); did.slice(0, 5).forEach(function (w, i) { h.appendChild(frag(i ? " · " : "", show(w[0]), " ", ltr("×" + P.txt(w[2])))); }); h.appendChild(frag(s[1])); }
    var se = seasons(r), sb = $("season");
    sb.hidden = !se; if (!se) season = ""; else if (se.S <= 0 !== se.W <= 0) season = se.S > 0 ? "S" : "W";   // only one of them is left
    sb.textContent = "";
    if (se) ["S", "W"].forEach(function (k) { var b = btn(T(k) + " (" + P.txt(se[k]) + ")", "chip", function () { season = k; left(); }); b.setAttribute("aria-pressed", String(season === k)); b.disabled = se[k] <= 0; sb.appendChild(b); });
    if (se && se.S > 0 && se.W > 0) { var bb = btn(T("both"), "chip", function () { season = "B"; two = { S: Math.floor(se.S), W: Math.floor(se.W) }; left(); }); bb.setAttribute("aria-pressed", String(season === "B")); sb.appendChild(bb); } else if (season === "B") season = "";
    twoBox(se);
    var rt = rate(kind()), pr = $("price"), q = season === "B" ? two.S + two.W : t.q; pr.hidden = !me || !me.rates || !me.plan || (me.plan[0] !== "P" && !rt) || !(q > 0);   // salary work: no price
    pr.textContent = "";
    if (!pr.hidden) pr.appendChild(kind() === "FINISH" ? frag(T("noPay")) : rt ? frag(num(q), " × ", num(rt), " = ", sar(q * rt)) : frag(T("noRate")));
    // the buttons as on the website: cutting = "Cutting done" (green); stitching / buttons / embroidery = "Start work" first, "Finished" below; the rest = "Finished"
    var k0 = me ? kind() : "", st = START.indexOf(k0) >= 0, first = st && k0 !== "CUT", s = $("save"), b0 = $("start");
    b0.hidden = !me || !st; b0.className = first ? "go" : "go2"; b0.style.order = first ? "0" : "2";
    s.className = first ? "go2" : "go ok"; s.style.order = "1";
    $("fitbox").hidden = !can; if (!can) $("fit").checked = false;
    s.textContent = sure && sure === t.no + "/" + t.q ? T("anyway") : k0 === "CUT" ? "✂ " + T("cutDone") : "✓ " + T("doneAdd");
  }
  function bad(text) { var l = $("left"); l.className = "bad"; l.textContent = text; }
  var season = "", two = { S: 0, W: 0 };   // "B": summer and winter together, so many of each
  function twoBox(se) {
    var b = $("two"); b.textContent = ""; b.hidden = !se || season !== "B"; $("qtybox").hidden = !b.hidden;
    if (b.hidden) return;
    ["S", "W"].forEach(function (k) {
      var set = function (n) { return function () { two[k] = Math.max(0, Math.min(Math.floor(se[k]), two[k] + n)); left(); }; }, m = btn("−", "", set(-1)), p = btn("+", "", set(1)); m.setAttribute("aria-label", T(k) + " −"); p.setAttribute("aria-label", T(k) + " +");
      b.appendChild(el("div", "two", el("span", "", T(k), " ", ltr("/ " + P.txt(se[k]))), m, el("b", "", num(two[k])), p));
    });
  }
  // the order: the customer, its pieces and day, summer / winter, how far it is, and why it waits
  function pills(r) {
    var x = r[SEAS], f = document.createDocumentFragment(); if (!x) return f;
    ["S", "W"].forEach(function (k, i) { if (x[i] > 0) f.appendChild(el("span", "pill " + k, T(k) + " ", num(x[i]), x.length > 2 && x[2 + i] ? frag(" · " + T("cut") + " ", ltr(P.txt(x[2 + i]) + "/" + P.txt(x[i]))) : null, x.length > 2 && x[4 + i] ? frag(" · " + T("sewn") + " ", ltr(P.txt(x[4 + i]) + "/" + P.txt(x[i]))) : null)); });
    return f;
  }
  function held(r) { var h = r[HELD] || {}; return P.sum(Object.keys(h), function (k) { return h[k]; }); }
  function far(r, kk) {
    var k = kk || kind(), d = el("div", "prog"), part = function (w, done, of) { if (of > 0) { if (d.childNodes.length) d.appendChild(document.createTextNode(" · ")); d.appendChild(el("b", done >= of ? "full" : "", w + " ", ltr(P.txt(Math.max(0, done)) + "/" + P.txt(of)))); } };
    part("✂ " + T("cut"), r[3] - r[LEFT.CUT], r[3]); part("🧵 " + T("sewn"), r[3] - r[LEFT.STITCH], r[3]);
    if (k === "HINGE") part(WORDS[lang].kinds.HINGE, r[5] - r[4], r[5]); if (k === "EMBROIDERY") part(WORDS[lang].kinds.EMBROIDERY, r[14] - r[13], r[14]);
    if ((k === "BOTTOM" || k === "FINISH") && r[BOT] !== undefined) { if (r[5]) part(WORDS[lang].kinds.HINGE, r[5] - r[4], r[5]); if (r[BOT] >= 0) part(T("botDone"), r[BOT], r[3]); if (k === "FINISH") part(T("finDone"), r[FIN], r[3]); }
    if (held(r)) d.appendChild(frag((d.childNodes.length ? " · " : "") + "🔄 " + T("busy") + " ", num(held(r))));
    return d;
  }
  function due(r) { var d = P.dayOf(r[DUE]), late = d.length === 10 && d < day(); return d.length === 10 ? el("span", late ? "due late" : "due", show(d), late ? " " + T("late") : null) : null; }
  function why(r) {
    var k = kind(), n = freeOf(r);
    if (n > 0 && ready(r, k, n) > 0) return "";
    if (n <= 0 && others(r) > 0) return T("wBusy");
    if (k === "BOTTOM" || k === "FINISH") return n <= 0 && need(r, k) > 0 ? wait(r, k) : "";
    if (n <= 0) return "";
    return T(k === "STITCH" ? "wCut" : k === "HINGE" ? "wSew" : "wTail");
  }
  function about(r) {
    var b = $("about"); b.textContent = ""; b.hidden = !r; if (!r) return;
    b.appendChild(el("p", "", el("b", "", ltr(label(r[0]))), " ", r[WHO] ? el("span", "who", r[WHO]) : null, " · ", num(r[3]), " " + T("pcs")));
    var d = due(r); if (d) b.appendChild(el("p", "", d));
    b.appendChild(pills(r)); b.appendChild(far(r)); var w = why(r); if (w) b.appendChild(el("p", "why", w));
  }
  function add(e) { e.preventDefault(); enterWork(false); }
  function enterWork(start) {
    var t = typed(), r = orderRow(t.no), duo = season === "B"; if (duo) t.q = two.S + two.W;
    var fit = !start && $("fit").checked, key = t.no + "/" + t.q, all = r ? (start ? freeOf(r) : leftOf(r)) : 0;
    // only pieces that went through the step before: stitching what is cut, buttons on what is stitched (bottom / finishing: the PC's numbers)
    var may = r ? ready(r, kind(), all) : 0, say = function () { return (may < all && why(r)) || T("over", P.txt(may)); };
    if (!(t.no > 0) || t.no % 1) { bad(T("typeNo")); $("no").focus(); return; }
    if (!(t.q > 0 || (fit && t.q === 0)) || t.q * 2 % 1 || t.q > 1000) { bad(T("typeQty")); $("qty").focus(); return; }
    if (r && seasons(r) && !season && t.q > 0) { bad(T("pick")); return; }
    if (start && r && t.q > may) { bad(say()); return; }
    if (sure !== key && (!r || t.q > may)) { sure = key; left(); bad(r ? say() : T("none")); return; }
    sure = "";
    var v = { o: t.no, q: t.q, k: kind(), s: season, t: Date.now() };
    if (fit) v.fit = 1;
    if (!start && hasDay() && $("day").value) v.d = $("day").value;
    (duo ? ["S", "W"].filter(function (k) { return two[k] > 0; }) : [season]).forEach(function (k, i) {
      var x = Object.assign({}, v, { s: k }); if (duo) x.q = two[k]; if (i) delete x.fit;
      P.send(start ? "start" : "add", x, (start ? T("start") + " " : "") + "#" + t.no + " ×" + P.txt(x.q) + (duo ? " " + T(k) : "") + (x.fit ? " + " + T("fit") : ""));
    });
    $("no").value = ""; $("qty").value = "1"; $("fit").checked = false; season = "";
    left(); todo(); if (start) window.scrollTo(0, 0); else $("no").focus();
  }
  // whole pieces; below one: a half (two workers on one piece)
  function step(n) { var q = typed().q; q = isNaN(q) || !q ? 1 : n < 0 ? (q <= 1 ? 0.5 : q - 1) : q < 1 ? 1 : q + 1; $("qty").value = P.txt(q).replace(/,/g, ""); sure = ""; left(); }
  function undo(d, no, q, k) {
    P.ask(T("undoAsk"), [{ type: "info", label: frag(ltr("#" + no), " – ", show(d)) }, { k: "q", label: T("qty"), type: "num", value: q }], { ok: T("ok"), cancel: T("back"), number: T("number") },
      function (v) { return v.q <= 0 || v.q > q || v.q * 2 % 1 ? T("number") : null; },
      function (v) { P.send("undo", { o: no, q: v.q, d: d, k: k || kind() }, T("undo") + " #" + no + " ×" + P.txt(v.q)); });
  }

  // ---------------------------------------------------------------- "work for me": the open orders with pieces left for his kind, the first to deliver first
  var shown = 8, olist = "";   // "me" = what he can take now, "all" = every open order of his kind; not chosen: his, or all when nothing is ready
  function choose(no) { tab = "work"; tabs(); delete fresh[kind() + no]; $("no").value = String(no); $("qty").value = "1"; sure = season = ""; left(); $("add").scrollIntoView(); }
  function todo() {
    var box = $("todo"); box.textContent = ""; box.hidden = !me || !open;
    if (box.hidden) return;
    var all = open.map(function (r) {
      var n = freeOf(r), can = ready(r, kind(), n);
      return { no: r[0], r: r, n: can, left: need(r, kind()), d: P.dayOf(r[DUE]), fresh: fresh[kind() + r[0]] };
    }).filter(function (x) { return x.left > 0; }).sort(function (a, b) { return (b.n > 0) - (a.n > 0) || (a.d || "9").localeCompare(b.d || "9") || a.no - b.no; });
    // first "For me": only what he can do now (a tailor sees only cut pieces, buttons / bottom only stitched ones); "All open" looks ahead
    var mine = all.filter(function (x) { return x.n > 0; }), on = olist || "me", list = on === "me" ? mine : all, bar = el("div", "seg"), k = kind();
    [["me", "forMe", mine], ["all", "allOpen", all]].forEach(function (x) { var b = btn(T(x[1]) + " (" + x[2].length + ")", "chip", function () { olist = x[0]; shown = 8; todo(); }); b.id = "l" + x[0]; b.setAttribute("aria-pressed", String(on === x[0])); bar.appendChild(b); });
    box.appendChild(el("div", "lhead", el("h2", "", WORDS[lang]["lt" + k] || T("todo")), bar));
    if (!list.length) box.appendChild(el("p", "m", T("noTodo")));
    // one card per order: its number and what it means for him, the day to deliver, the customer, summer / winter, the fitting piece, how far it is
    list.slice(0, shown).forEach(function (x) {
      var d = due(x.r), late = !!d && / late/.test(d.className), w = why(x.r), b = btn(null, "item" + (x.n > 0 ? " mine1" : "") + (late ? " late" : ""), function () { choose(x.no); });
      var stt = x.n > 0 ? el("span", "st ok", T("forYou", P.txt(x.n))) : others(x.r) > 0 || held(x.r) > 0 && !w ? el("span", "st blue", "🔄 " + T("busy")) : el("span", "st", w ? (w === T("wCut") ? T("notCut") : w) : T("waitW"));
      b.appendChild(el("span", "l1", el("b", "", ltr(label(x.no))), el("span", "", stt, x.fresh ? el("span", "tag new", T("fresh1")) : null, x.n > 0 && w ? el("span", "tag", w) : null)));
      if (d) b.appendChild(el("span", "l2", el("span", d.className, T("dueW") + " "), d));
      b.appendChild(el("span", "l2", x.r[WHO] ? el("span", "who", x.r[WHO]) : null, x.r[WHO] ? " · " : null, num(x.r[3]), " " + T("pcs")));
      b.appendChild(pills(x.r));
      if (x.r[FIT] && !x.r[FITDONE]) b.appendChild(el("span", "pill fit", "🧷 " + T("fitP")));
      b.appendChild(far(x.r));
      box.appendChild(b);
    });
    if (list.length > shown) box.appendChild(btn(T("more"), "", function () { shown += 20; todo(); }));
  }
  // what can be done now: stitching what is cut, buttons on what is stitched (bottom cutting: the PC sends only stitched pieces),
  // embroidery once the stitching has started
  function ready(r, k, n) {
    if (k === "STITCH") return Math.min(n, Math.max(0, n - r[LEFT.CUT]));
    if (k === "HINGE") return Math.min(n, Math.max(0, (r[3] - r[LEFT.STITCH]) - ((r[5] || 0) - (r[4] || 0))));
    if (k === "EMBROIDERY") return r[LEFT.STITCH] < r[3] || (r[HELD] || {}).STITCH > 0 ? n : 0;
    return n;
  }

  // ---------------------------------------------------------------- new work: a sound, and the word "new" in the list
  var fresh = {}, ac = null;
  function bell() { return P.kept("bell") !== "0"; }
  function news() {
    var now = [], had = null;
    me.kinds.forEach(function (k) { open.forEach(function (r) { if (ready(r, k, (r[LEFT[k]] || 0) - ((r[HELD] || {})[k] || 0)) > 0) now.push(k + r[0]); }); });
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

  // ---------------------------------------------------------------- in his hands
  // a tailor (the stitching tab): one card per order that stays in the same place from start to ready –
  //   started → "Stitching done" → the buttons and the bottom cutting are done on his stitched pieces (the steps show how far) → "✓ Ready" in the same place
  //   (Ready only when he also does the finishing; it brings no pay of its own – the PC saves it as FINISH at rate 0)
  // other kinds: what he started, with Finished / Give back
  function going() {
    var box = $("going"); box.textContent = ""; box.hidden = true;
    if (!me) return;
    var sewTab = kind() === "STITCH", cards = sewTab ? board() : [], rest = me.now.filter(function (n) { return !(sewTab && n[1] === "STITCH"); });
    if (!cards.length && !rest.length) return;
    box.hidden = false;
    box.appendChild(el("h2", "", T(cards.length ? "myOrders" : "going"), " ", el("span", "cnt", P.txt(cards.length + rest.length))));
    cards.forEach(function (c) { box.appendChild(orderCard(c)); });
    rest.forEach(function (n) { box.appendChild(n[1] === "STITCH" ? tailor(n) : nowRow(n)); });
  }
  function nowRow(n) {
    var or = orderRow(n[0]), a = btn("✓ " + T("doneAdd"), "done", function () { finish(n); }), b = btn(T("give"), "giveb", function () { giveBack(n); });
    a.disabled = b.disabled = isBusy(n);
    return el("div", "ord in", el("div", "l1", el("b", "", ltr(label(n[0]))), or ? due(or) : null),
      el("div", "l2", or && or[WHO] ? frag(el("span", "who", or[WHO]), " · ") : null, num(n[3]), " " + T("pcs"), n[2] ? " · " + ICO[n[2]] + T(n[2]) : ""),
      el("div", "m", (me.kinds.length > 1 ? WORDS[lang].kinds[n[1]] + " · " : "") + T("since", span((Date.now() - Date.parse(n[4])) / 60000))), el("div", "acts", a, b));
  }
  // his orders: the ones in his hands, and the stitched ones not ready yet (his own pieces, from his saved stitching)
  function board() {
    var hands = {}, sew = {}, fin = {}, finOn = me.kinds.indexOf("FINISH") >= 0, out = [];
    me.now.forEach(function (n) { if (n[1] === "STITCH") (hands[n[0]] = hands[n[0]] || []).push(n); });
    if (finOn && open && me.stats) {
      ((me.stats.STITCH || {}).work || []).forEach(function (w) { sew[w[1]] = (sew[w[1]] || 0) + (+w[2] || 0); });
      ((me.stats.FINISH || {}).work || []).forEach(function (w) { fin[w[1]] = (fin[w[1]] || 0) + (+w[2] || 0); });
      // sent and not answered yet: not twice
      P.queue().forEach(function (x) { if (x.k === "add" && x.v && x.v.k === "FINISH" && (x.st === "wait" || x.st === "sent")) fin[x.v.o] = (fin[x.v.o] || 0) + (+x.v.q || 0); });
    }
    var nos = Object.keys(hands); Object.keys(sew).forEach(function (o) { if (nos.indexOf(o) < 0) nos.push(o); });
    nos.forEach(function (o) {
      var r = orderRow(+o), h = hands[o] || [], his = 0, can = 0;
      if (r && finOn) { his = Math.max(0, Math.min((sew[o] || 0) - (fin[o] || 0), need(r, "FINISH"))); can = Math.max(0, Math.min(his, r[LEFT.FINISH] || 0)); }
      if (h.length || his > 0) out.push({ no: +o, r: r, h: h, his: his, n: can, d: r ? P.dayOf(r[DUE]) : "" });
    });
    // what needs him now first: in his hands, then ready to finish, then waiting; the first to deliver first
    return out.sort(function (a, b) { return (b.h.length > 0) - (a.h.length > 0) || (b.n > 0) - (a.n > 0) || (a.d || "9").localeCompare(b.d || "9") || a.no - b.no; }).slice(0, 40);
  }
  // how far the order is: cut → stitched → buttons → bottom cutting → ready (only the steps this order has)
  function steps(c) {
    var r = c.r, ol = el("ol", "steps"), i = 0;
    if (!r) return null;
    function add(word, done, of, now) {
      if (!(of > 0)) return;
      var st = done >= of ? "ok" : now ? "now" : done > 0 ? "half" : "";
      i++; ol.appendChild(el("li", st, el("i", "", st === "ok" ? "✓" : String(i)), el("span", "", word), st !== "ok" ? el("small", "", P.txt(Math.max(0, done)) + "/" + P.txt(of)) : null));
    }
    add(T("stCut"), r[3] - r[LEFT.CUT], r[3]);
    add(T("stSew"), r[3] - r[LEFT.STITCH], r[3], c.h.length > 0);
    add(T("stBtn"), (r[5] || 0) - (r[4] || 0), r[5] || 0);
    if (r[BOT] >= 0) add(T("stBot"), r[BOT], r[3]);
    if (me.kinds.indexOf("FINISH") >= 0 && r[FIN] !== undefined) add(T("finDone"), r[FIN] || 0, r[3], c.n > 0);
    return ol;
  }
  function orderCard(c) {
    var r = c.r, d = r ? due(r) : null, tags = el("div", "tl2"), acts = el("div", "acts");
    c.h.forEach(function (n) { tags.appendChild(mineTag(n)); });
    if (c.his > 0) tags.appendChild(el("span", "pill", "✓ " + T("finMine", P.txt(c.his))));
    // the one place for his button: Stitching done → (waiting for buttons + bottom cutting) → Ready
    c.h.forEach(function (n) {
      var a = btn("🧵 " + T("sewEnd") + (c.h.length > 1 && n[2] ? " · " + T(n[2]) : ""), "done", function () { finish(n); }), b = btn(T("give") + (c.h.length > 1 && n[2] ? " · " + T(n[2]) : ""), "giveb", function () { giveBack(n); });
      a.disabled = b.disabled = isBusy(n);
      acts.appendChild(sinceLine(n)); acts.appendChild(a); acts.appendChild(b);
    });
    if (c.n > 0) acts.appendChild(btn(T("finBtn") + " (" + P.txt(c.n) + ")", "fin", function () { finishing(c); }));
    else if (c.his > 0 && !c.h.length) acts.appendChild(el("div", "waitbar", "⏳ " + wait(r, "FINISH")));
    return el("div", "ord" + (c.h.length ? " in" : c.n > 0 ? " go" : " wt"),
      el("div", "l1", el("b", "", ltr(label(c.no))), d), r ? el("div", "l2", r[WHO] ? frag(el("span", "who", r[WHO]), " · ") : null, num(r[3]), " " + T("pcs")) : null,
      steps(c), tags, acts);
  }
  // finished work that the shop's PC has not saved yet (the green "waiting for the shop" box)
  function sentq() {
    var box = $("sentq"), list = me ? P.queue().filter(function (x) { return x.k === "add" && x.v && (x.st === "wait" || x.st === "sent"); }) : [];
    box.textContent = ""; box.hidden = !list.length;
    if (box.hidden) return;
    var c = el("div", "chips");
    list.forEach(function (x) { c.appendChild(el("span", "", ltr("#" + x.v.o + " ×" + P.txt(x.v.q)))); });
    box.appendChild(el("h2", "", "✓ " + T("sentT"))); box.appendChild(c);
  }  function finishing(x) {
    P.ask(T("finBtn") + " #" + x.no, [{ type: "info", label: frag(ltr(label(x.no)), x.r[WHO] ? " " + x.r[WHO] : "") }, { k: "q", label: T("qty"), type: "num", value: x.n }],
      { ok: T("finBtn"), cancel: T("back"), number: T("number") },
      function (v) { return v.q <= 0 || v.q * 2 % 1 ? T("typeQty") : v.q > x.n ? T("over", P.txt(x.n)) : null; },
      function (v) { P.send("add", { o: x.no, q: v.q, k: "FINISH", s: "", t: Date.now() }, T("finBtn") + " #" + x.no + " ×" + P.txt(v.q)); going(); });
  }
  function isBusy(n) { return P.queue().some(function (x) { return (x.k === "drop" || x.k === "add") && x.v.o === n[0] && x.v.k === n[1] && x.v.s === n[2] && (x.st === "wait" || x.st === "sent"); }); }
  function giveBack(n) { P.ask(T("give"), [{ type: "info", label: frag(ltr("#" + n[0]), " – ", num(n[3]), " " + T("pcs")) }], { ok: T("give"), cancel: T("back"), number: T("number") }, null, function () { P.send("drop", { o: n[0], k: n[1], s: n[2] }, T("give") + " #" + n[0]); }); }
  // what a started piece brings him: per piece, or – on a target – only the pieces past the target
  function earn(n) {
    var pl = me.plan;
    if (pl && (pl[0] === "P" || rate("STITCH") > 0)) return rate("STITCH") * n[3];
    if (pl && pl[0] === "T" && pl[2] > 0 && pl[3] > 0) { var pcs = monthPcs(); return (Math.max(0, pcs + n[3] - pl[2]) - Math.max(0, pcs - pl[2])) * pl[3]; }
    return 0;
  }
  var ICO = { S: "☀ ", W: "❄ " };
  function mineTag(n) { return el("span", "pill mine", "🧵 " + T("mine2") + " ", n[2] ? ICO[n[2]] + T(n[2]) + " " : "", num(n[3])); }
  function sinceLine(n) { var m = earn(n); return el("div", "m", T("since", span((Date.now() - Date.parse(n[4])) / 60000)), m > 0 ? frag(" · ", el("b", "", sar(m))) : null); }
  // a tailor's order in hand, seen from another tab (cutting …): the same card without the steps
  function tailor(n) {
    var or = orderRow(n[0]), x = or && or[SEAS], tags = el("div", "tl2");
    if (x) ["S", "W"].forEach(function (k, i) { if (x[i] > 0) tags.appendChild(el("span", "pill " + k, ICO[k] + T(k) + " ", num(x[i]), x.length > 2 ? frag(" · ✂ ", ltr(P.txt(x[2 + i]) + "/" + P.txt(x[i]))) : null)); });
    tags.appendChild(mineTag(n));
    var a = btn("🧵 " + T("sewEnd"), "done", function () { finish(n); }), b = btn(T("give"), "giveb", function () { giveBack(n); });
    a.disabled = b.disabled = isBusy(n);
    return el("div", "ord in tl", el("div", "l1", el("b", "", ltr(label(n[0]))), or ? due(or) : null), or && or[WHO] ? el("div", "l2", el("span", "who", or[WHO]), " · ", num(or[3]), " " + T("pcs")) : null, tags, sinceLine(n), el("div", "acts", a, b));
  }  function finish(n) {
    var r = orderRow(n[0]), fit = r && r[FIT] && (n[1] === "CUT" ? !r[FITCUT] && !r[FITDONE] : n[1] === "STITCH" && !r[FITDONE]);
    P.ask(T("finish") + " #" + n[0], [{ type: "info", label: T("since", span((Date.now() - Date.parse(n[4])) / 60000)) }, { k: "q", label: T("qty"), type: "num", value: n[3] }].concat(fit ? [{ k: "fit", label: T("fit"), type: "check" }] : []),
      { ok: T("finish"), cancel: T("back"), number: T("number") },
      function (v) { return v.q <= 0 || v.q * 2 % 1 ? T("typeQty") : v.q > n[3] ? T("over", P.txt(n[3])) : null; },
      function (v) { var x = { o: n[0], q: v.q, k: n[1], s: n[2], t: Date.now() }; if (v.fit) x.fit = 1; P.send("add", x, T("finish") + " #" + n[0] + " ×" + P.txt(v.q)); });
  }
  function kinds() {
    var b = $("kinds"); b.hidden = !me || shownKinds().length < 2; b.textContent = "";
    if (!b.hidden) shownKinds().forEach(function (k) { var c = btn(kname(k), "chip", function () { P.keep("kind", k); sure = season = ""; shown = 8; draw(); }); c.setAttribute("aria-pressed", String(k === kind())); b.appendChild(c); });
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
  function row(w, k) {   // [day, order, pieces, summer, winter, minutes, of them from this app]
    k = k || kind();
    var r0 = orderRow(w[1]), rt = rate(k), more = [k === "FINISH" && together() ? "✓ " + T("finDone") : "", r0 && r0[WHO], parts(w[3], w[4]), w[5] ? T("took") + " " + span(w[5]) : ""].filter(Boolean).join(" · "), own = w[6] === undefined ? w[2] : w[6];
    var r = el("div", "row", el("b", "", ltr("#" + w[1])), el("span", "", num(w[2]), " " + T("pcs"), rt ? frag(" × ", num(rt), " = ", el("b", "", sar(w[2] * rt))) : null, more ? el("small", "m", el("br"), more) : null));
    if (own > 0 && w[0] >= P.add(day(), -(me.undo || 0))) {
      var b = btn(T("undo"), "", function () { undo(w[0], w[1], own, k); }); b.setAttribute("aria-label", T("undo") + " #" + w[1]); r.appendChild(b);
      if (k === "HINGE" || k === "EMBROIDERY") r.appendChild(btn(T("newDay"), "ed", function () { move(w[0], w[1], k); }));
    }
    return r;
  }
  function move(d, no, k) {
    P.ask(T("rightDay"), [{ type: "info", label: frag(ltr("#" + no), " – ", show(d)) }, { k: "to", label: T("day"), type: "date", value: d }], { ok: T("save"), cancel: T("back"), number: T("number") },
      function (v) { return !v.to || v.to === d || v.to > day() || v.to < P.add(day(), -60) ? T("otherDay") : null; },
      function (v) { P.send("move", { o: no, d: d, to: v.to, k: k }, T("newDay") + " #" + no); });
  }
  function tbl(head, rows) {
    var t = el("table"), h = el("tr"), b = el("tbody");
    head.forEach(function (x, i) { var c = el("th", i ? "n" : "", x); c.scope = "col"; h.appendChild(c); });
    t.appendChild(el("thead", "", h));
    rows.forEach(function (r) { var x = el("tr"); r.forEach(function (c, i) { x.appendChild(el("td", i ? "n" : "", c)); }); b.appendChild(x); });
    t.appendChild(b);
    return el("div", "wrap", t);
  }
  var fmode = "month", fday = "", fmonth = "";   // his work of: a day, a month, everything
  function tot(text, v, cls) { return el("div", "tot " + (cls || ""), el("span", "", text), el("b", "", v)); }
  function payOf(m) { return (me.pay || []).filter(function (p) { return p[0] === m; })[0]; }   // [month, work, salary, extra, bonus, deduction, absence, advance part, net, paid, left, advance left]
  function counted() { return me.kinds.filter(function (k) { return k !== "FINISH"; }); }   // finishing: his own pieces again, never counted twice
  function monthPcs() { var m = day().slice(0, 7); return P.sum(counted(), function (k) { return P.sum(((me.stats[k] || {}).months || []).filter(function (x) { return x[0] === m; }), function (x) { return x[1]; }); }); }
  function head() {   // this month at a glance
    var m = day().slice(0, 7), s = $("sum"), g = $("goal"), p = payOf(m), month = function (k) { return P.sum(((me.stats[k] || {}).months || []).filter(function (x) { return x[0] === m; }), function (x) { return x[1]; }); }, box = function (v, t, c) { return el("div", c || "", el("b", "", v), el("span", "", t)); };
    s.textContent = g.textContent = ""; s.hidden = false;
    var pcs = P.sum(counted(), month);
    var ks = shownKinds(), fin = function (k) { return k === "STITCH" && together() ? " · ✓ " + T("finDone") + " " + P.txt(month("FINISH")) : ""; };
    if (ks.length > 1) ks.slice(0, 3).forEach(function (k) { s.appendChild(box(num(month(k)), frag(kname(k), rate(k) ? frag(" · ", sar(month(k) * rate(k))) : "", fin(k)))); }); else s.appendChild(box(num(pcs), frag(T("monthPcs"), fin(ks[0]))));
    if (p) { s.appendChild(box(num(p[1] + p[2] + p[3] + p[4]), T("earned"))); s.appendChild(box(num(p[10]), T("toGet"), "get")); }
    s.style.gridTemplateColumns = "repeat(" + (s.children.length === 4 ? 2 : Math.min(3, s.children.length)) + ",minmax(0,1fr))";
    var pl = me.plan; g.hidden = !pl || pl[0] === "P"; if (g.hidden) return;
    var of = pl[0] === "T" ? pl[2] : 0;
    g.appendChild(el("p", "", T("salary") + " ", sar(pl[1]), of ? frag(" · " + T("goal") + " ", num(of), " " + T("pcs")) : "", of && pl[3] > 0 ? " · " + T("perExtra", P.txt(pl[3])) : ""));
    if (of) { var bar = el("i"); bar.style.width = Math.min(100, Math.round(pcs / of * 100)) + "%"; g.appendChild(el("div", "track", bar)); g.appendChild(el("span", "m", ltr(P.txt(pcs) + " / " + P.txt(of)), " · " + (pcs < of ? T("goalLeft", P.txt(of - pcs)) : T("extra", P.txt(pcs - of)) + (pl[3] ? " × " + P.txt(pl[3]) : "")))); }
  }
  function filters() {
    var b = $("flt"), d = $("fd"), m = $("fm"), s = stats(); if (!fday) fday = day(); if (!fmonth) fmonth = day().slice(0, 7);
    $("wq").placeholder = T("find1"); $("wq").setAttribute("aria-label", T("find1")); b.textContent = "";
    [["day", "date1"], ["month", "month"], ["all", "all1"]].forEach(function (x) { var c = btn(T(x[1]), "chip", function () { fmode = x[0]; mine(); }); c.setAttribute("aria-pressed", String(fmode === x[0])); b.appendChild(c); });
    d.hidden = fmode !== "day"; d.value = fday; d.max = day(); d.setAttribute("aria-label", T("date1"));
    var ms = s.months.map(function (x) { return x[0]; }); [day().slice(0, 7), fmonth].forEach(function (x) { if (ms.indexOf(x) < 0) ms.unshift(x); });
    m.hidden = fmode !== "month"; m.textContent = ""; m.setAttribute("aria-label", T("month")); ms.forEach(function (x) { var o = el("option", "", x.slice(5) + "-" + x.slice(0, 4)); o.value = x; m.appendChild(o); }); m.value = fmonth;
  }
  function mine() {
    filters();
    var box = $("mine"), s = stats(), q = P.digits($("wq").value).replace(/\D/g, "").replace(/^0+/, "");
    box.textContent = ""; $("flt").hidden = !!q; if (q) $("fd").hidden = $("fm").hidden = true;
    if (q) {   // everything he made on the orders that start with this number
      var by = {}, n = 0; me.kinds.forEach(function (k) { ((me.stats[k] || {}).work || []).forEach(function (w) { if (String(w[1]).indexOf(q) === 0) (by[w[1]] = by[w[1]] || []).push([w, k]); }); });
      Object.keys(by).sort(function (a, b) { return b - a; }).slice(0, 30).forEach(function (o) {
        var r = orderRow(+o), c = el("section", "card", el("h2", "", ltr(label(o)), r && r[WHO] ? " " + r[WHO] : "")); n++; if (r) { c.appendChild(el("p", "m", num(r[3]), " " + T("pcs"))); if (due(r)) c.appendChild(el("p", "", due(r))); }
        by[o].forEach(function (x) { c.appendChild(el("div", "dayh", show(x[0][0]), WORDS[lang].kinds[x[1]])); c.appendChild(row(x[0], x[1])); }); box.appendChild(c);
      });
      if (!n) box.appendChild(el("p", "m", T("none2"))); return;
    }
    var list = s.work.filter(function (w) { return fmode === "all" || (fmode === "day" ? w[0] === fday : w[0].slice(0, 7) === fmonth); }), days = [], pcs = fmode === "day" ? P.sum(list, function (w) { return w[2]; }) : P.sum(s.months, function (m) { return fmode === "all" || m[0] === fmonth ? m[1] : 0; }), rt = rate(kind()), p = fmode === "month" ? payOf(fmonth) : null, names = WORDS[lang].payRows;
    var c = el("section", "card", el("div", "big", num(pcs), el("span", "m", " " + T("pcs")))), sw = parts(P.sum(list, function (w) { return w[3]; }), P.sum(list, function (w) { return w[4]; })), min = P.sum(list, function (w) { return w[5]; });
    if (sw || min) c.appendChild(el("p", "m", [sw, min ? T("took") + " " + span(min) : ""].filter(Boolean).join(" · ")));
    // stitching & finishing in one tab: his finishing of the same time, and those entries in the list (to take a wrong one off)
    var fs = kind() === "STITCH" && together() ? me.stats.FINISH || { months: [], work: [] } : null, fl = fs ? fs.work.filter(function (w) { return fmode === "all" || (fmode === "day" ? w[0] === fday : w[0].slice(0, 7) === fmonth); }) : [];
    if (fs) c.appendChild(el("p", "m", "✓ " + T("finDone") + ": ", num(fmode === "day" ? P.sum(fl, function (w) { return w[2]; }) : P.sum(fs.months, function (m) { return fmode === "all" || m[0] === fmonth ? m[1] : 0; })), " " + T("pcs")));
    if (p) { for (var i = 1; i <= 9; i++) if (p[i] && i !== 8) c.appendChild(tot(names[i - 1], frag(i >= 5 ? "− " : "", sar(p[i])), i >= 5 ? "bad" : "")); c.appendChild(tot(T("toGet"), sar(p[10]), "end")); }
    else if (rt) c.appendChild(tot(T("earned"), sar(pcs * rt), "end"));
    box.appendChild(c);
    list.concat(fl).forEach(function (w) { if (days.indexOf(w[0]) < 0) days.push(w[0]); });
    days.sort(function (a, b) { return b.localeCompare(a); });
    if (!days.length) box.appendChild(el("p", "m", T(pcs ? "old3" : "none2")));
    else { var l = el("section", "card"); days.forEach(function (d) { var ws = list.filter(function (w) { return w[0] === d; }); l.appendChild(el("div", "dayh", el("span", "", d === day() ? T("today") + " " : "", show(d)), num(P.sum(ws, function (w) { return w[2]; })))); ws.forEach(function (w) { l.appendChild(row(w)); }); fl.filter(function (w) { return w[0] === d; }).forEach(function (w) { l.appendChild(row(w, "FINISH")); }); }); box.appendChild(l); }
    if (s.months.length) box.appendChild(el("section", "card", el("h2", "", T("months")), tbl([T("month"), T("qty"), T("S"), T("W"), T("orders"), T("alts")], s.months.map(function (m) { return [ym(m[0]), num(m[1]), num(m[5]), num(m[6]), num(m[2]), num(m[3])]; }))));
  }
  // what he got, his bonuses and deductions
  function cash() {
    var box = $("pcash"); box.textContent = ""; if (!me.pay) return;
    var p = me.pay, names = WORDS[lang].payRows, all = me.money || [], m0 = day().slice(0, 7), of = function (ks) { return P.sum(all.filter(function (m) { return m[1] === m0 && ks.indexOf(m[2]) >= 0; }), function (m) { return m[3]; }); };
    box.appendChild(el("section", "card", el("h2", "", ym(m0)), tot(T("given"), sar(of(["PAID", "ADV"])), "paid"), tot(WORDS[lang].money.BONUS, sar(of(["BONUS"])), "okk"), tot(WORDS[lang].money.DED, frag("− ", sar(of(["DED"]))), "bad")));
    box.appendChild(el("section", "card", el("h2", "", T("pay")), tbl([""].concat(p.map(function (m) { return ym(m[0]); })), names.map(function (n, i) { return [n].concat(p.map(function (m) { return num(m[i + 1]); })); })
      .filter(function (r, i) { return (i >= 7 && i <= 9) || p.some(function (m) { return m[i + 1]; }); }))));
    box.appendChild(el("section", "card", el("h2", "", T("entries")), all.length ? tbl([T("day0"), T("what"), T("sum")], all.map(function (m) { return [show(m[0]), frag(WORDS[lang].money[m[2]] || m[2], m[4] ? " – " + m[4] : ""), el("b", m[2] === "DED" ? "bad" : "", num(m[3]))]; })) : el("p", "m", T("empty"))));
  }
  var tab = "work";
  function tabs() {
    var n = $("tabs"); n.textContent = ""; if (tab === "cash" && !me.pay) tab = "work";
    [["work", "➕ " + T("tWork") + (me.now.length ? " (" + me.now.length + ")" : "")], ["mine", T("tMine")]].concat(me.pay ? [["cash", T("tCash")]] : []).forEach(function (x) {
      var b = btn(x[1], "", function () { tab = x[0]; tabs(); window.scrollTo(0, 0); }); b.id = "t" + x[0]; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(tab === x[0])); n.appendChild(b);
      $("p" + x[0]).hidden = tab !== x[0];
    });
    if (!me.pay) $("pcash").hidden = true;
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
    [["ltitle", "title"], ["lpin", "pin"], ["lgo", "enter"], ["lagain", "again"], ["tno", "no"], ["tqty", "qty"], ["tday", "day"], ["tfit", "fit"], ["reload", "reload"], ["out", "out"], ["findb", "findB"], ["nohint", "noHint"], ["hello", "hello"]].forEach(function (x) { $(x[0]).textContent = T(x[1]); });
    $("scan").textContent = "📷 " + T("scan"); $("start").textContent = "▶ " + T("start");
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
    $("tabs").hidden = !me; $("sum").hidden = $("goal").hidden = !me;
    $("hello").hidden = !me; $("bshop").textContent = me && me.shop || T("title");
    if (!me) { $("pwork").hidden = $("pmine").hidden = $("pcash").hidden = true; $("av").textContent = ""; $("name").textContent = T("title"); $("kind").textContent = ""; return; }
    $("name").textContent = me.name; $("av").textContent = (String(me.name).trim().charAt(0) || "?").toUpperCase();
    $("kind").textContent = shownKinds().map(kname).join(" · ");
    $("daybox").hidden = !hasDay();
    if (hasDay()) { var b = $("day"); b.max = day(); b.min = P.add(day(), -62); if (!b.value || document.activeElement !== b && b.value > b.max) b.value = day(); }
    if (!$("qty").value) $("qty").value = "1";
    $("scan").hidden = !canScan();
    tabs(); kinds(); head(); left(); going(); sentq(); todo(); mine(); cash();
  }
  function login(msg) {
    $("app").hidden = true; $("login").hidden = false; fresh = {}; tab = "work"; olist = ""; $("wq").value = ""; $("sum").textContent = $("goal").textContent = $("pcash").textContent = $("about").textContent = $("mine").textContent = $("going").textContent = $("todo").textContent = $("had").textContent = "";
    words();
    $("lerr").hidden = !msg; $("lerr").textContent = msg || "";
    $("lform").hidden = !P.cfg || halted; $("lagain").hidden = !halted;
    if (P.cfg && !halted) { $("lname").value = P.cfg.email; $("pin").focus(); }
    who();
  }
  // whose link this is: the name in the link (new links), else the one kept from his last sign-in on this phone
  function who() {
    var w = null; try { w = JSON.parse(P.kept("who") || "null"); } catch (e) { }
    var name = P.cfg && P.cfg.name || w && w.n || "", shop = w && w.s || "";
    $("lwho").hidden = !P.cfg || !name;
    $("lwname").textContent = name; $("lwshop").textContent = shop; $("lav").textContent = (String(name).trim().charAt(0) || "?").toUpperCase();
  }
  function out(msg) { halted = P.hold = false; P.signOut(); me = open = null; at = ""; P.keep("me", null); P.keep("open", null); login(msg); }
  function enter() { $("login").hidden = true; $("app").hidden = false; kept(); draw(); load(); P.flush(true); }

  // ---------------------------------------------------------------- start
  document.querySelectorAll(".lang").forEach(function (s) {
    Object.keys(NAMES).forEach(function (k) { var x = el("option", "", NAMES[k]); x.value = k; s.appendChild(x); });
    s.onchange = function () { lang = this.value; P.keep("lang", lang); if ($("app").hidden) login(!P.cfg ? T("bad") : halted ? T("stopped") : ""); else draw(); };
  });
  $("lform").addEventListener("submit", async function (e) {
    e.preventDefault();
    var b = $("lgo"), pin = P.digits($("pin").value).trim();
    b.disabled = true; $("lerr").hidden = true;
    try { await P.signIn("aw-" + pin, true); $("pin").value = ""; enter(); }
    catch (x) { var w = P.why(x); $("lerr").textContent = w ? T(w) : "Firebase " + x.code + " " + x.text; $("lerr").hidden = false; }
    b.disabled = false;
  });
  $("lagain").onclick = function () { load(); };
  $("add").addEventListener("submit", add);
  $("no").oninput = $("qty").oninput = function () { sure = ""; left(); };
  $("scan").onclick = scan;
  $("findb").onclick = function () { var n = typed().no; if (!(n > 0)) { bad(T("typeNo")); $("no").focus(); return; } sure = ""; left(); ($("about").hidden ? $("left") : $("about")).scrollIntoView({ block: "nearest" }); };
  $("wq").oninput = function () { mine(); };
  $("fd").onchange = function () { if (this.value) { fday = this.value; mine(); } };
  $("fm").onchange = function () { fmonth = this.value; mine(); };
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
  function quiet() { return document.hidden || P.asking() || ($("app").hidden && !halted); }
  // with the sound on it goes on looking while another app is in front (as long as the phone lets it)
  setInterval(function () { if (!quiet() || (document.hidden && bell() && me && !$("app").hidden)) load(); }, 60000);
  document.addEventListener("visibilitychange", function () { if (!quiet()) { load(); P.flush(true); } });
})();
