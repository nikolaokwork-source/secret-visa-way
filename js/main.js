(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DEFAULT_BRAND = "Secret Visa Way";

  /* ---------- Brand & contacts from config ---------- */
  if (cfg.brand && cfg.brand !== DEFAULT_BRAND) {
    $$("[data-brand]").forEach(function (el) { el.textContent = cfg.brand; });
    document.title = document.title.replace(DEFAULT_BRAND, cfg.brand);
  }
  $("#year").textContent = new Date().getFullYear();

  var digits = function (s) { return String(s || "").replace(/[^\d]/g, ""); };
  var links = [];
  if (cfg.phone) links.push(["tel:+" + digits(cfg.phone), "☎ " + cfg.phone]);
  if (cfg.telegram) links.push(["https://t.me/" + cfg.telegram.replace(/^@/, ""), "Telegram"]);
  if (cfg.viber) links.push(["viber://chat?number=%2B" + digits(cfg.viber), "Viber"]);
  if (cfg.whatsapp) links.push(["https://wa.me/" + digits(cfg.whatsapp), "WhatsApp"]);
  if (cfg.email) links.push(["mailto:" + cfg.email, cfg.email]);
  var contacts = $("#contacts");
  links.forEach(function (l) {
    var a = document.createElement("a");
    a.href = l[0]; a.textContent = l[1];
    if (/^https/.test(l[0])) { a.target = "_blank"; a.rel = "noopener"; }
    contacts.appendChild(a);
  });

  /* ---------- Header state + mobile menu ---------- */
  var header = $(".header");
  var burger = $("#burger");
  var nav = $("#nav");
  window.addEventListener("scroll", function () {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }, { passive: true });

  function closeMenu() {
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Відкрити меню");
  }
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
  });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { closeMenu(); burger.focus(); }
  });

  /* ---------- Sticky mobile CTA: hidden on hero and near the form ---------- */
  var sticky = $(".sticky-cta");
  if (sticky && "IntersectionObserver" in window) {
    var heroVisible = true, formVisible = false;
    var update = function () { sticky.classList.toggle("is-hidden", heroVisible || formVisible); };
    new IntersectionObserver(function (en) { heroVisible = en[0].isIntersecting; update(); }).observe($(".hero"));
    new IntersectionObserver(function (en) { formVisible = en[0].isIntersecting; update(); }).observe($("#request"));
  }

  /* ---------- Departure board: clock + flipping statuses ---------- */
  var clock = $("#clock");
  var timeFmt = new Intl.DateTimeFormat("uk-UA", { hour: "2-digit", minute: "2-digit" });
  var tick = function () {
    var p = timeFmt.format(new Date()).split(":");
    clock.innerHTML = p[0] + '<span class="board__colon">:</span>' + p[1];
  };
  tick(); setInterval(tick, 15000);

  // Split-flap board: every character is a tile that "flips" through random
  // glyphs before landing; every few seconds the flights shift up like a real board.
  var DEST = ["NEW YORK", "CHICAGO", "MIAMI", "LOS ANGELES", "SAN DIEGO", "BOSTON", "WASHINGTON",
              "SEATTLE", "LAS VEGAS", "ORLANDO", "HOUSTON", "DENVER", "ATLANTA", "PORTLAND"];
  var STATUSES = [["DS-160", false], ["ЗАПИС", false], ["ІНТЕРВ'Ю", false], ["ВІЗА ✓", true], ["ВІЗА ✓", true]];
  var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var TIME_LEN = 5, CITY_LEN = 11, NBSP = " ";
  var rowsEl = $$("#board li");
  var flights = rowsEl.map(function (li) {
    var st = $(".b-st", li);
    return { time: $(".b-time", li).textContent, city: $(".b-city", li).textContent,
             status: st.textContent, ok: st.classList.contains("ok") };
  });

  function tiles(el, n) {
    el.textContent = "";
    for (var k = 0; k < n; k++) {
      var s = document.createElement("span");
      s.className = "ch"; s.textContent = NBSP;
      el.appendChild(s);
    }
  }
  function flipAnim(el, ms) {
    if (el.animate) el.animate([{ transform: "rotateX(85deg)" }, { transform: "rotateX(0)" }], { duration: ms, easing: "ease-out" });
  }
  function flap(el, text, delay) {
    while (text.length < el.children.length) text += " ";
    Array.prototype.forEach.call(el.children, function (t, i) {
      var target = text.charAt(i) === " " ? NBSP : text.charAt(i);
      if (t.textContent === target) return;
      if (reduceMotion) { t.textContent = target; return; }
      var steps = 2 + Math.floor(Math.random() * 5);
      (function run(k, wait) {
        setTimeout(function () {
          t.textContent = k === 0 ? target : GLYPHS.charAt(Math.random() * GLYPHS.length | 0);
          flipAnim(t, 100);
          if (k > 0) run(k - 1, 65);
        }, wait);
      })(steps, delay + i * 30);
    });
  }
  function setStatus(li, f, delay) {
    var st = $(".b-st", li);
    if (st.textContent === f.status) return;
    setTimeout(function () {
      st.textContent = f.status;
      st.classList.toggle("ok", f.ok);
      if (!reduceMotion) flipAnim(st, 380);
    }, reduceMotion ? 0 : delay);
  }
  function render(first) {
    rowsEl.forEach(function (li, r) {
      var f = flights[r], d = first ? 500 + r * 160 : r * 110;
      flap($(".b-time", li), f.time, d);
      flap($(".b-city", li), f.city, d + 120);
      setStatus(li, f, d + 500);
    });
  }
  rowsEl.forEach(function (li) {
    tiles($(".b-time", li), TIME_LEN);
    tiles($(".b-city", li), CITY_LEN);
  });
  /* ---------- Loader (see inline script in <head>) ---------- */
  var root = document.documentElement;
  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    root.classList.remove("is-locked");
    render(true);
  }
  function finishLoader() {
    unlock();
    root.classList.remove("is-loading");
  }
  if (root.classList.contains("is-loading")) {
    setTimeout(unlock, 2000);         // doors start opening
    setTimeout(finishLoader, 2950);   // doors fully open
    $("#loader").addEventListener("click", finishLoader); // click skips the intro
    document.addEventListener("keydown", function skip() {
      finishLoader(); document.removeEventListener("keydown", skip);
    });
  } else {
    unlock();
  }

  var toMin = function (t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; };
  var fromMin = function (m) { m = (m + 1440) % 1440; return ("0" + (m / 60 | 0)).slice(-2) + ":" + ("0" + m % 60).slice(-2); };
  var pick = function (a) { return a[Math.random() * a.length | 0]; };

  if (!reduceMotion) {
    setInterval(function () {
      if (document.hidden) return;
      var shown = flights.map(function (f) { return f.city; });
      var city = pick(DEST.filter(function (c) { return shown.indexOf(c) < 0; }));
      var last = flights[flights.length - 1];
      var s = pick(STATUSES);
      flights = flights.slice(1).concat({
        time: fromMin(toMin(last.time) + 35 + (Math.random() * 6 | 0) * 10),
        city: city, status: s[0], ok: s[1]
      });
      render(false);
    }, 5200);
  }

  // gentle parallax of board + boarding pass (mouse only)
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var visual = $(".hero__visual"), pending = false, mx = 0, my = 0;
    $(".hero").addEventListener("pointermove", function (e) {
      mx = e.clientX / window.innerWidth - .5; my = e.clientY / window.innerHeight - .5;
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        visual.style.setProperty("--mx", mx.toFixed(3));
        visual.style.setProperty("--my", my.toFixed(3));
        pending = false;
      });
    });
  }

  /* ---------- Scroll reveal ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        io.unobserve(el);
        if (el.classList.contains("route-wrap")) { el.classList.add("is-drawn"); return; }
        el.classList.add("is-visible");
        // after the reveal, hand transitions back to the element's own hover styles
        setTimeout(function () {
          el.removeAttribute("data-reveal"); el.classList.remove("is-visible"); el.style.removeProperty("--i");
        }, 900 + (parseInt(el.style.getPropertyValue("--i"), 10) || 0) * 90);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });

    [[".section__head", false], [".service", true], [".helper__box", false], [".route li", true],
     [".price", true], [".price-table-wrap", false], [".faq__list details", true],
     [".request__text", false], [".form", false]].forEach(function (g) {
      $$(g[0]).forEach(function (el, i) {
        el.setAttribute("data-reveal", "");
        if (g[1]) el.style.setProperty("--i", i % 6);
        io.observe(el);
      });
    });
    io.observe($(".route-wrap"));
    // never leave a keyboard-focused element invisible
    document.addEventListener("focusin", function (e) {
      var r = e.target.closest && e.target.closest("[data-reveal]");
      if (r) r.classList.add("is-visible");
    });
  } else {
    $(".route-wrap").classList.add("is-drawn");
  }

  /* ---------- Visa helper ---------- */
  var VISAS = {
    b2: { code: "B-2", title: "Туристична віза", option: "B1/B2 — туризм, гостини",
      points: ["Подорож, відпочинок, відвідування рідних і друзів", "Зазвичай видається як комбінована B1/B2", "Головне — показати зв'язки з Україною та мету повернення"] },
    b1: { code: "B-1", title: "Ділова віза", option: "B1 — ділова поїздка",
      points: ["Переговори, конференції, виставки, тренінги", "Без працевлаштування в США", "Знадобляться запрошення та лист від роботодавця"] },
    f1: { code: "F-1", title: "Студентська віза", option: "F-1 — навчання",
      points: ["Навчання в університеті, коледжі, мовній школі", "Потрібна форма I-20 від навчального закладу", "Оплата збору SEVIS до співбесіди"] },
    j1: { code: "J-1", title: "Віза за програмою обміну", option: "J-1 — обмін, Work & Travel",
      points: ["Work & Travel, стажування, au pair, наукові обміни", "Потрібна форма DS-2019 від спонсора програми", "Допоможемо підготуватися до питань про програму"] },
    m1: { code: "M-1", title: "Віза для проф. навчання", option: "M-1 — курси",
      points: ["Професійні та технічні курси (не академічні)", "Також потрібна форма I-20", "Тривалість перебування обмежена програмою"] },
    other: { code: "?", title: "Розберемося разом", option: "Інше",
      points: ["Робочі візи (H, L, O) потребують петиції роботодавця", "Є й інші категорії — від транзитних до медичних", "Розкажіть про ситуацію — підкажемо реальні варіанти"] }
  };
  var result = $("#helperResult");
  var visaSelect = $("#f-visa");

  $$(".chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      $$(".chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
      chip.setAttribute("aria-pressed", "true");
      var v = VISAS[chip.dataset.visa];
      result.classList.remove("is-in"); void result.offsetWidth; result.classList.add("is-in");
      result.innerHTML =
        "<h3><span>" + v.code + "</span> · " + v.title + "</h3>" +
        "<ul>" + v.points.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ul>" +
        '<a href="#request" class="btn" id="helperCta">Обговорити мою ситуацію</a>';
      $("#helperCta").addEventListener("click", function () { visaSelect.value = v.option; });
    });
  });

  /* ---------- Plan buttons prefill ---------- */
  $$("[data-plan]").forEach(function (b) {
    b.addEventListener("click", function () { $("#f-plan").value = b.dataset.plan; });
  });

  /* ---------- Phone mask (+380 XX XXX XX XX) ---------- */
  var phone = $("#f-phone");
  phone.addEventListener("input", function () {
    var d = digits(phone.value);
    if (!d) { phone.value = ""; return; }
    if (d.charAt(0) === "0") d = "38" + d;          // 050… → 38050…
    else if (/^80\d/.test(d)) d = "3" + d;          // 8050… → 38050…
    if (d.indexOf("380") !== 0) { phone.value = "+" + d.slice(0, 15); return; } // foreign number
    d = d.slice(3, 12);
    var out = "+380";
    if (d.length) out += " " + d.slice(0, 2);
    if (d.length > 2) out += " " + d.slice(2, 5);
    if (d.length > 5) out += " " + d.slice(5, 7);
    if (d.length > 7) out += " " + d.slice(7, 9);
    phone.value = out;
  });

  /* ---------- Form ---------- */
  var form = $("#requestForm");
  var status = $("#formStatus");
  var btn = $("#submitBtn");
  var nameInput = $("#f-name");
  var consent = $("#f-consent");

  function mark(input, bad) {
    var wrap = input.closest(".field") || input.closest(".consent");
    if (wrap) wrap.classList.toggle("is-invalid", bad);
    input.setAttribute("aria-invalid", String(bad));
    return !bad;
  }
  function validate() {
    var a = mark(nameInput, nameInput.value.trim().length < 2);
    var b = mark(phone, digits(phone.value).length < 10);
    var c = mark(consent, !consent.checked);
    return a && b && c;
  }
  $$("input", form).forEach(function (inp) {
    inp.addEventListener("input", function () {
      var wrap = inp.closest(".is-invalid");
      if (wrap) { wrap.classList.remove("is-invalid"); inp.removeAttribute("aria-invalid"); }
    });
  });

  function setBusy(busy) {
    btn.setAttribute("aria-busy", String(busy));
    btn.disabled = busy;
    $(".btn__label", btn).textContent = busy ? "Надсилаємо…" : "Чекаю на дзвінок";
  }
  function showDone() {
    form.classList.add("is-sent");
    form.innerHTML =
      '<div class="form__done-icon" aria-hidden="true">✓</div>' +
      "<h3>Дякуємо! Заявку отримано</h3>" +
      "<p>Ми зв'яжемося з вами найближчим часом — зазвичай протягом кількох годин у робочий час.</p>";
    form.setAttribute("tabindex", "-1");
    form.focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.className = "form__status"; status.textContent = "";
    if (!validate()) {
      status.className = "form__status is-error";
      status.textContent = "Заповніть виділені поля — і можна надсилати.";
      var firstBad = $(".is-invalid input", form);
      if (firstBad) firstBad.focus();
      return;
    }
    if (form.botcheck.checked) return; // bot

    var data = {
      "Ім'я": nameInput.value.trim(),
      "Телефон": phone.value.trim(),
      "Зв'язок через": (form.querySelector("[name=contact_via]:checked") || {}).value,
      "Тип візи": visaSelect.value,
      "Тариф": $("#f-plan").value || "—",
      "Коментар": $("#f-msg").value.trim() || "—"
    };

    var request;
    if (cfg.telegramEndpoint) {
      // Google Apps Script → Telegram. text/plain keeps it a "simple" request (no CORS preflight).
      request = fetch(cfg.telegramEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: data["Ім'я"], phone: data["Телефон"], contact_via: data["Зв'язок через"],
          visa_type: data["Тип візи"], plan: data["Тариф"], message: data["Коментар"]
        })
      });
    } else if (cfg.web3formsKey) {
      var brand = cfg.brand || DEFAULT_BRAND;
      request = fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.assign({
          access_key: cfg.web3formsKey,
          subject: "Нова заявка з сайту " + brand + ": " + data["Ім'я"],
          from_name: brand
        }, data))
      });
    } else {
      console.warn("[Демо-режим] Заявку не надіслано — додайте telegramEndpoint у js/config.js", data);
      showDone();
      return;
    }

    setBusy(true);
    request
      .then(function (r) { return r.json(); })
      .then(function (res) { return { success: res && (res.success || res.ok), message: res && (res.message || res.error) }; })
      .then(function (res) {
        if (res && res.success) showDone();
        else throw new Error(res && res.message);
      })
      .catch(function () {
        setBusy(false);
        status.className = "form__status is-error";
        status.textContent = "Не вдалося надіслати. Перевірте інтернет і спробуйте ще раз — або напишіть нам у месенджер.";
      });
  });
})();
