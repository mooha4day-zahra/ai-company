/* ============================================================
   تشغيل الموقع — بيقرأ كل حاجة من config.js
   ============================================================ */
(function () {
  "use strict";

  var S = window.SITE;
  var app = document.getElementById("app");
  var header = document.getElementById("header");
  var footer = document.getElementById("footer");

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function mailLink(subject) {
    return "mailto:" + S.contact.emailPublic + (subject ? "?subject=" + encodeURIComponent(subject) : "");
  }
  function fbLink() {
    return S.contact.facebook || "#/contact";
  }
  function bdiNums(str) {
    return String(str == null ? "" : str).replace(/([\u0660-\u0669\u06F0-\u06F90-9]+(?:[-\u2013][\u0660-\u0669\u06F0-\u06F90-9]+)*)/g, function (m) {
      return '<bdi dir="ltr">' + m + "</bdi>";
    });
  }
  function arNum(n) {
    var map = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
    return String(n).replace(/[0-9]/g, function (d) { return map[Number(d)]; });
  }
  function priceLine(s) {
    if (!s || !s.price) return "";
    return 'يبدأ من <b>' + bdiNums(s.price.from) + "</b>";
  }
  function serviceById(id) {
    for (var i = 0; i < S.services.length; i++) if (S.services[i].id === id) return S.services[i];
    return null;
  }

  var ICONS = {
    image: '<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3h13A2.5 2.5 0 0 1 21 5.5v13A2.5 2.5 0 0 1 18.5 21h-13A2.5 2.5 0 0 1 3 18.5v-13Z"/><circle cx="8.5" cy="9" r="1.6"/><path d="m4 17 4.5-4.5 3 3L15 11l5 5"/>',
    play: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m10 9.5 4.5 2.5L10 14.5z"/>',
    pen: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m14.5 6.5 3 3"/>',
    palette: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9.5" r="1.2"/><circle cx="15" cy="9.5" r="1.2"/><circle cx="9.5" cy="15" r="1.2"/><path d="M12 21a3 3 0 0 1 0-6"/>',
    code: '<path d="m9 8-4 4 4 4"/><path d="m15 8 4 4-4 4"/>',
    bolt: '<path d="M13 2 4.5 13.5H11l-1 8.5L19 10h-6.5L13 2Z"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v3M14 3v3M10 18v3M14 18v3M3 10h3M3 14h3M18 10h3M18 14h3"/>',
    cap: '<path d="m2.5 8.5 9.5-5 9.5 5-9.5 5-9.5-5Z"/><path d="M6.5 10.8V16c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-5.2"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z"/>',
    phone: '<path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L16 12l4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 5.2 2 2 0 0 1 5.5 3Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.5 2"/>',
    pin: '<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    wa: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 20.5 11.6Z"/><path d="M8.8 8.2c.3-.6.6-.6 1-.6h.5c.2 0 .4 0 .6.5l.7 1.6c.1.3 0 .5-.1.7l-.4.5c-.2.2-.2.4 0 .7a6 6 0 0 0 2.6 2.2c.3.1.5.1.7-.1l.5-.6c.2-.2.4-.2.7-.1l1.5.7c.3.1.5.2.5.4a1.7 1.7 0 0 1-1.2 1.6 3.4 3.4 0 0 1-2-.2 10 10 0 0 1-4.9-4.3 3.4 3.4 0 0 1-.3-2.4Z"/>',
    check: '<path d="m4 12.5 5 5L20 6.5"/>',
    facebook: '<path d="M14.6 4.2h-2.1c-1.8 0-2.8 1.1-2.8 2.9V10H7.4v2.7h2.3V21h2.9v-8.3h2.6l.4-2.7h-3V7.4c0-.5.2-.7.8-.7h2.2V4.2Z"/>'
  };
  function icon(name, cls) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"' + (cls ? ' class="' + cls + '"' : "") + ">" + (ICONS[name] || ICONS.bolt) + "</svg>";
  }

  /* ---------- header / footer ---------- */
  var NAV = [
    ["#/", "الرئيسية"],
    ["#/services", "الخدمات"],
    ["#/pricing", "الأسعار"],
    ["#/portfolio", "أعمالنا"],
    ["#/products", "منتجاتنا"],
    ["#/academy", "الأكاديمية"],
    ["#/contact", "تواصل"]
  ];

  function renderChrome() {
    var b = S.brand, c = S.contact;
    var navHtml = NAV.map(function (n) {
      return '<a href="' + n[0] + '" data-nav="' + n[0] + '">' + esc(n[1]) + "</a>";
    }).join("");

    header.innerHTML =
      '<div class="wrap hdr__in">' +
        '<a class="brand" href="#/">' +
          '<img class="brand__mark" src="assets/logo.svg" alt="" width="36" height="36">' +
          '<span class="brand__txt">' +
            '<span class="brand__name" data-brand-name>' + esc(b.nameAr) + "</span>" +
            '<span class="brand__en" data-brand-en>' + esc(b.nameEn) + "</span>" +
          "</span>" +
        "</a>" +
        '<nav class="nav" aria-label="التنقل">' + navHtml + "</nav>" +
        '<a class="btn btn--primary hdr__cta" href="#/request">اطلب خدمتك</a>' +
        '<button class="burger" id="burger" aria-label="القائمة" aria-expanded="false"><span></span></button>' +
      "</div>" +
      '<div class="mnav" id="mnav">' +
        NAV.map(function (n) { return '<a href="' + n[0] + '">' + esc(n[1]) + "<span>←</span></a>"; }).join("") +
        '<a href="#/request">اطلب خدمتك<span>←</span></a>' +
        '<a class="btn btn--ghost btn--block" href="' + fbLink() + '" target="_blank" rel="noopener">كلّمنا على فيسبوك</a>' +
      "</div>";

    var year = new Date().getFullYear();
    footer.innerHTML =
      '<div class="wrap">' +
        '<div class="ftr__grid">' +
          '<div class="ftr__brand">' +
            '<a class="brand" href="#/">' +
              '<img class="brand__mark" src="assets/logo.svg" alt="" width="36" height="36">' +
              '<span class="brand__txt"><span class="brand__name">' + esc(b.nameAr) + '</span><span class="brand__en">' + esc(b.nameEn) + "</span></span>" +
            "</a>" +
            "<p>" + esc(b.shortDesc) + "</p>" +
          "</div>" +
          '<div><h4>الخدمات</h4><div class="ftr__links">' +
            S.services.map(function (s) {
              return '<a href="#/services/' + s.id + '">' + esc(s.title) + "</a>";
            }).join("") +
            '<a href="#/services">كل الخدمات</a>' +
          "</div></div>" +
          '<div><h4>الشركة</h4><div class="ftr__links">' +
            '<a href="#/about">من نحن</a><a href="#/pricing">الأسعار</a><a href="#/portfolio">أعمالنا</a>' +
            '<a href="#/products">منتجاتنا</a><a href="#/academy">الأكاديمية</a><a href="#/tools">أدوات الذكاء الاصطناعي</a>' +
            '<a href="#/request">اطلب خدمتك</a>' +
          "</div></div>" +
          '<div><h4>تواصل</h4><div class="ftr__links">' +
            (c.emailPublic ? '<a href="' + mailLink() + '">' + esc(c.emailPublic) + "</a>" : "") +
            (c.facebook ? '<a href="' + esc(c.facebook) + '" target="_blank" rel="noopener">فيسبوك</a>' : "") +
            "<span style=\"font-size:13.5px;color:var(--muted)\">" + esc(c.location) + "</span>" +
          "</div></div>" +
        "</div>" +
        '<div class="ftr__bottom"><span>© ' + year + " " + esc(b.nameAr) + "</span><span>" + esc(c.hours) + "</span></div>" +
      "</div>";

    var burger = document.getElementById("burger");
    burger.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.getElementById("mnav").addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        document.body.classList.remove("nav-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- shared blocks ---------- */
  function ctaBand() {
    return '<div class="band reveal">' +
      "<h2>عندك فكرة أو مشروع؟ خلينا نبدأ</h2>" +
      "<p>ابعت تفاصيل طلبك في دقيقة، وهيظهرلك رقم طلب على طول، وبنرد عليك في أقرب وقت.</p>" +
      '<div class="band__actions">' +
        '<a class="btn btn--primary" href="#/request">اطلب خدمتك</a>' +
        '<a class="btn btn--ghost" href="' + fbLink() + '" target="_blank" rel="noopener">' + icon("facebook") + " كلّمنا على فيسبوك</a>" +
      "</div></div>";
  }

  function serviceCards() {
    return '<div class="grid grid--4">' + S.services.map(function (s) {
      return '<a class="card reveal" href="#/services/' + s.id + '">' +
        '<div class="card__ico">' + icon(s.icon) + "</div>" +
        "<h3>" + esc(s.title) + "</h3>" +
        "<p>" + esc(s.short) + "</p>" +
        '<span class="card__more">التفاصيل</span>' +
      "</a>";
    }).join("") + "</div>";
  }

  /* ---------- pages ---------- */
  var PAGES = {};

  PAGES[""] = PAGES["/"] = function () {
    var b = S.brand;
    return '<section class="hero"><div class="wrap"><div class="hero__grid">' +
      "<div>" +
        '<span class="badge-line"><span class="dot"></span> ' + esc(S.contact.replyNote) + "</span>" +
        "<h1>" + esc(b.tagline) + "</h1>" +
        "<p>" + esc(b.shortDesc) + "</p>" +
        '<div class="hero__actions">' +
          '<a class="btn btn--primary" href="#/request">اطلب خدمتك</a>' +
          '<a class="btn btn--ghost" href="#/services">شوف الخدمات</a>' +
        "</div>" +
        '<div class="hero__meta">' +
          "<span>" + icon("check") + "شغل عربي بالكامل</span>" +
          "<span>" + icon("check") + "تسليم ملفات نهائية</span>" +
          "<span>" + icon("check") + "أسعار البداية معلنة على الموقع</span>" +
        "</div>" +
        '<div class="stats">' +
          '<div class="stat"><b>٨</b><span>خدمات جاهزة</span></div>' +
          '<div class="stat"><b>٤٤</b><span>كتابًا في مكتبة زهرة</span></div>' +
        "</div>" +
      "</div>" +
      '<div class="hero__art">' +
        '<div class="orb"></div>' +
        '<div class="art-card">' +
          '<div class="art-card__row"><div class="art-card__ico">' + icon("image") + '</div><div><div class="art-card__t">تصميم صور وإعلانات</div><div class="art-card__s">نماذج جاهزة للنشر</div></div><span class="art-card__badge">مطلوب</span></div>' +
          '<div class="art-card__row"><div class="art-card__ico">' + icon("play") + '</div><div><div class="art-card__t">فيديو وريلز</div><div class="art-card__s">مشاهد + مونتاج + صوت</div></div><span class="art-card__badge">جاري</span></div>' +
          '<div class="art-card__row"><div class="art-card__ico">' + icon("web") + '</div><div><div class="art-card__t">موقع أو متجر</div><div class="art-card__s">بيشتغل على الموبايل</div></div><span class="art-card__badge">تم</span></div>' +
          '<div class="art-card__row"><div class="art-card__ico">' + icon("bolt") + '</div><div><div class="art-card__t">أتمتة المهام</div><div class="art-card__s">طلبات وردود وتقارير</div></div><span class="art-card__badge">تم</span></div>' +
        "</div>" +
      "</div>" +
    "</div></div></section>" +

    '<section class="section"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">خدماتنا</span><h2 class="h2">إيه اللي بنعمله</h2>' +
      '<p class="lead">كل خدمة بتتنفذ بخطوات واضحة: بتطلب، بنرد بعرض سعر، بنشتغل، وبتستلم الملفات النهائية.</p></div>' +
      '<div style="margin-top:28px">' + serviceCards() + "</div>" +
    "</div></section>" +

    '<section class="section"><div class="wrap">' +
      '<div class="reveal" style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between">' +
        "<div><span class=\"eyebrow\">أعمالنا</span><h2 class=\"h2\">شغل منفّذ ومنشور</h2>" +
        '<p class="lead">كتب أطفال مطبوعة، فيديوهات منشورة، وتطبيق شغال — كلها من إنتاجنا.</p></div>' +
        '<a class="btn btn--ghost" href="#/portfolio">كل الأعمال</a>' +
      "</div>" +
      '<div class="grid grid--3" style="margin-top:26px">' + S.portfolio.slice(0, 3).map(workCard).join("") + "</div>" +
    "</div></section>" +

    '<section class="section"><div class="wrap">' + samplesBlock() + "</div></section>" +

    '<section class="section"><div class="wrap">' + productsBlock() + "</div></section>" +

    '<section class="section section--tight"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">بنشتغل إزاي</span><h2 class="h2">تلات خطوات وتبدأ</h2>' +
      '<p class="lead">من أول رسالة لحد أول نتيجة — من غير لف ودوران.</p></div>' +
      '<div class="steps" style="margin-top:24px">' + S.steps.map(function (st) {
        return '<div class="step reveal"><h3>' + esc(st.title) + "</h3><p>" + esc(st.desc) + "</p></div>";
      }).join("") + "</div>" +
    "</div></section>" +

    '<section class="section section--tight"><div class="wrap">' + ctaBand() + "</div></section>";
  };

  function sampleCard(sm) {
    var pair = sm.images.length > 1;
    var imgs = sm.images.map(function (src, i) {
      return '<img src="' + esc(src) + '" alt="' + esc(sm.alt) + (pair ? " — لقطة " + (i + 1) : "") + '" loading="lazy" decoding="async">';
    }).join("");
    return '<article class="sample reveal">' +
      '<div class="sample__media' + (pair ? " sample__media--pair" : "") + '">' + imgs + "</div>" +
      '<div class="sample__body">' +
        '<span class="sample__tag">نموذج عمل</span>' +
        "<h3>" + esc(sm.title) + "</h3>" +
        "<p>" + esc(sm.caption) + "</p>" +
        (sm.link ? '<a class="sample__link" href="' + esc(sm.link) + '" target="_blank" rel="noopener">' + esc(sm.linkLabel || "شوف النموذج") + " ↗</a>" : "") +
      "</div></article>";
  }

  function samplesBlock() {
    return '<div class="reveal" style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between">' +
        "<div><span class=\"eyebrow\">نماذج</span><h2 class=\"h2\">نماذج عمل من تصميمنا</h2>" +
        '<p class="lead">أربعة نماذج زي اللي بنسلّمها: إعلان، هوية، قالب منشور، وصفحة ويب. دي نماذج من إنتاجنا، مش شغل عملاء.</p></div>' +
      "</div>" +
      '<div class="grid grid--4 samples" style="margin-top:26px">' + S.samples.map(sampleCard).join("") + "</div>";
  }

  function kindLabel(key) {
    for (var i = 0; i < S.productKinds.length; i++) if (S.productKinds[i].key === key) return S.productKinds[i].label;
    return "";
  }

  function productCard(p) {
    var buy = p.amazon || p.contact || "#";
    return '<article class="product reveal">' +
      '<a class="product__cover" href="' + esc(buy) + '" target="_blank" rel="noopener"><img src="' + esc(p.image) + '" alt="' + esc(p.titleAr || p.title) + '" loading="lazy" decoding="async"></a>' +
      '<div class="product__body">' +
        '<span class="product__kind">' + esc(kindLabel(p.kind)) + "</span>" +
        "<h3>" + esc(p.titleAr || p.title) + "</h3>" +
        '<div class="product__en" dir="ltr">' + esc(p.title) + "</div>" +
        '<div class="product__sub">' + esc(p.sub) + (p.format ? " · " + esc(p.format) : "") + "</div>" +
        "<p>" + esc(p.desc) + "</p>" +
        '<div class="product__foot">' +
          '<span class="product__price"><bdi dir="ltr">' + esc(p.price) + "</bdi></span>" +
          '<a class="btn btn--primary btn--sm" href="' + esc(buy) + '" target="_blank" rel="noopener">اشترِ من أمازون</a>' +
        "</div>" +
      "</div></article>";
  }

  function productsBlock() {
    return '<div class="reveal" style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between">' +
        "<div><span class=\"eyebrow\">منتجاتنا</span><h2 class=\"h2\">كتب منشورة على أمازون</h2>" +
        '<p class="lead">كتب أطفال اتعملت هنا واتنشرت على أمازون. الشراء من أمازون مباشرة.</p></div>' +
      "</div>" +
      '<div class="products__grid">' + S.products.map(productCard).join("") + "</div>" +
      '<p class="products__note">نعرض هنا ' + arNum(S.products.length) + " عناوين من أصل ٤٤ كتابًا في مكتبة زهرة — " +
        '<a href="' + esc(S.links.library || "#") + '" target="_blank" rel="noopener">شوف المكتبة كلها</a>.</p>' +
      '<p class="products__note products__note--sm">الأسعار بالدولار، والشراء من أمازون الأمريكي (amazon.com).</p>';
  }

  PAGES["/sellers"] = function () {
    return '<section class="section"><div class="wrap" style="max-width:820px">' +
      '<div class="reveal"><span class="eyebrow">للبائعين</span><h1 class="h2">اعرض منتجك هنا</h1>' +
      '<p class="lead">الموقع بيعرض المنتجات بس. البيع والدفع بينك وبين العميل مباشرة — إحنا مش بنستلم فلوس ومش مسؤولين عن الشحن أو الاتفاق.</p></div>' +
      '<div class="grid" style="gap:12px;margin-top:26px">' +
        '<div class="value reveal"><h3>١. تبعت لنا المنتج</h3><p>صورة، اسم، وصف في سطر، السعر، وطريقة التواصل معاك (إيميل أو صفحتك).</p></div>' +
        '<div class="value reveal"><h3>٢. بننشره بكود</h3><p>كل بائع بياخد كود قصير، وبيتكتب على منتجاته وعلى زرار «كلم البائع». الكود بيعرّفنا إن الاستفسار جاي من الموقع.</p></div>' +
        '<div class="value reveal"><h3>٣. العميل يكلمك أنت</h3><p>العميل بيضغط «كلم البائع» والرسالة بتوصلك وفيها الكود واسم المنتج — تتفقوا وتستلموا بينكم.</p></div>' +
        '<div class="value reveal"><h3>٤. عمولة ١٠٪ على الطلبات</h3><p>العمولة ١٠٪ على الطلبات اللي بتوصلك بكود الموقع، وبتتحسب آخر الشهر بالاتفاق معاك.</p></div>' +
      "</div>" +
      '<div class="band reveal" style="margin-top:26px">' +
        "<h2>جاهز تعرض منتجك؟</h2><p>ابعتلنا بيانات المنتج وأول كود هيطلعلك على طول.</p>" +
        '<div class="band__actions"><a class="btn btn--primary" href="#/request?type=seller">ابعت بيانات منتجك</a></div>' +
      "</div>" +
      '<p class="muted" style="font-size:12.5px;margin-top:18px">العمولة ١٠٪ على الطلبات اللي بتوصل البائع بكود الموقع، وبتتحسب آخر الشهر بالاتفاق مع البائع. مفيش رسوم على النشر ولا على التسجيل.</p>' +
    "</div></section>";
  };

  PAGES["/products"] = function () {
    return '<section class="section"><div class="wrap">' + productsBlock() + "</div></section>" +
      '<section class="section section--tight"><div class="wrap">' + ctaBand() + "</div></section>";
  };

  function workCard(w, full) {
    var href = w.link ? (S.links[w.link] || w.link) : "#/portfolio";
    var ext = !!w.link && href.indexOf("http") === 0;
    return '<a class="work reveal" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" +
      '<div class="work__img' + (w.fit === "contain" ? " work__img--contain" : "") + (w.video ? " work__img--reel" : "") + '"><img src="' + esc(w.image) + '" alt="' + esc(w.title) + '" loading="lazy">' +
        '<span class="work__kind">' + (w.kind === "client" ? "عمل عميل" : "من إنتاجنا") + "</span>" +
        (w.video ? '<span class="work__play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg></span>' : "") + "</div>" +
      '<div class="work__body"><h3>' + esc(w.title) + "</h3>" +
      '<div class="work__sub">' + esc(w.sub) + "</div>" +
      "<p>" + esc(w.desc) + "</p>" +
      '<div class="tags">' + (w.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
      (w.link ? '<span class="work__link">' + esc(w.linkLabel || "زيارة") + " ↗</span>" : "") +
      "</div></a>";
  }

  PAGES["/about"] = function () {
    var b = S.brand;
    return '<section class="section"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">من نحن</span><h1 class="h2">' + esc(b.nameAr) + " — ذكاء اصطناعي بيشتغل لصاحب المشروع الصغير</h1>" +
      '<p class="lead">' + esc(b.shortDesc) + "</p></div>" +
      '<div class="about-grid" style="margin-top:34px">' +
        '<div class="reveal">' +
          '<p class="lead" style="margin-bottom:18px">بدأنا من شغل حقيقي: كتب أطفال بتتطبع، وفيديوهات تعليمية بتتنشر كل أسبوع، وتطبيق بيستخدمه ناس فعلاً. الأدوات اللي بنشتغل بيها هي نفس الأدوات اللي بنعلّمها لعملائنا.</p>' +
          '<p class="lead" style="margin-bottom:18px">مش بنبيع «ذكاء اصطناعي» ككلمة. بنبيع نتيجة: إعلان بيجيب استفسارات، كتاب جاهز للطباعة، موقع بيشتغل على الموبايل، وشغل متكرر بقى بيمشي لوحده.</p>' +
          '<p class="lead">فريق صغير متخصص + أدوات حديثة، وشغل بجودة عالية بسعر مشروع صغير. وكل ملف بنسلّمه بيوصلك بصيغته النهائية.</p>' +
        "</div>" +
        '<div class="grid" style="gap:12px">' +
          '<div class="value reveal"><h3>سعر واضح من الأول</h3><p>أسعار البداية منشورة على الموقع، والباقات مكتوبة بالتفصيل.</p></div>' +
          '<div class="value reveal"><h3>مواعيد بنلتزم بيها</h3><p>المدة بتتحدد في العرض، وبنبلّغك لو حصل أي تغيير.</p></div>' +
          '<div class="value reveal"><h3>ملفات نهائية</h3><p>بتاخد الملفات النهائية بصيغتها، وتقدر تكمل بنفسك.</p></div>' +
          '<div class="value reveal"><h3>عربي صح</h3><p>تصميم من اليمين للشمال، ونصوص مكتوبة بلغة عميلك.</p></div>' +
        "</div>" +
      "</div>" +
    "</div></section>" +
    '<section class="section section--tight"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">بنشتغل إزاي</span><h2 class="h2">تلات خطوات بس</h2></div>' +
      '<div class="steps" style="margin-top:24px">' + S.steps.map(function (s) {
        return '<div class="step reveal"><h3>' + esc(s.title) + "</h3><p>" + esc(s.desc) + "</p></div>";
      }).join("") + "</div>" +
    "</div></section>" +
    '<section class="section section--tight"><div class="wrap">' + ctaBand() + "</div></section>";
  };

  PAGES["/services"] = function () {
    return '<section class="section"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">الخدمات</span><h1 class="h2">ثماني خدمات، وكل واحدة ليها تسليم واضح</h1>' +
      '<p class="lead">اختار الخدمة اللي تهمك وشوف التفاصيل، أو ابعت طلبك على طول.</p></div>' +
      '<div style="margin-top:30px">' + serviceCards() + "</div>" +
    "</div></section>" +
    '<section class="section section--tight"><div class="wrap">' + ctaBand() + "</div></section>";
  };

  PAGES["/services/:id"] = function (id) {
    var s = serviceById(id);
    if (!s) return PAGES["/services"]();
    return '<section class="section"><div class="wrap">' +
      '<a href="#/services" style="font-size:13.5px;color:var(--muted)">→ كل الخدمات</a>' +
      '<div class="about-grid" style="margin-top:18px">' +
        "<div>" +
          '<div class="card__ico">' + icon(s.icon) + "</div>" +
          '<h1 class="h2">' + esc(s.title) + "</h1>" +
          '<p class="lead">' + esc(s.short) + "</p>" +
          '<div class="aside-card" style="margin-top:24px"><h3>اللي بتاخده</h3><ol>' +
            s.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") +
          "</ol></div>" +
          '<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px">' +
            '<a class="btn btn--primary" href="#/request?service=' + s.id + '">اطلب هذه الخدمة</a>' +
            '<a class="btn btn--ghost" href="' + mailLink("استفسار عن خدمة: " + s.title) + '">' + icon("mail") + " اسأل على الإيميل</a>" +
          "</div>" +
        "</div>" +
        '<div class="grid" style="gap:12px;align-content:start">' +
          '<div class="value"><h3>السعر</h3><p class="price-strong">' + (s.price ? bdiNums(s.price.from) : "بيتحدد في عرض السعر") + "</p>" +
            (s.price && s.price.note ? '<p style="font-size:12.5px;color:var(--muted);margin-top:4px">' + esc(s.price.note) + "</p>" : "") +
            (s.price && s.price.packages.length ? '<p style="font-size:13px;color:#C9D4EC;margin-top:10px">' + s.price.packages.map(bdiNums).join("<br>") + "</p>" : "") +
          "</div>" +
          '<div class="value"><h3>مش شامل</h3><p>' + (s.price ? esc(s.price.notIncluded) : "—") + "</p></div>" +
          '<div class="value"><h3>الملفات اللي بتتسلّم</h3><p>' + esc(s.files || "بتتفق في العرض.") + "</p></div>" +
          '<div class="value"><h3>التعديلات</h3><p>' + esc(s.revisions || "بتتفق في العرض.") + "</p></div>" +
          '<div class="value"><h3>المدة</h3><p>' + esc(s.duration || "بتتفق في العرض.") + "</p></div>" +
          '<div class="value"><h3>الدفع</h3><p>' + esc(s.payment || "بعد الموافقة على العرض.") + "</p></div>" +
        "</div>" +
      "</div>" +
    "</div></section>";
  };

  PAGES["/pricing"] = function () {
    var paid = S.services.filter(function (s) { return s.id !== "training"; });
    return '<section class="section"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">الأسعار</span><h1 class="h2">أسعار البداية</h1>' +
      '<p class="lead">دي أسعار البداية لكل خدمة، بالجنيه المصري. السعر النهائي بيتحدد في عرض سعر مكتوب بعد ما نشوف تفاصيل طلبك.</p></div>' +
      '<div class="grid grid--2" style="margin-top:30px">' + paid.map(function (s) {
        var p = s.price || {};
        return '<div class="price-card reveal">' +
          '<h3>' + esc(s.title) + "</h3>" +
          '<div class="price-card__from">' + priceLine(s) + "</div>" +
          (p.note ? '<div class="price-card__note">' + esc(p.note) + "</div>" : "") +
          (p.packages && p.packages.length ? '<ul class="price-card__list">' + p.packages.map(function (x) { return "<li>" + bdiNums(x) + "</li>"; }).join("") + "</ul>" : "") +
          '<ul class="price-card__terms">' +
            "<li><b>المدة:</b> " + esc(s.duration || "بتتفق في العرض.") + "</li>" +
            "<li><b>التعديلات:</b> " + esc(s.revisions || "بتتفق في العرض.") + "</li>" +
            "<li><b>الدفع:</b> " + esc(s.payment || "بعد الموافقة على العرض.") + "</li>" +
          "</ul>" +
          '<div class="price-card__not"><b>مش شامل:</b> ' + esc(p.notIncluded || "—") + "</div>" +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">' +
            '<a class="btn btn--primary" href="#/request?service=' + s.id + '">اطلب الخدمة</a>' +
            '<a class="btn btn--ghost" href="#/services/' + s.id + '">التفاصيل</a>' +
          "</div>" +
        "</div>";
      }).join("") + "</div>" +
      '<div class="price-card reveal" style="margin-top:18px">' +
        "<h3>التدريب والأكاديمية</h3>" +
        '<p style="font-size:13.8px;color:var(--muted);margin-top:8px">أسعار التدريب انتقلت لصفحة الأكاديمية: ١٠٠٠ ج للفرد، وأقل طلب ٤٠٠٠ ج (٤ أفراد)، وورشة فريق حتى ١٠ أفراد بـ١٠٠٠٠ ج.</p>' +
        '<div style="margin-top:14px"><a class="btn btn--ghost" href="#/academy">شوف الأكاديمية</a></div>' +
      "</div>" +
      '<div class="reveal" style="margin-top:22px;font-size:13px;color:var(--muted)">الأسعار بالجنيه المصري، ومش شاملة أي اشتراكات أو تكاليف طرف ثالث إلا لو مكتوب غير كده في العرض.</div>' +
    "</div></section>" + '<section class="section section--tight"><div class="wrap">' + ctaBand() + "</div></section>";
  };

  PAGES["/portfolio"] = function (query) {
    var tab = (query && query.tab) === "samples" ? "samples" : "work";
    var tabs = '<div class="tabs reveal">' +
        '<a class="tab' + (tab === "work" ? " is-on" : "") + '" href="#/portfolio">شغل منفّذ ومنشور</a>' +
        '<a class="tab' + (tab === "samples" ? " is-on" : "") + '" href="#/portfolio?tab=samples">نماذج من إنتاجنا</a>' +
      "</div>";
    var head = tab === "work"
      ? '<div class="reveal"><span class="eyebrow">أعمالنا</span><h1 class="h2">شغل منفّذ ومنشور</h1>' +
        '<p class="lead">كتب مطبوعة، فيديوهات منشورة، وتطبيق شغال — كلها من إنتاجنا. دوس على أي عمل تشوفه من الأصل.</p></div>'
      : '<div class="reveal"><span class="eyebrow">نماذج</span><h1 class="h2">نماذج عمل من تصميمنا</h1>' +
        '<p class="lead">أربعة نماذج زي اللي بنسلّمها: إعلان، هوية، قالب منشور، وصفحة ويب. دي نماذج من إنتاجنا، مش شغل عملاء.</p></div>';
    var body = tab === "work"
      ? '<div class="grid grid--2" style="margin-top:30px">' + S.portfolio.map(function (w) { return workCard(w, true); }).join("") + "</div>"
      : '<div class="grid grid--4 samples" style="margin-top:30px">' + S.samples.map(sampleCard).join("") + "</div>";
    return '<section class="section"><div class="wrap">' + head + tabs + body + "</div></section>" +
      '<section class="section section--tight"><div class="wrap">' + ctaBand() + "</div></section>";
  };

  PAGES["/samples"] = function () { return PAGES["/portfolio"]({ tab: "samples" }); };

  PAGES["/tools"] = function () {
    return '<section class="section"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">أدوات الذكاء الاصطناعي</span><h1 class="h2">أدوات بنستخدمها فعلاً — وكلها ليها نسخة مجانية</h1>' +
      '<p class="lead">مش محتاج تدفع عشان تبدأ. دي الأدوات اللي بنشتغل بيها في الشغل اليومي، ومكتبة أوامر جاهزة تنسخها وتستخدمها.</p></div>' +
      '<p class="tools__note">النسخ المجانية محدودة وبتتغير من وقت للتاني، والأرقام والحدود بتتحدد من الأداة نفسها. آخر تحديث للقائمة: ' + esc(S.toolsUpdated || "") + ".</p>" +
      '<div class="grid grid--2" style="margin-top:22px">' + S.tools.map(function (t, i) {
        return '<a class="tool reveal" href="' + esc(t.url) + '" target="_blank" rel="noopener">' +
          '<div class="tool__ico">' + (i + 1) + "</div>" +
          "<div><h3>" + esc(t.name) + '<span class="pill">' + esc(t.tag) + '</span><span class="tool__ext">رابط خارجي ↗</span></h3>' +
          "<p>" + esc(t.desc) + "</p></div></a>";
      }).join("") + "</div>" +
    "</div></section>" +
    '<section class="section section--tight"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">مكتبة الأوامر</span><h2 class="h2">أوامر جاهزة انسخها</h2>' +
      '<p class="lead">غيّر اللي بين الأقواس [ ] وحط تفاصيلك. دوس «نسخ» وروح الصقها في أي أداة.</p></div>' +
      '<div class="grid grid--2" style="margin-top:24px">' + S.prompts.map(function (p, i) {
        return '<div class="prompt reveal">' +
          '<div class="prompt__head"><div><h3>' + esc(p.title) + '</h3><div class="prompt__use">' + esc(p.use) + "</div></div>" +
          '<button class="copy" data-copy="p' + i + '">نسخ</button></div>' +
          '<div class="prompt__text" id="p' + i + '">' + esc(p.text) + "</div>" +
        "</div>";
      }).join("") + "</div>" +
    "</div></section>" +
    '<section class="section section--tight"><div class="wrap">' + ctaBand() + "</div></section>";
  };

  PAGES["/academy"] = function () {
    return '<section class="section"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">الأكاديمية</span><h1 class="h2">تعلّم استخدام الأدوات بنفسك</h1>' +
      '<p class="lead">تدريب عملي على مشروعك أنت، مش أمثلة نظرية. فردي أو لفريق العمل، أونلاين أو حضوري في القاهرة.</p></div>' +
      '<div class="grid grid--2" style="margin-top:30px">' + S.academy.map(function (c) {
        return '<div class="course reveal"><h3>' + esc(c.title) + "</h3><p>" + esc(c.desc) + "</p>" +
          "<ul>" + c.items.map(function (it) { return "<li>" + esc(it) + "</li>"; }).join("") + "</ul>" +
          '<div class="course__meta">' +
            '<div class="course__price">' + bdiNums(c.price || "") + "</div>" +
            (c.format ? '<div class="course__line">' + esc(c.format) + "</div>" : "") +
            (c.bundle ? '<div class="course__line">' + bdiNums(c.bundle) + "</div>" : "") +
          "</div></div>";
      }).join("") + "</div>" +
      '<div class="band reveal" style="margin-top:32px">' +
        "<h2>عايز تحجز مكان؟</h2><p>ابعت طلب تدريب وفيه: مجالك، عدد الأشخاص، والمستوى الحالي. وهنبعت لك الخطة والمواعيد والسعر.</p>" +
        '<div class="band__actions"><a class="btn btn--primary" href="#/request?service=training">اطلب تدريب</a></div>' +
      "</div>" +
    "</div></section>";
  };

  PAGES["/contact"] = function () {
    var c = S.contact;
    return '<section class="section"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">تواصل</span><h1 class="h2">كلّمنا</h1>' +
      '<p class="lead">أسرع طريقة للرد: ابعت من صفحة «اطلب خدمتك» وهتاخد رقم طلب في نفس اللحظة. ولو عندك سؤال بسيط، الإيميل أو صفحة فيسبوك بيوصلوا لنفس المكان.</p></div>' +
      '<div class="grid grid--2" style="margin-top:30px">' +
        '<a class="contact-card reveal" href="' + mailLink("استفسار عن خدمة") + '"><div class="contact-card__ico">' + icon("mail") + '</div><div><h3>إيميل</h3><b dir="ltr">' + esc(c.emailPublic) + "</b></div></a>" +
        '<a class="contact-card reveal" href="' + fbLink() + '" target="_blank" rel="noopener"><div class="contact-card__ico">' + icon("facebook") + '</div><div><h3>فيسبوك</h3><b>ابعت لنا رسالة على الصفحة</b></div></a>' +
        '<div class="contact-card reveal"><div class="contact-card__ico">' + icon("clock") + '</div><div><h3>مواعيد العمل</h3><b>' + esc(c.hours) + "</b></div></div>" +
        '<div class="contact-card reveal"><div class="contact-card__ico">' + icon("pin") + '</div><div><h3>المكان</h3><b>' + esc(c.location) + "</b></div></div>" +
      "</div>" +
      '<div style="margin-top:22px"><a class="btn btn--primary" href="#/request">اطلب خدمتك</a></div>' +
    "</div></section>";
  };

  /* ---------- request page ---------- */
  var selectedFiles = [];

  PAGES["/request"] = function (query) {
    var seller = !!(query && query.type === "seller");
    var pre = (query && query.service) || (seller ? "other" : "");
    return '<section class="section"><div class="wrap">' +
      '<div class="reveal" style="margin-bottom:26px"><span class="eyebrow">اطلب خدمتك</span><h1 class="h2">ابعت طلبك، وهتاخد رقم طلب في نفس اللحظة</h1>' +
      (seller ? '<div class="seller-note">ده طلب عرض منتج للبيع. اكتب اسم المنتج، وصفه في سطر، السعر، ولينك الشراء لو موجود — وهيوصلك على الإيميل بنفس الرقم.</div>' : '') +
      '<p class="lead">اكتب تفاصيل طلبك هنا، وهيظهرلك رقم طلب على طول. بعدها ابعت الملفات على الإيميل واكتب الرقم في الموضوع، وعرض السعر بيوصلك على الإيميل أو فيسبوك.</p></div>' +
      '<div class="form-wrap">' +
        '<div class="form" id="formBox">' +
          '<form id="reqForm" method="post" enctype="multipart/form-data" action="' + esc(S.form.endpoint) + '" novalidate>' +
            '<div class="field"><label for="f-service">الخدمة <span class="req">*</span></label>' +
              '<select class="select" id="f-service" required>' +
                '<option value="">اختار الخدمة</option>' +
                S.services.map(function (s) {
                  return '<option value="' + s.id + '"' + (s.id === pre ? " selected" : "") + ">" + esc(s.title) + "</option>";
                }).join("") +
                '<option value="other"' + (pre === "other" ? " selected" : "") + ">شيء آخر / مش متأكد</option>" +
              "</select>" +
              '<p class="svc-hint" id="svcPrice"></p></div>' +
            '<div class="row">' +
              '<div class="field"><label for="f-name">الاسم <span class="req">*</span></label><input class="input" id="f-name" name="name" autocomplete="name" required></div>' +
              '<div class="field"><label for="f-phone">رقم موبايل <span class="hint">(اختياري — لو تحب نكلمك)</span></label><input class="input" id="f-phone" name="phone" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr"></div>' +
            "</div>" +
            '<div class="row">' +
              '<div class="field"><label for="f-email">إيميل <span class="hint">(اختياري)</span></label><input class="input" id="f-email" name="email" type="email" autocomplete="email" dir="ltr"></div>' +
              '<div class="field"><label for="f-budget">الميزانية <span class="hint">(اختياري)</span></label>' +
                '<select class="select" id="f-budget" name="budget">' +
                  '<option value="">مش محدد</option><option>أقل من ٢٠٠٠ جنيه</option><option>٢٠٠٠ – ٥٠٠٠ جنيه</option>' +
                  "<option>٥٠٠٠ – ١٠٠٠٠ جنيه</option><option>أكتر من ١٠٠٠٠ جنيه</option><option>محتاج تقترحوا عليّا</option>" +
                "</select></div>" +
            "</div>" +
            '<div class="field"><label for="f-deadline">محتاجه إمتى؟ <span class="hint">(اختياري)</span></label><input class="input" id="f-deadline" name="deadline" type="text" inputmode="numeric" placeholder="يوم / شهر / سنة" autocomplete="off"><div class="field__hint">مثال: <bdi dir="ltr">٢٥ / ١٢ / ٢٠٢٦</bdi> — أو اكتب «مش مستعجل».</div></div>' +
            '<div class="field"><label for="f-details">تفاصيل الطلب <span class="req">*</span></label>' +
              '<textarea class="textarea" id="f-details" name="details" placeholder="اكتب: المشروع/المنتج، الجمهور، واللي محتاجه بالظبط. كل تفصيلة بتساعدنا نجيب السعر صح من أول مرة." required></textarea></div>' +
            '<div class="field"><label>ملفات المشروع <span class="hint">(اختياري)</span></label>' +
              '<div class="upload-note"><p><b>إمتى تبعت الملفات؟</b> ابعت الطلب الأول وخد رقمك، وبعدها ابعت الملفات على الإيميل <bdi dir="ltr">' + esc(S.contact.emailPublic) + '</bdi> واكتب رقم الطلب في موضوع الرسالة — كده الملفات بتوصلنا كاملة ومن غير حد أقصى للحجم.</p>' +
              '<a class="btn btn--ghost" href="' + mailLink("ملفات طلب — اكتب رقم الطلب هنا") + '">' + icon("mail") + ' ابعت الملفات على الإيميل</a></div></div>' +
            '<input type="hidden" name="_subject" id="f-subject" value="طلب جديد">' +
            '<input type="hidden" name="_next" id="f-next" value="">' +
            '<input type="hidden" name="_template" value="table">' +
            '<input type="hidden" name="_captcha" value="false">' +
            '<input type="hidden" name="request_number" id="f-reqno" value="">' +
            '<input type="hidden" name="service" id="f-service-title" value="">' +
            (seller ? '<input type="hidden" name="request_type" value="عرض منتج — بائع">' : "") +
            '<input class="hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">' +
            '<div class="err" id="formErr"></div>' +
            '<button class="btn btn--primary btn--block" type="submit" id="submitBtn">ابعت الطلب</button>' +
            '<p class="form__note">الموقع صفحة ثابتة: مفيش قاعدة بيانات ومفيش تخزين على الموقع. لما تضغط «ابعت الطلب» بياناتك بتتبعت على طول على إيميل ذكاء مصر عن طريق خدمة FormSubmit، واللي بيشوفها هو صاحب الإيميل بس. مش بنشاركها مع أي طرف آخر.</p>' +
            (S.contact.emailPublic
              ? '<p class="form__alt">لا يناسبك النموذج؟ ابعت طلبك على إيميل <a href="mailto:' + esc(S.contact.emailPublic) + "?subject=" + encodeURIComponent("طلب خدمة — " + S.brand.nameAr) + '" dir="ltr">' + esc(S.contact.emailPublic) + "</a> واكتب فيه تفاصيل المشروع ووسيلة تواصل تفضلها.</p>"
              : "") +
          "</form>" +
        "</div>" +
        '<div class="grid" style="gap:12px;align-content:start">' +
          '<div class="aside-card"><h3>إيه اللي بيحصل بعد كده</h3><ol>' +
            "<li><b>١. رقم طلب فوري</b>بيظهر على الشاشة، وتقدر تحتفظ بيه وتتابع بيه. وابعت الملفات بعدها على الإيميل بنفس الرقم.</li>" +
            "<li><b>٢. مراجعة</b>بنقرأ طلبك وملفاتك، ولو فيه حاجة ناقصة بنسأل.</li>" +
            "<li><b>٣. عرض سعر</b>مكتوب: الشغل بالتفصيل، المدة، والسعر النهائي.</li>" +
            "<li><b>٤. الموافقة والبدء</b>مفيش شغل قبل ما توافق على العرض.</li>" +
          "</ol></div>" +
          '<div class="aside-card"><h3>متابعة طلب قديم</h3>' +
            '<p style="font-size:13px;color:var(--muted);margin-bottom:10px">اكتب رقم الطلب اللي خدته (مثال: <bdi dir="ltr">' + esc(S.form.requestPrefix) + '-261219-4821</bdi>).</p>' +
            '<div style="display:flex;gap:8px"><input class="input" id="trackInput" placeholder="' + esc(S.form.requestPrefix) + '-..." dir="ltr" style="flex:1"><button class="btn btn--ghost" id="trackBtn">اعرف الحالة</button></div>' +
            '<div id="trackOut"></div>' +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div></section>";
  };

  /* ---------- form behaviour ---------- */
  function makeRequestNumber() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    var rnd = Math.floor(1000 + Math.random() * 9000);
    return S.form.requestPrefix + "-" + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + "-" + rnd;
  }

  function totalSize(files) {
    var t = 0;
    for (var i = 0; i < files.length; i++) t += files[i].size;
    return t;
  }

  function renderFiles() {
    var box = document.getElementById("fileList");
    if (!box) return;
    box.innerHTML = selectedFiles.map(function (f, i) {
      return '<div class="file"><span>' + (f.type.indexOf("image") === 0 ? "🖼" : "📄") + '</span><span class="file__n">' + esc(f.name) +
        '</span><span style="color:var(--muted)">' + (f.size / 1048576).toFixed(1) + ' MB</span><button type="button" class="file__x" data-i="' + i + '">×</button></div>';
    }).join("");
    Array.prototype.forEach.call(box.querySelectorAll(".file__x"), function (b) {
      b.addEventListener("click", function () {
        selectedFiles.splice(Number(b.getAttribute("data-i")), 1);
        renderFiles();
      });
    });
  }

  function showErr(msg) {
    var e = document.getElementById("formErr");
    if (!e) return;
    e.textContent = msg;
    e.classList.add("show");
    e.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function clearErr() {
    var e = document.getElementById("formErr");
    if (e) e.classList.remove("show");
  }

  function bindForm() {
    selectedFiles = [];
    var form = document.getElementById("reqForm");
    if (!form) return;

    var svcSel = document.getElementById("f-service");
    var svcHint = document.getElementById("svcPrice");
    function refreshHint() {
      var s = serviceById(svcSel.value);
      if (s && s.price && svcHint) {
        svcHint.innerHTML = "يبدأ من <b>" + bdiNums(s.price.from) + "</b>" + (s.price.note ? " · " + esc(s.price.note) : "");
      } else if (svcHint) { svcHint.innerHTML = ""; }
    }
    if (svcSel) { svcSel.addEventListener("change", refreshHint); refreshHint(); }

    form.addEventListener("submit", function (e) {
      clearErr();
      var service = document.getElementById("f-service").value;
      var name = document.getElementById("f-name").value.trim();
      var phone = document.getElementById("f-phone").value.trim();
      var email = document.getElementById("f-email").value.trim();
      var details = document.getElementById("f-details").value.trim();
      var budget = document.getElementById("f-budget").value;
      var deadline = document.getElementById("f-deadline").value;

      if (!service) { e.preventDefault(); return showErr("اختار الخدمة الأول."); }
      if (name.length < 2) { e.preventDefault(); return showErr("اكتب اسمك."); }
      if (phone && !/^[0-9+\s()-]{8,20}$/.test(phone)) { e.preventDefault(); return showErr("رقم الموبايل مش صحيح. اكتبه بالشكل ده: 01xxxxxxxxx أو سيبه فاضي."); }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { e.preventDefault(); return showErr("الإيميل مش صحيح."); }
      if (details.length < 15) { e.preventDefault(); return showErr("اكتب تفاصيل أوضح (١٥ حرف على الأقل) عشان نقدر نسعّر صح."); }

      var svcTitle = service === "other" ? "طلب عام / مش متأكد" : (serviceById(service) || {}).title;
      var reqNo = makeRequestNumber();

      document.getElementById("f-subject").value = seller
        ? "طلب عرض منتج (بائع) " + reqNo
        : "طلب جديد " + reqNo + " — " + svcTitle;
      document.getElementById("f-reqno").value = reqNo;
      document.getElementById("f-service-title").value = svcTitle;
      var base = location.href.split("#")[0].split("?")[0].replace(/[^/]*$/, "");
      document.getElementById("f-next").value = base + "thanks.html?n=" + encodeURIComponent(reqNo);
      try { localStorage.setItem("lastRequest", reqNo); } catch (err) {}

      var btn = document.getElementById("submitBtn");
      btn.disabled = true;
      btn.innerHTML = '<span class="spin"></span> بنبعت...';
      // native POST: the browser leaves the page for FormSubmit and lands on thanks.html
    });

    var tb = document.getElementById("trackBtn");
    if (tb) {
      var ti = document.getElementById("trackInput");
      try {
        var last = localStorage.getItem("lastRequest");
        if (last && !ti.value) ti.value = last;
      } catch (err) {}
      tb.addEventListener("click", function () { track(ti.value.trim()); });
      ti.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); track(ti.value.trim()); } });
    }
  }

  function copyText(txt, btn) {
    var done = function () {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = "تم النسخ ✓";
      btn.classList.add("is-done");
      setTimeout(function () { btn.textContent = old; btn.classList.remove("is-done"); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(function () { legacyCopy(txt); done(); });
    } else { legacyCopy(txt); done(); }
  }
  function legacyCopy(txt) {
    var ta = document.createElement("textarea");
    ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  var STATUS_LABELS = {
    new: "تم الاستلام",
    reviewing: "تحت المراجعة",
    quote_sent: "اتبعث عرض السعر",
    approved: "تمت الموافقة — جاري التنفيذ",
    in_progress: "جاري التنفيذ",
    delivered: "تم التسليم",
    cancelled: "ملغي"
  };

  function track(no) {
    var out = document.getElementById("trackOut");
    if (!out) return;
    if (!no) { out.innerHTML = '<div class="status">اكتب رقم الطلب الأول.</div>'; return; }
    out.innerHTML = '<div class="status">بندوّر على الطلب…</div>';
    fetch("status.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var rec = (data.requests || {})[no.toUpperCase()] || (data.requests || {})[no];
        if (!rec) {
          out.innerHTML = '<div class="status">مفيش تحديث مسجل بالرقم ده لحد الآن. لو لسه بعت الطلب، ممكن يكون تحت المراجعة — ابعت لنا على الإيميل واكتب الرقم.<br><a class="btn btn--ghost" style="margin-top:12px" href="' +
            mailLink("متابعة طلب رقم " + no) + '">متابعة على الإيميل</a></div>';
          return;
        }
        var label = STATUS_LABELS[rec.status] || rec.status;
        out.innerHTML = '<div class="status"><div class="status__row"><span class="status__badge">' + esc(label) + "</span>" +
          (rec.updated ? '<span style="color:var(--muted);font-size:12px">' + esc(rec.updated) + "</span>" : "") + "</div>" +
          (rec.note ? "<div>" + esc(rec.note) + "</div>" : "") + "</div>";
      })
      .catch(function () {
        out.innerHTML = '<div class="status">مش قادرين نقرا الحالة دلوقتي. ابعت لنا على الإيميل واكتب رقم الطلب.</div>';
      });
  }

  /* ---------- router ---------- */
  function parseHash() {
    var seed = "";
    var qs = {};
    try {
      var sp = new URLSearchParams(location.search);
      seed = sp.get("r") || "";
      sp.forEach(function (v, k) { if (k !== "r") qs[k] = v; });
    } catch (e) {}
    var h = seed ? seed : (location.hash.replace(/^#/, "") || "/");
    var qi = h.indexOf("?");
    var path = qi >= 0 ? h.slice(0, qi) : h;
    var query = {};
    if (qi >= 0) {
      h.slice(qi + 1).split("&").forEach(function (kv) {
        var p = kv.split("=");
        query[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || "");
      });
    }
    Object.keys(qs).forEach(function (k) { if (!(k in query)) query[k] = qs[k]; });
    if (path === "" || path === "/") return { path: "/", key: "/", query: query };
    return { path: path, key: path, query: query };
  }

  function render() {
    var r = parseHash();
    var html;
    if (PAGES[r.key]) html = PAGES[r.key](r.query);
    else if (/^\/services\/[^/]+$/.test(r.key)) html = PAGES["/services/:id"](r.key.split("/")[2]);
    else html = '<section class="section"><div class="wrap center"><h1 class="h2">الصفحة مش موجودة</h1><p class="lead">بس تقدر تروح للرئيسية.</p><a class="btn btn--primary" style="margin-top:20px" href="#/">الرئيسية</a></div></section>';

    app.innerHTML = html;

    var activeKey = r.key.indexOf("/services") === 0 ? "#/services" : (r.key === "/samples" ? "#/portfolio" : "#" + r.key);
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-nav") === activeKey);
    });

    window.scrollTo({ top: 0, behavior: "auto" });
    document.body.classList.remove("nav-open");

    if (r.key === "/request") bindForm();

    Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (b) {
      b.addEventListener("click", function () {
        var el = document.getElementById(b.getAttribute("data-copy"));
        copyText(el.textContent, b);
      });
    });

    observe();
    setTitle(r.key);
  }

  var DESCRIPTIONS = {
    "/": "شركة ذكاء اصطناعي مصرية للمشروعات الصغيرة: إعلانات وصور، ريلز وفيديو، محتوى، هويات، مواقع ومتاجر، وأتمتة. اطلب من الموقع واخد رقم طلب وعرض سعر مكتوب.",
    "/services": "ثماني خدمات ذكاء اصطناعي للمشروعات الصغيرة في مصر، بأسعار بداية واضحة وتسليم محدد.",
    "/pricing": "أسعار البداية لخدمات ذكاء مصر بالجنيه المصري: تصميم، فيديو، محتوى، هوية، مواقع، أتمتة، حلول AI، وتدريب.",
    "/sellers": "اعرض منتجك على ذكاء مصر: إحنا بنعرض بس، والبيع بينك وبين العميل، وعمولة ١٠٪ على الطلبات اللي جاية بكود الموقع.",
    "/products": "كتب أطفال منشورة على أمازون: كراسة الحروف العربية، الحيوانات مع زهرة، أصدقاء الألعاب، حيوانات وفواكه، وزهرة وأصدقاؤها — بأسعار أمازون بالدولار.",
    "/portfolio": "شغل منفّذ ومنشور: مكتبة زهرة للأطفال، سلسلة زهرة وبينو على يوتيوب، كتب تلوين جاهزة للنشر، وريل مخبز النور.",
    "/tools": "أدوات ذكاء اصطناعي مجانية بنستخدمها فعلاً، ومكتبة أوامر عربية جاهزة للنسخ.",
    "/academy": "تدريب عملي على أدوات الذكاء الاصطناعي للأفراد والفرق، على مشروعك أنت.",
    "/request": "اطلب خدمتك في دقيقة: اختار الخدمة، اكتب تفاصيلك، وخد رقم طلب على طول وعرض سعر مكتوب.",
    "/contact": "تواصل مع ذكاء مصر على الإيميل أو فيسبوك، أو ابعت طلبك من الموقع.",
    "/about": "مين ذكاء مصر وإزاي بنشتغل: فريق صغير، أدوات حديثة، وسعر واضح قبل أي شغل."
  };
  function setTitle(key) {
    var b = S.brand;
    var map = {
      "/": b.nameAr + " — " + b.tagline,
      "/about": "من نحن — " + b.nameAr,
      "/services": "الخدمات — " + b.nameAr,
      "/pricing": "الأسعار — " + b.nameAr,
      "/portfolio": "أعمالنا — " + b.nameAr,
      "/samples": "نماذج من إنتاجنا — " + b.nameAr,
      "/products": "منتجاتنا — " + b.nameAr,
      "/sellers": "للبائعين — " + b.nameAr,
      "/samples": "أعمالنا — " + b.nameAr,
      "/tools": "أدوات الذكاء الاصطناعي — " + b.nameAr,
      "/academy": "الأكاديمية — " + b.nameAr,
      "/request": "اطلب خدمتك — " + b.nameAr,
      "/contact": "تواصل معنا — " + b.nameAr
    };
    if (key.indexOf("/services/") === 0) {
      var sv = serviceById(key.split("/")[2]);
      if (sv) {
        document.title = sv.title + " — " + b.nameAr;
        var sd = document.querySelector('meta[name="description"]');
        if (sd) sd.setAttribute("content", sv.short + " — " + b.nameAr + "، أسعار البداية معلنة على الموقع.");
        var so = document.querySelector('meta[property="og:title"]');
        if (so) so.setAttribute("content", document.title);
        return;
      }
    }
    document.title = map[key] || b.nameAr + " — " + b.tagline;
    var d = document.querySelector('meta[name="description"]');
    if (d && DESCRIPTIONS[key]) d.setAttribute("content", DESCRIPTIONS[key]);
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute("content", document.title);
  }

  var io = null;
  function observe() {
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (e) { e.classList.add("in"); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    }
    Array.prototype.forEach.call(document.querySelectorAll(".reveal:not(.in)"), function (e) { io.observe(e); });
  }

  /* ---------- boot ---------- */
  renderChrome();
  window.addEventListener("hashchange", render);
  render();
})();
