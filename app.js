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
    return esc(str).replace(/([\u0660-\u0669\u06F0-\u06F90-9]+(?:[-\u2013][\u0660-\u0669\u06F0-\u06F90-9]+)*)/g, function (m) {
      return '<bdi dir="ltr">' + m + "</bdi>";
    });
  }
  function toAsciiDigits(str) {
    return String(str == null ? "" : str)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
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
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4.2 17.5 4.8-4.8a1.5 1.5 0 0 1 2.1 0L14 15.6l2.4-2.4a1.5 1.5 0 0 1 2.1 0l2 2"/>',
    play: '<rect x="2.5" y="4.5" width="19" height="15" rx="3.5"/><path d="M10.2 9.2v5.6a.6.6 0 0 0 .92.5l4.4-2.8a.6.6 0 0 0 0-1l-4.4-2.8a.6.6 0 0 0-.92.5Z"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/><path d="m14.5 5.5 3 3"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.2 0-1.1.9-2 2-2h2.2a3.8 3.8 0 0 0 3.8-3.8C21 6.3 17 3 12 3Z"/><circle cx="8.2" cy="10.2" r="1"/><circle cx="11.5" cy="7.2" r="1"/><circle cx="15.8" cy="8.5" r="1"/>',
    code: '<path d="m8.5 8-4.5 4 4.5 4"/><path d="m15.5 8 4.5 4-4.5 4"/><path d="m13.5 5.5-3 13"/>',
    bolt: '<path d="M13.2 2.5 4.8 13.1a.6.6 0 0 0 .47.97h5.4l-1.1 7.43a.5.5 0 0 0 .9.37l8.73-10.97a.6.6 0 0 0-.47-.97h-5.4l.77-6.98a.5.5 0 0 0-.9-.45Z"/>',
    chip: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/><rect x="10" y="10" width="4" height="4" rx=".8"/><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21"/>',
    cap: '<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5 2.5 9Z"/><path d="M6.5 11v4.8c0 1.8 2.5 3.2 5.5 3.2s5.5-1.4 5.5-3.2V11"/><path d="M21.5 9v5.5"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3.2 12h17.6"/><path d="M12 3c2.5 2.4 3.8 5.6 3.8 9s-1.3 6.6-3.8 9c-2.5-2.4-3.8-5.6-3.8-9S9.5 5.4 12 3Z"/>',
    phone: '<path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L16 12l4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 5.2 2 2 0 0 1 5.5 3Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7.2 7.4 5.2a1.9 1.9 0 0 0 2.2 0l7.4-5.2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.2V12l3.2 2"/>',
    pin: '<path d="M12 21s6.8-5.4 6.8-10.8a6.8 6.8 0 1 0-13.6 0C5.2 15.6 12 21 12 21Z"/><circle cx="12" cy="10" r="2.4"/>',
    wa: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 20.5 11.6Z"/><path d="M8.8 8.2c.3-.6.6-.6 1-.6h.5c.2 0 .4 0 .6.5l.7 1.6c.1.3 0 .5-.1.7l-.4.5c-.2.2-.2.4 0 .7a6 6 0 0 0 2.6 2.2c.3.1.5.1.7-.1l.5-.6c.2-.2.4-.2.7-.1l1.5.7c.3.1.5.2.5.4a1.7 1.7 0 0 1-1.2 1.6 3.4 3.4 0 0 1-2-.2 10 10 0 0 1-4.9-4.3 3.4 3.4 0 0 1-.3-2.4Z"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8.4 12.2 2.4 2.4 4.8-4.9"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    facebook: '<path d="M14.6 4.2h-2.1c-1.8 0-2.8 1.1-2.8 2.9V10H7.4v2.7h2.3V21h2.9v-8.3h2.6l.4-2.7h-3V7.4c0-.5.2-.7.8-.7h2.2V4.2Z"/>'
  };
  var IMG_SIZES = {
    "assets/product-animals.jpg": [315, 445],
    "assets/product-christmas.jpg": [342, 442],
    "assets/product-fruits.jpg": [935, 1210],
    "assets/product-letters.jpg": [342, 442],
    "assets/abc-workbook-cover.jpg": [909, 1287],
    "assets/christmas-ages-4-5-cover.jpg": [909, 1177],
    "assets/animals-kindle-arabic-cover.jpg": [909, 1287],
    "assets/product-toys.jpg": [342, 442],
    "assets/sample-ad-v2.jpg": [900, 1125],
    "assets/sample-identity.jpg": [900, 1125],
    "assets/sample-template.jpg": [900, 1125],
    "assets/sample-web-1.jpg": [1080, 608],
    "assets/sample-web-2.jpg": [1080, 608],
    "assets/work-app.jpg": [537, 760],
    "assets/work-coloring.jpg": [537, 760],
    "assets/work-library.jpg": [827, 1170],
    "assets/work-reel.jpg": [720, 450],
    "assets/work-youtube.jpg": [1280, 720]
  };
  function imgDims(src) {
    var d = IMG_SIZES[src];
    return d ? ' width="' + d[0] + '" height="' + d[1] + '"' : "";
  }
  function icon(name, cls) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"' + (cls ? ' class="' + cls + '"' : "") + ">" + (ICONS[name] || ICONS.bolt) + "</svg>";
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
        '<a class="btn btn--primary hdr__cta" href="#/request" data-nav="#/request">اطلب خدمتك</a>' +
        '<button class="burger" id="burger" type="button" aria-label="القائمة" aria-controls="mnav" aria-expanded="false"><span></span></button>' +
      "</div>" +
      '<span class="scroll-progress" id="scrollProgress" aria-hidden="true"></span>';

    var prevMnav = document.getElementById("mnav");
    if (prevMnav) prevMnav.remove();
    var mnav = document.createElement("nav");
    mnav.className = "mnav";
    mnav.id = "mnav";
    mnav.setAttribute("aria-label", "قائمة الموبايل");
    mnav.setAttribute("aria-hidden", "true");
    mnav.innerHTML =
      NAV.map(function (n) { return '<a href="' + n[0] + '" data-nav="' + n[0] + '">' + esc(n[1]) + "<span>" + icon("arrowLeft") + "</span></a>"; }).join("") +
      '<a href="#/request" data-nav="#/request">اطلب خدمتك<span>' + icon("arrowLeft") + "</span></a>" +
      '<a class="btn btn--ghost btn--block" href="' + esc(fbLink()) + '" target="_blank" rel="noopener">كلّمنا على فيسبوك</a>';
    header.insertAdjacentElement("afterend", mnav);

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
              return '<a href="#/services/' + esc(s.id) + '">' + esc(s.title) + "</a>";
            }).join("") +
            '<a href="#/services">كل الخدمات</a>' +
          "</div></div>" +
          '<div><h4>الشركة</h4><div class="ftr__links">' +
            '<a href="#/about">من نحن</a><a href="#/pricing">الأسعار</a><a href="#/portfolio">أعمالنا</a>' +
            '<a href="#/products">منتجاتنا</a><a href="#/academy">الأكاديمية</a><a href="#/tools">أدوات الذكاء الاصطناعي</a>' +
            '<a href="#/request">اطلب خدمتك</a>' +
          "</div></div>" +
          '<div><h4>تواصل</h4><div class="ftr__links">' +
            (c.emailPublic ? '<a href="' + esc(mailLink()) + '"><bdi dir="ltr">' + esc(c.emailPublic) + "</bdi></a>" : "") +
            (c.facebook ? '<a href="' + esc(c.facebook) + '" target="_blank" rel="noopener">فيسبوك</a>' : "") +
            "<span style=\"font-size:13.5px;color:var(--muted)\">" + esc(c.location) + "</span>" +
          "</div></div>" +
        "</div>" +
        '<div class="ftr__bottom"><span>© ' + year + " " + esc(b.nameAr) + "</span><span>" + esc(c.hours) + "</span></div>" +
      "</div>";

    var burger = document.getElementById("burger");
    function closeNav() {
      document.body.classList.remove("nav-open");
      burger.setAttribute("aria-expanded", "false");
      mnav.setAttribute("aria-hidden", "true");
    }
    burger.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      mnav.setAttribute("aria-hidden", open ? "false" : "true");
    });
    mnav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        closeNav();
        burger.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 960 && document.body.classList.contains("nav-open")) closeNav();
    });
  }

  /* ---------- shared blocks ---------- */
  function ctaBand() {
    return '<div class="band reveal">' +
      "<h2>عندك فكرة أو مشروع؟ خلينا نبدأ</h2>" +
      "<p>ابعت تفاصيل طلبك في دقيقة، وهيظهرلك رقم طلب على طول، وبنرد عليك خلال ٢٤ ساعة من أيام العمل (السبت–الخميس).</p>" +
      '<div class="band__actions">' +
        '<a class="btn btn--primary btn--lg" href="#/request">اطلب خدمتك ' + icon("arrowLeft", "btn__arrow") + '</a>' +
        '<a class="btn btn--ghost btn--lg" href="' + esc(fbLink()) + '" target="_blank" rel="noopener">' + icon("facebook") + " كلّمنا على فيسبوك</a>" +
      "</div></div>";
  }

  function serviceCards() {
    return '<div class="grid grid--4">' + S.services.map(function (s, idx) {
      var num = (idx + 1 < 10 ? "0" : "") + (idx + 1);
      return '<a class="card reveal" href="#/services/' + esc(s.id) + '">' +
        '<div class="card__top"><div class="card__ico">' + icon(s.icon) + '</div><span class="card__idx" aria-hidden="true">' + num + "</span></div>" +
        "<h3>" + esc(s.title) + "</h3>" +
        "<p>" + esc(s.short) + "</p>" +
        '<span class="card__more">التفاصيل ' + icon("arrowLeft") + "</span>" +
      "</a>";
    }).join("") + "</div>";
  }

  /* ---------- pages ---------- */
  var PAGES = {};

  PAGES[""] = PAGES["/"] = function () {
    var b = S.brand;
    return '<section class="hero"><div class="wrap"><div class="hero__grid">' +
      '<div class="hero__copy">' +
        '<span class="badge-line"><span class="dot"></span> ' + esc(S.contact.replyNote) + "</span>" +
        "<h1>" + esc(b.tagline) + "</h1>" +
        '<p class="hero__lead">' + esc(b.shortDesc) + "</p>" +
        '<div class="hero__actions">' +
          '<a class="btn btn--primary btn--lg" href="#/request">اطلب خدمتك ' + icon("arrowLeft", "btn__arrow") + "</a>" +
          '<a class="btn btn--ghost btn--lg" href="#/services">شوف الخدمات</a>' +
        "</div>" +
        '<div class="hero__meta">' +
          "<span>" + icon("check") + "شغل عربي بالكامل</span>" +
          "<span>" + icon("check") + "تسليم ملفات نهائية</span>" +
          "<span>" + icon("check") + "أسعار البداية معلنة على الموقع</span>" +
        "</div>" +
        '<div class="stats">' +
          '<div class="stat"><b>' + arNum(S.services.length) + '</b><span>خدمات جاهزة</span></div>' +
          '<div class="stat"><b>٤٤</b><span>كتابًا في مكتبة زهرة</span></div>' +
        "</div>" +
      "</div>" +
      '<div class="hero__art" aria-hidden="true">' +
        '<div class="orb"></div>' +
        '<div class="hero__ring"></div>' +
        '<div class="art-card">' +
          '<div class="art-card__chrome"><div class="art-card__dots"><i></i><i></i><i></i></div><span class="art-card__label" dir="ltr">' + esc(b.nameEn) + "</span></div>" +
          '<div class="art-card__row"><div class="art-card__ico">' + icon("image") + '</div><div><div class="art-card__t">تصميم صور وإعلانات</div><div class="art-card__s">نماذج جاهزة للنشر</div></div><span class="art-card__badge art-card__badge--hot">مطلوب</span></div>' +
          '<div class="art-card__row"><div class="art-card__ico">' + icon("play") + '</div><div><div class="art-card__t">فيديو وريلز</div><div class="art-card__s">مشاهد + مونتاج + صوت</div></div><span class="art-card__badge art-card__badge--live">جاري</span></div>' +
          '<div class="art-card__row"><div class="art-card__ico">' + icon("web") + '</div><div><div class="art-card__t">موقع أو متجر</div><div class="art-card__s">بيشتغل على الموبايل</div></div><span class="art-card__badge">تم</span></div>' +
          '<div class="art-card__row"><div class="art-card__ico">' + icon("bolt") + '</div><div><div class="art-card__t">أتمتة المهام</div><div class="art-card__s">طلبات وردود وتقارير</div></div><span class="art-card__badge">تم</span></div>' +
          '<div class="art-card__foot"><div class="art-card__meter"><i></i></div></div>' +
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

    '<section class="section section--tight"><div class="wrap">' +
      '<div class="reveal"><span class="eyebrow">بنشتغل إزاي</span><h2 class="h2">تلات خطوات وتبدأ</h2>' +
      '<p class="lead">من أول رسالة لحد أول نتيجة — من غير لف ودوران.</p></div>' +
      '<div class="steps" style="margin-top:24px">' + S.steps.map(function (st) {
        return '<div class="step reveal"><h3>' + esc(st.title) + "</h3><p>" + esc(st.desc) + "</p></div>";
      }).join("") + "</div>" +
    "</div></section>" +
    '<section class="section"><div class="wrap">' + samplesBlock() + "</div></section>" +

    '<section class="section"><div class="wrap">' + productsBlock() + "</div></section>" +


    '<section class="section section--tight"><div class="wrap">' + ctaBand() + "</div></section>";
  };

  function sampleCard(sm) {
    var pair = sm.images.length > 1;
    var imgs = sm.images.map(function (src, i) {
      return '<img src="' + esc(src) + '"' + imgDims(src) + ' alt="' + esc(sm.alt) + (pair ? " — لقطة " + (i + 1) : "") + '" loading="lazy" decoding="async">';
    }).join("");
    return '<article class="sample reveal">' +
      '<div class="sample__media' + (pair ? " sample__media--pair" : "") + (sm.fit === "contain" ? " sample__media--contain" : "") + '">' + imgs + "</div>" +
      '<div class="sample__body">' +
        '<span class="sample__tag">نموذج عمل</span>' +
        "<h3>" + esc(sm.title) + "</h3>" +
        "<p>" + esc(sm.caption) + "</p>" +
        (sm.link ? '<a class="sample__link" href="' + esc(sm.link) + '" target="_blank" rel="noopener">' + esc(sm.linkLabel || "شوف النموذج") + " " + icon("arrowUpRight") + "</a>" : "") +
      "</div></article>";
  }

  function samplesBlock() {
    return '<div class="reveal" style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;justify-content:space-between">' +
        "<div><span class=\"eyebrow\">نماذج</span><h2 class=\"h2\">نماذج عمل من تصميمنا</h2>" +
        '<p class="lead">نماذج زي اللي بنسلّمها: إعلان، هوية، قالب منشور، صفحة ويب، وريل. دي نماذج من إنتاجنا، مش شغل عملاء.</p></div>' +
      "</div>" +
      '<div class="grid grid--3 samples" style="margin-top:26px">' + S.samples.map(sampleCard).join("") + "</div>";
  }

  function kindLabel(key) {
    for (var i = 0; i < S.productKinds.length; i++) if (S.productKinds[i].key === key) return S.productKinds[i].label;
    return "";
  }

  function productCard(p) {
    var buy = p.amazon || p.contact || "#";
    var kLbl = kindLabel(p.kind);
    return '<article class="product reveal">' +
      '<a class="product__cover" href="' + esc(buy) + '" target="_blank" rel="noopener"><img src="' + esc(p.image) + '"' + imgDims(p.image) + ' alt="' + esc(p.titleAr || p.title) + '" loading="lazy" decoding="async"></a>' +
      '<div class="product__body">' +
        (kLbl ? '<span class="product__kind">' + esc(kLbl) + "</span>" : "") +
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

  PAGES["/products"] = function () {
    return '<section class="section"><div class="wrap">' + productsBlock() + "</div></section>" +
      '<section class="section section--tight"><div class="wrap">' + ctaBand() + "</div></section>";
  };

  function workCard(w) {
    var href = w.link ? (S.links[w.link] || w.link) : "#/portfolio";
    var ext = !!w.link && href.indexOf("http") === 0;
    return '<a class="work reveal" href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" +
      '<div class="work__img' + (w.fit === "contain" ? " work__img--contain" : "") + (w.video ? " work__img--reel" : "") + '"><img src="' + esc(w.image) + '"' + imgDims(w.image) + ' alt="' + esc(w.title) + '" loading="lazy" decoding="async">' +
        '<span class="work__kind">' + (w.kind === "client" ? "عمل عميل" : "من إنتاجنا") + "</span>" +
        (w.video ? '<span class="work__play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg></span>' : "") + "</div>" +
      '<div class="work__body"><h3>' + esc(w.title) + "</h3>" +
      '<div class="work__sub">' + esc(w.sub) + "</div>" +
      "<p>" + esc(w.desc) + "</p>" +
      '<div class="tags">' + (w.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
      (w.link ? '<span class="work__link">' + esc(w.linkLabel || "زيارة") + " " + icon("arrowUpRight") + "</span>" : "") +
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
          '<p class="lead">شغل مباشر مع اللي هينفّذ + أدوات حديثة، وبجودة عالية بسعر مشروع صغير. وكل ملف بنسلّمه بيوصلك بصيغته النهائية.</p>' +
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
      '<a href="#/services" style="display:inline-flex;align-items:center;min-height:40px;font-size:13.5px;color:var(--muted)">→ كل الخدمات</a>' +
      '<div class="about-grid" style="margin-top:18px">' +
        "<div>" +
          '<div class="card__ico">' + icon(s.icon) + "</div>" +
          '<h1 class="h2">' + esc(s.title) + "</h1>" +
          '<p class="lead">' + esc(s.short) + "</p>" +
          '<div class="aside-card" style="margin-top:24px"><h3>اللي بتاخده</h3><ol>' +
            s.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") +
          "</ol></div>" +
          '<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:24px">' +
            '<a class="btn btn--primary" href="#/request?service=' + esc(s.id) + '">اطلب هذه الخدمة</a>' +
            '<a class="btn btn--ghost" href="' + esc(mailLink("استفسار عن خدمة: " + s.title)) + '">' + icon("mail") + " اسأل على الإيميل</a>" +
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
      '<div class="grid grid--2 pricing-grid" style="margin-top:30px">' + paid.map(function (s) {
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
            '<a class="btn btn--primary" href="#/request?service=' + esc(s.id) + '">اطلب الخدمة</a>' +
            '<a class="btn btn--ghost" href="#/services/' + esc(s.id) + '">التفاصيل</a>' +
          "</div>" +
        "</div>";
      }).join("") + "</div>" +
      '<div class="price-card reveal" style="margin-top:18px">' +
        "<h3>التدريب والأكاديمية</h3>" +
        '<p style="font-size:13.8px;color:var(--muted);margin-top:8px">أسعار التدريب انتقلت لصفحة الأكاديمية: ٤٠٠٠ ج لـ٤ أفراد (١٠٠٠ ج للفرد)، وورشة فريق حتى ١٠ أفراد بـ١٠٠٠٠ ج.</p>' +
        '<div style="margin-top:14px"><a class="btn btn--ghost" href="#/academy">شوف الأكاديمية</a></div>' +
      "</div>" +
      '<div class="reveal" style="margin-top:22px;font-size:13px;color:var(--muted)">الأسعار بالجنيه المصري، ومش شاملة أي اشتراكات أو تكاليف طرف ثالث إلا لو مكتوب غير كده في العرض.</div>' +
    "</div></section>" + '<section class="section section--tight"><div class="wrap">' + ctaBand() + "</div></section>";
  };

  PAGES["/portfolio"] = function (query) {
    var tab = (query && query.tab) === "samples" ? "samples" : "work";
    var tabs = '<div class="tabs reveal">' +
        '<a class="tab' + (tab === "work" ? " is-on" : "") + '" href="#/portfolio"' + (tab === "work" ? ' aria-current="page"' : "") + ">شغل منفّذ ومنشور</a>" +
        '<a class="tab' + (tab === "samples" ? " is-on" : "") + '" href="#/portfolio?tab=samples"' + (tab === "samples" ? ' aria-current="page"' : "") + ">نماذج من إنتاجنا</a>" +
      "</div>";
    var head = tab === "work"
      ? '<div class="reveal"><span class="eyebrow">أعمالنا</span><h1 class="h2">شغل منفّذ ومنشور</h1>' +
        '<p class="lead">كتب مطبوعة، فيديوهات منشورة، وتطبيق شغال — كلها من إنتاجنا. دوس على أي عمل تشوفه من الأصل.</p></div>'
      : '<div class="reveal"><span class="eyebrow">نماذج</span><h1 class="h2">نماذج عمل من تصميمنا</h1>' +
        '<p class="lead">نماذج زي اللي بنسلّمها: إعلان، هوية، قالب منشور، صفحة ويب، وريل. دي نماذج من إنتاجنا، مش شغل عملاء.</p></div>';
    var body = tab === "work"
      ? '<div class="grid grid--2" style="margin-top:30px">' + S.portfolio.map(workCard).join("") + "</div>"
      : '<div class="grid grid--3 samples" style="margin-top:30px">' + S.samples.map(sampleCard).join("") + "</div>";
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
          '<button class="copy" type="button" data-copy="p' + i + '">نسخ</button></div>' +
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
            (c.duration ? '<div class="course__line">' + esc(c.duration) + "</div>" : "") +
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
      '<p class="lead">أسرع طريقة للرد: ابعت من صفحة «اطلب خدمتك» وهتاخد رقم طلب في نفس اللحظة. ولو عندك سؤال بسيط، الإيميل أو صفحة فيسبوك بيوصلوا لنفس المكان.</p>' +
      '<p class="lead" style="margin-top:10px">بنرد على أي طلب خلال ٢٤ ساعة من أيام العمل (السبت–الخميس).</p></div>' +
      '<div class="grid grid--2" style="margin-top:30px">' +
        '<a class="contact-card reveal" href="' + esc(mailLink("استفسار عن خدمة")) + '"><div class="contact-card__ico">' + icon("mail") + '</div><div><h3>إيميل</h3><b dir="ltr">' + esc(c.emailPublic) + "</b></div></a>" +
        '<a class="contact-card reveal" href="' + esc(fbLink()) + '" target="_blank" rel="noopener"><div class="contact-card__ico">' + icon("facebook") + '</div><div><h3>فيسبوك</h3><b>ابعت لنا رسالة على الصفحة</b></div></a>' +
        '<div class="contact-card reveal"><div class="contact-card__ico">' + icon("clock") + '</div><div><h3>مواعيد العمل</h3><b>' + esc(c.hours) + "</b></div></div>" +
        '<div class="contact-card reveal"><div class="contact-card__ico">' + icon("pin") + '</div><div><h3>المكان</h3><b>' + esc(c.location) + "</b></div></div>" +
      "</div>" +
      '<div style="margin-top:22px"><a class="btn btn--primary" href="#/request">اطلب خدمتك</a></div>' +
    "</div></section>";
  };

  /* ---------- request page ---------- */

  PAGES["/request"] = function (query) {
    var seller = !!(query && query.type === "seller");
    var pre = (query && query.service) || (seller ? "other" : "");
    return '<section class="section"><div class="wrap">' +
      '<div class="reveal" style="margin-bottom:26px"><span class="eyebrow">اطلب خدمتك</span><h1 class="h2">ابعت طلبك، وهتاخد رقم طلب في نفس اللحظة</h1>' +
      (seller ? '<div class="seller-note">ده طلب عرض منتج للبيع. اكتب اسم المنتج، وصفه في سطر، السعر، ولينك الشراء لو موجود — وهيوصلك على الإيميل بنفس الرقم.</div>' : '') +
      '<p class="lead">اكتب تفاصيل طلبك هنا، وتقدر ترفع ملفاتك مع الطلب على طول، وهيظهرلك رقم طلب في نفس اللحظة. عرض السعر بيوصلك على الإيميل أو فيسبوك.</p></div>' +
      '<div class="form-wrap">' +
        '<div class="form" id="formBox">' +
          '<form id="reqForm" method="post" enctype="multipart/form-data" action="' + esc(S.form.endpoint) + '" novalidate>' +
            '<div class="field"><label for="f-service">الخدمة <span class="req">*</span></label>' +
              '<select class="select" id="f-service" required>' +
                '<option value="">اختار الخدمة</option>' +
                S.services.map(function (s) {
                  return '<option value="' + esc(s.id) + '"' + (s.id === pre ? " selected" : "") + ">" + esc(s.title) + "</option>";
                }).join("") +
                '<option value="other"' + (pre === "other" ? " selected" : "") + ">شيء آخر / مش متأكد</option>" +
              "</select>" +
              '<p class="svc-hint" id="svcPrice"></p></div>' +
            '<div class="row">' +
              '<div class="field"><label for="f-name">الاسم <span class="req">*</span></label><input class="input" id="f-name" name="name" autocomplete="name" required></div>' +
              '<div class="field"><label for="f-phone">رقم موبايل <span class="hint">(أو الإيميل)</span></label><input class="input" id="f-phone" name="phone" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr"></div>' +
            "</div>" +
            '<div class="row">' +
              '<div class="field"><label for="f-email">إيميل <span class="hint">(أو رقم الموبايل)</span></label><input class="input" id="f-email" name="email" type="email" autocomplete="email" dir="ltr"></div>' +
              '<div class="field"><label for="f-budget">الميزانية <span class="hint">(اختياري)</span></label>' +
                '<select class="select" id="f-budget" name="budget">' +
                  '<option value="">مش محدد</option><option>أقل من ٢٠٠٠ جنيه</option><option>٢٠٠٠ – ٥٠٠٠ جنيه</option>' +
                  "<option>٥٠٠٠ – ١٠٠٠٠ جنيه</option><option>أكتر من ١٠٠٠٠ جنيه</option><option>محتاج تقترحوا عليّا</option>" +
                "</select></div>" +
            "</div>" +
            '<div class="field"><label for="f-deadline">محتاجه إمتى؟ <span class="hint">(اختياري)</span></label><input class="input" id="f-deadline" name="deadline" type="text" placeholder="يوم / شهر / سنة" autocomplete="off"><div class="field__hint">مثال: <bdi dir="ltr">٢٥ / ١٢ / ٢٠٢٦</bdi> — أو اكتب «مش مستعجل».</div></div>' +
            '<div class="field"><label for="f-details">تفاصيل الطلب <span class="req">*</span></label>' +
              '<textarea class="textarea" id="f-details" name="details" placeholder="اكتب: المشروع/المنتج، الجمهور، واللي محتاجه بالظبط. كل تفصيلة بتساعدنا نجيب السعر صح من أول مرة." required></textarea></div>' +
            '<div class="field"><label for="f-files">ملفات المشروع <span class="hint">(اختياري — صور أو PDF)</span></label>' +
              '<input class="input input--file" type="file" id="f-files" name="attachment" multiple accept="image/*,application/pdf" aria-describedby="filesHint">' +
              '<div class="field__hint" id="filesHint">لحد ' + arNum(S.form.maxFiles) + ' ملفات، ومجموعهم ما يعدّيش ' + arNum(S.form.maxTotalMB) + ' ميجا في الطلب الواحد.</div>' +
              '<ul class="file-list" id="fileList"></ul>' +
              '<div class="upload-note"><p><b>ملفات أكبر من ' + arNum(S.form.maxTotalMB) + ' ميجا؟</b> ابعت الطلب من غيرها وخد رقمك، وبعدها ابعت الملفات على الإيميل <bdi dir="ltr">' + esc(S.contact.emailPublic) + '</bdi> واكتب رقم الطلب في الموضوع — أو ابعت لينك درايف/وي ترانسفر على نفس الإيميل.</p>' +
              '<a class="btn btn--ghost" href="' + esc(mailLink("ملفات طلب — اكتب رقم الطلب هنا")) + '">' + icon("mail") + ' ابعت الملفات على الإيميل</a></div></div>' +
            '<input type="hidden" name="_subject" id="f-subject" value="طلب جديد">' +
            '<input type="hidden" name="_next" id="f-next" value="">' +
            '<input type="hidden" name="_template" value="table">' +
            '<input type="hidden" name="_captcha" value="false">' +
            '<input type="hidden" name="request_number" id="f-reqno" value="">' +
            '<input type="hidden" name="service" id="f-service-title" value="">' +
            (seller ? '<input type="hidden" name="request_type" value="عرض منتج — بائع">' : "") +
            '<input class="hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">' +
            '<div class="err" id="formErr" role="alert" aria-live="polite"></div>' +
            '<button class="btn btn--primary btn--block" type="submit" id="submitBtn">ابعت الطلب</button>' +
            '<p class="form__note">الموقع صفحة ثابتة: مفيش قاعدة بيانات ومفيش تخزين على الموقع. لما تضغط «ابعت الطلب» بياناتك بتتحول على طول على إيميل ذكاء مصر عن طريق خدمة FormSubmit (خدمة إرسال نماذج خارجية)، ومش بتتخزن على الموقع. مش بنشاركها مع أي طرف تاني.</p>' +
            (S.contact.emailPublic
              ? '<p class="form__alt">لا يناسبك النموذج؟ ابعت طلبك على إيميل <a href="mailto:' + esc(S.contact.emailPublic) + "?subject=" + encodeURIComponent("طلب خدمة — " + S.brand.nameAr) + '" dir="ltr">' + esc(S.contact.emailPublic) + "</a> واكتب فيه تفاصيل المشروع ووسيلة تواصل تفضلها.</p>"
              : "") +
          "</form>" +
        "</div>" +
        '<div class="grid" style="gap:12px;align-content:start">' +
          '<div class="aside-card"><h3>إيه اللي بيحصل بعد كده</h3><ol>' +
            "<li><b>١. رقم طلب فوري</b>بيظهر على الشاشة، وتقدر تحتفظ بيه وتتابع بيه. وملفاتك بتروح مع الطلب على طول.</li>" +
            "<li><b>٢. مراجعة</b>بنقرأ طلبك وملفاتك، ولو فيه حاجة ناقصة بنسأل.</li>" +
            "<li><b>٣. عرض سعر</b>مكتوب: الشغل بالتفصيل، المدة، والسعر النهائي.</li>" +
            "<li><b>٤. الموافقة والبدء</b>مفيش شغل قبل ما توافق على العرض.</li>" +
          "</ol></div>" +
          '<div class="aside-card"><h3>متابعة طلب قديم</h3>' +
            '<p style="font-size:13px;color:var(--muted);margin-bottom:10px">اكتب رقم الطلب اللي خدته، والحالة بتظهر هنا أول ما يتبعت عرض السعر (مثال: <bdi dir="ltr">' + esc(S.form.requestPrefix) + '-261219-4821</bdi>).</p>' +
            '<div class="track-row"><input class="input" id="trackInput" aria-label="رقم الطلب" placeholder="' + esc(S.form.requestPrefix) + '-..." dir="ltr" autocomplete="off" autocapitalize="characters"><button class="btn btn--ghost" type="button" id="trackBtn">اعرف الحالة</button></div>' +
            '<div id="trackOut" role="status" aria-live="polite"></div>' +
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

  function showErr(msg, el) {
    var e = document.getElementById("formErr");
    if (!e) return;
    e.textContent = msg;
    e.classList.add("show");
    if (el) {
      el.classList.add("is-invalid");
      el.setAttribute("aria-invalid", "true");
      try { el.focus({ preventScroll: true }); } catch (err) {}
      el.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    } else {
      e.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    }
  }
  function clearErr() {
    var e = document.getElementById("formErr");
    if (e) e.classList.remove("show");
    Array.prototype.forEach.call(document.querySelectorAll(".is-invalid"), function (el) {
      el.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    });
  }

  function bindForm(seller) {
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

    var fileInput = document.getElementById("f-files");
    var fileList = document.getElementById("fileList");
    function mb(bytes) {
      if (bytes < 1048576) return Math.max(1, Math.round(bytes / 1024)) + " كيلو";
      return (bytes / 1048576).toFixed(1) + " ميجا";
    }
    function pickedFiles() { return fileInput && fileInput.files ? Array.prototype.slice.call(fileInput.files) : []; }
    function filesError() {
      var files = pickedFiles();
      if (!files.length) return "";
      if (files.length > S.form.maxFiles) {
        return "أقصى عدد ملفات " + arNum(S.form.maxFiles) + " — شيل " + arNum(files.length - S.form.maxFiles) + " ملف وكمل.";
      }
      for (var i = 0; i < files.length; i++) {
        if (files[i].size > S.form.maxFileMB * 1048576) {
          return "الملف «" + files[i].name + "» أكبر من " + arNum(S.form.maxFileMB) + " ميجا. شيله وابعته على الإيميل بعد الطلب.";
        }
      }
      var total = files.reduce(function (a, f) { return a + f.size; }, 0);
      if (total > S.form.maxTotalMB * 1048576) {
        return "مجموع الملفات " + mb(total) + " — الحد " + arNum(S.form.maxTotalMB) + " ميجا في الطلب الواحد. شيل ملف أو ابعتهم على الإيميل.";
      }
      return "";
    }
    function renderFiles() {
      if (!fileList) return;
      var files = pickedFiles();
      if (!files.length) { fileList.innerHTML = ""; return; }
      var total = files.reduce(function (a, f) { return a + f.size; }, 0);
      var canRm = typeof DataTransfer === "function";
      fileList.innerHTML = files.map(function (f, i) {
        return "<li><b>" + esc(f.name) + "</b><span>" + mb(f.size) + "</span>" +
          (canRm ? '<button type="button" class="file-list__rm" data-rm-file="' + i + '" aria-label="إزالة الملف ' + esc(f.name) + '">×</button>' : "") + "</li>";
      }).join("") + "<li class=\"file-list__total\"><b>الإجمالي</b><span>" + mb(total) + "</span></li>";
    }
    if (fileList) {
      fileList.addEventListener("click", function (ev) {
        var btn = ev.target.closest("[data-rm-file]");
        if (!btn || !fileInput || typeof DataTransfer !== "function") return;
        var idx = Number(btn.getAttribute("data-rm-file"));
        var dt = new DataTransfer();
        pickedFiles().forEach(function (f, i) { if (i !== idx) dt.items.add(f); });
        fileInput.files = dt.files;
        renderFiles();
        var fe = filesError();
        if (fe) showErr(fe, fileInput); else clearErr();
      });
    }
    if (fileInput) {
      fileInput.addEventListener("change", function () {
        renderFiles();
        var fe = filesError();
        if (fe) showErr(fe, fileInput); else clearErr();
      });
    }
    form.addEventListener("input", function (ev) {
      if (ev.target && ev.target.classList && ev.target.classList.contains("is-invalid")) {
        ev.target.classList.remove("is-invalid");
        ev.target.removeAttribute("aria-invalid");
      }
    });
    form.addEventListener("change", function (ev) {
      if (ev.target && ev.target.classList && ev.target.classList.contains("is-invalid")) {
        ev.target.classList.remove("is-invalid");
        ev.target.removeAttribute("aria-invalid");
      }
    });

    form.addEventListener("submit", function (e) {
      clearErr();
      var fileErr = filesError();
      if (fileErr) { e.preventDefault(); return showErr(fileErr, fileInput); }
      var serviceEl = document.getElementById("f-service");
      var nameEl = document.getElementById("f-name");
      var phoneEl = document.getElementById("f-phone");
      var emailEl = document.getElementById("f-email");
      var detailsEl = document.getElementById("f-details");
      var service = serviceEl.value;
      var name = nameEl.value.trim();
      var phone = toAsciiDigits(phoneEl.value).trim();
      if (phone !== phoneEl.value) phoneEl.value = phone;
      var email = emailEl.value.trim();
      var details = detailsEl.value.trim();

      if (!service) { e.preventDefault(); return showErr("اختار الخدمة الأول.", serviceEl); }
      if (name.length < 2) { e.preventDefault(); return showErr("اكتب اسمك.", nameEl); }
      if (!phone && !email) { e.preventDefault(); return showErr("سيب لنا رقم موبايل أو إيميل — واحد على الأقل — عشان نقدر نرد عليك.", phoneEl); }
      if (phone && !/^[0-9+\s()-]{8,20}$/.test(phone)) { e.preventDefault(); return showErr("رقم الموبايل مش صحيح. اكتبه بالشكل ده: 01xxxxxxxxx أو اكتب إيميلك بدله.", phoneEl); }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { e.preventDefault(); return showErr("الإيميل مش صحيح.", emailEl); }
      if (details.length < 15) { e.preventDefault(); return showErr("اكتب تفاصيل أوضح (١٥ حرف على الأقل) عشان نقدر نسعّر صح.", detailsEl); }

      var svcTitle = service === "other" ? "طلب عام / مش متأكد" : (serviceById(service) && serviceById(service).title) || service;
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
      if (!btn.dataset.label) btn.dataset.label = btn.textContent;
      clearTimeout(btn._copyTimer);
      btn.textContent = "تم النسخ ✓";
      btn.classList.add("is-done");
      btn._copyTimer = setTimeout(function () {
        btn.textContent = btn.dataset.label;
        btn.classList.remove("is-done");
      }, 1800);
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
    var btn = document.getElementById("trackBtn");
    if (!out) return;
    no = toAsciiDigits(no).trim();
    if (!no) { out.innerHTML = '<div class="status">اكتب رقم الطلب الأول.</div>'; return; }
    out.innerHTML = '<div class="status">بندوّر على الطلب…</div>';
    if (btn) btn.disabled = true;
    fetch("status.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        var reqs = data.requests || {};
        var rec = reqs[no.toUpperCase()] || reqs[no];
        if (!rec) {
          out.innerHTML = '<div class="status">لسه مفيش تحديث مسجل بالرقم ده. أول ما يتبعت عرض السعر الحالة هتظهر هنا. لو محتاج رد أسرع، ابعتلنا على الإيميل واكتب الرقم.<br><a class="btn btn--ghost" style="margin-top:12px" href="' +
            esc(mailLink("متابعة طلب رقم " + no)) + '">متابعة على الإيميل</a></div>';
          return;
        }
        var label = STATUS_LABELS[rec.status] || rec.status;
        out.innerHTML = '<div class="status"><div class="status__row"><span class="status__badge">' + esc(label) + "</span>" +
          (rec.updated ? '<span style="color:var(--muted);font-size:12px">' + esc(rec.updated) + "</span>" : "") + "</div>" +
          (rec.note ? "<div>" + esc(rec.note) + "</div>" : "") + "</div>";
      })
      .catch(function () {
        out.innerHTML = '<div class="status">مش قادرين نقرا الحالة دلوقتي. ابعت لنا على الإيميل واكتب رقم الطلب.</div>';
      })
      .then(function () { if (btn) btn.disabled = false; });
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
        if (!kv) return;
        var p = kv.split("=");
        try {
          query[decodeURIComponent(p[0])] = decodeURIComponent(p.slice(1).join("=") || "");
        } catch (e) {
          query[p[0]] = p.slice(1).join("=") || "";
        }
      });
    }
    Object.keys(qs).forEach(function (k) { if (!(k in query)) query[k] = qs[k]; });
    if (path.length > 1 && path.charAt(path.length - 1) === "/") path = path.slice(0, -1);
    if (path === "" || path === "/") return { path: "/", key: "/", query: query };
    return { path: path, key: path, query: query };
  }

  var hasRendered = false;
  var artCard = null;
  var scrollMax = 1;
  function updateScrollMetrics() {
    scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }

  function render() {
    var r = parseHash();
    var html;
    if (PAGES[r.key]) html = PAGES[r.key](r.query);
    else if (/^\/services\/[^/]+$/.test(r.key)) html = PAGES["/services/:id"](r.key.split("/")[2]);
    else html = '<section class="section"><div class="wrap center"><h1 class="h2">الصفحة مش موجودة</h1><p class="lead">بس تقدر تروح للرئيسية.</p><a class="btn btn--primary" style="margin-top:20px" href="#/">الرئيسية</a></div></section>';

    if (io) io.disconnect();
    app.innerHTML = html;
    artCard = app.querySelector(".art-card");

    var activeKey = r.key.indexOf("/services") === 0 ? "#/services" : (r.key === "/samples" ? "#/portfolio" : "#" + r.key);
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav]"), function (a) {
      var on = a.getAttribute("data-nav") === activeKey;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    window.scrollTo({ top: 0, behavior: "auto" });
    header.classList.remove("is-scrolled");
    var prog = document.getElementById("scrollProgress");
    if (prog) prog.style.setProperty("--scroll-p", "0");
    document.body.classList.remove("nav-open");
    var bg = document.getElementById("burger");
    if (bg) bg.setAttribute("aria-expanded", "false");
    var mn = document.getElementById("mnav");
    if (mn) mn.setAttribute("aria-hidden", "true");

    if (r.key === "/request") bindForm(!!(r.query && r.query.type === "seller"));

    Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (b) {
      b.addEventListener("click", function () {
        var el = document.getElementById(b.getAttribute("data-copy"));
        copyText(el.textContent, b);
      });
    });

    observe();
    updateScrollMetrics();
    setTitle(r.key, r.query);
    if (hasRendered) {
      try { app.focus({ preventScroll: true }); } catch (e) {}
    } else {
      hasRendered = true;
    }
  }

  var DESCRIPTIONS = {
    "/": "شركة ذكاء اصطناعي مصرية للمشروعات الصغيرة: إعلانات وصور، ريلز وفيديو، محتوى، هويات، مواقع ومتاجر، وأتمتة. اطلب من الموقع واخد رقم طلب وعرض سعر مكتوب.",
    "/services": "ثماني خدمات ذكاء اصطناعي للمشروعات الصغيرة في مصر، بأسعار بداية واضحة وتسليم محدد.",
    "/pricing": "أسعار البداية لخدمات ذكاء مصر بالجنيه المصري: تصميم، فيديو، محتوى، هوية، مواقع، أتمتة، حلول AI، وتدريب.",
    "/products": "كتب أطفال منشورة على أمازون: كراسة الحروف العربية، My ABC Workbook، كتب الحيوانات، أصدقاء الألعاب، حيوانات وفواكه، وكتب كريسماس، ومنها نسخة كيندل عربية، بالأسعار بالدولار.",
    "/portfolio": "شغل منفّذ ومنشور: مكتبة زهرة للأطفال، سلسلة زهرة وبينو على يوتيوب، كتب تلوين جاهزة للنشر، وريل مخبز النور.",
    "/samples": "نماذج عمل من إنتاج ذكاء مصر: إعلان، هوية، قالب منشور، صفحة ويب، وريل.",
    "/tools": "أدوات ذكاء اصطناعي مجانية بنستخدمها فعلاً، ومكتبة أوامر عربية جاهزة للنسخ.",
    "/academy": "تدريب عملي على أدوات الذكاء الاصطناعي للأفراد والفرق، على مشروعك أنت.",
    "/request": "اطلب خدمتك في دقيقة: اختار الخدمة، اكتب تفاصيلك، وخد رقم طلب على طول وعرض سعر مكتوب.",
    "/contact": "تواصل مع ذكاء مصر على الإيميل أو فيسبوك، أو ابعت طلبك من الموقع.",
    "/about": "مين ذكاء مصر وإزاي بنشتغل: فريق صغير، أدوات حديثة، وسعر واضح قبل أي شغل."
  };
  function setTitle(key, query) {
    var b = S.brand;
    if (key === "/portfolio" && ((query && query.tab === "samples") || /tab=samples/.test(location.hash))) key = "/samples";
    var map = {
      "/": b.nameAr + " — " + b.tagline,
      "/about": "من نحن — " + b.nameAr,
      "/services": "الخدمات — " + b.nameAr,
      "/pricing": "الأسعار — " + b.nameAr,
      "/portfolio": "أعمالنا — " + b.nameAr,
      "/samples": "نماذج من إنتاجنا — " + b.nameAr,
      "/products": "منتجاتنا — " + b.nameAr,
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
  var reduceMQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduceMotion = !!(reduceMQ && reduceMQ.matches);
  function onReduceChange(e) {
    reduceMotion = !!e.matches;
    if (reduceMotion) {
      Array.prototype.forEach.call(document.querySelectorAll(".reveal:not(.in)"), function (el) {
        el.classList.add("in");
      });
      if (io) io.disconnect();
      if (artCard) artCard.style.setProperty("--hero-shift", "0px");
      var prog = document.getElementById("scrollProgress");
      if (prog) prog.style.setProperty("--scroll-p", "0");
    }
  }
  if (reduceMQ) {
    if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", onReduceChange);
    else if (reduceMQ.addListener) reduceMQ.addListener(onReduceChange);
  }
  function observe() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".reveal:not(.in)"));
    nodes.forEach(function (el) {
      var p = el.parentElement;
      if (p && (p.classList.contains("grid") || p.classList.contains("steps") || p.classList.contains("products__grid") || p.classList.contains("samples"))) {
        var idx = Array.prototype.indexOf.call(p.children, el);
        if (idx > 0) el.style.setProperty("--d", Math.min(idx * 55, 280) + "ms");
      }
    });
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nodes.forEach(function (e) { e.classList.add("in"); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    }
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    nodes.forEach(function (e) {
      var rect = e.getBoundingClientRect();
      if (rect.top < vh * 0.96) e.classList.add("in");
      else io.observe(e);
    });
  }

  function initMotion() {
    var progress = document.getElementById("scrollProgress");
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY || window.pageYOffset || 0;
        header.classList.toggle("is-scrolled", y > 12);
        if (!reduceMotion) {
          var p = Math.min(1, Math.max(0, y / scrollMax));
          if (progress) progress.style.setProperty("--scroll-p", p.toFixed(4));
          if (artCard && window.innerWidth >= 640 && y < window.innerHeight * 1.4) {
            var shift = Math.min(20, Math.max(-20, y * 0.045));
            artCard.style.setProperty("--hero-shift", shift.toFixed(1) + "px");
          }
        }
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateScrollMetrics, { passive: true });
    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(updateScrollMetrics);
      ro.observe(app);
    }
    onScroll();

    if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var glowRaf = false;
      var lastEl = null, lastX = 0, lastY = 0;
      document.addEventListener("pointermove", function (e) {
        if (reduceMotion) return;
        var el = e.target && e.target.closest ? e.target.closest(".card, .price-card, .course") : null;
        if (!el) return;
        lastEl = el; lastX = e.clientX; lastY = e.clientY;
        if (glowRaf) return;
        glowRaf = true;
        requestAnimationFrame(function () {
          if (lastEl) {
            var r = lastEl.getBoundingClientRect();
            lastEl.style.setProperty("--mx", (lastX - r.left).toFixed(0) + "px");
            lastEl.style.setProperty("--my", (lastY - r.top).toFixed(0) + "px");
          }
          glowRaf = false;
        });
      }, { passive: true });
    }
  }

  /* ---------- boot ---------- */
  renderChrome();
  initMotion();
  window.addEventListener("hashchange", render);
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    var btn = document.getElementById("submitBtn");
    if (btn && btn.disabled) {
      btn.disabled = false;
      btn.textContent = "ابعت الطلب";
    }
  });
  render();
  if (!reduceMotion) {
    var prog = document.getElementById("scrollProgress");
    if (prog) prog.style.setProperty("--scroll-p", "0");
  }
})();
