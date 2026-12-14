/* Termas del Campo · demo */
(function () {
  // Número de WhatsApp en formato internacional (A CONFIRMAR con el balneario)
  var WA = "5492262631722";
  var DEFAULT_MSG = "Hola, quería hacer una consulta sobre Termas del Campo.";

  function waLink(msg) {
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg || DEFAULT_MSG);
  }

  // Enlaces de WhatsApp con mensaje armado según el botón
  document.querySelectorAll("[data-wa]").forEach(function (el) {
    el.setAttribute("href", waLink(el.getAttribute("data-wa")));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  // Fotos: si falta el archivo, queda el degradé de respaldo
  document.querySelectorAll(".ph img").forEach(function (img) {
    function fail() { img.classList.add("missing"); img.parentElement.classList.add("empty"); }
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener("error", fail);
  });


  // Estado del complejo: abierto viernes a domingo de 10 a 17 h (hora de Argentina)
  var DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  function nowAR() { var d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() - 180) * 60000); }
  function openDay(dow) { return dow === 5 || dow === 6 || dow === 0; }
  function status() {
    var n = nowAR(), dow = n.getDay(), h = n.getHours() + n.getMinutes() / 60;
    if (openDay(dow) && h >= 10 && h < 17) return { open: true, text: "Abierto ahora · hasta las 17 h" };
    if (openDay(dow) && h < 10) return { open: false, text: "Hoy abrimos a las 10 h" };
    var add = 1; while (!openDay((dow + add) % 7)) add++;
    var next = DAYS[(dow + add) % 7];
    return { open: false, text: (add === 1 ? "Abrimos mañana" : "Abrimos el " + next) + " a las 10 h" };
  }
  var st = status();
  document.querySelectorAll("[data-status]").forEach(function (el) { el.textContent = st.text; });
  var tb = document.querySelector(".topbar"); if (tb) tb.classList.toggle("closed", !st.open);
  document.querySelectorAll(".topbar,.beach").forEach(function (el) { el.classList.toggle("closed", !st.open); });

  // Clima en el complejo (Open-Meteo, sin clave). Si falla, se oculta solo ese dato
  var card = document.querySelector("[data-beach]");
  if (card) {
    card.hidden = false;
    if (window.fetch) {
      fetch("https://api.open-meteo.com/v1/forecast?latitude=-38.72&longitude=-59.05&current=temperature_2m,weather_code,wind_speed_10m&timezone=America%2FArgentina%2FBuenos_Aires")
        .then(function (r) { return r.json(); })
        .then(function (d) {
          var c = d && d.current; if (!c) return;
          var SKY = { 0: "Despejado", 1: "Mayormente despejado", 2: "Parcialmente nublado", 3: "Nublado", 45: "Niebla", 48: "Niebla", 51: "Llovizna", 53: "Llovizna", 55: "Llovizna", 61: "Lluvia", 63: "Lluvia", 65: "Lluvia fuerte", 80: "Chaparrones", 81: "Chaparrones", 82: "Chaparrones", 95: "Tormenta", 96: "Tormenta", 99: "Tormenta" };
          var t = card.querySelector('[data-b="air"]'); if (t) t.textContent = Math.round(c.temperature_2m) + "° · " + (SKY[c.weather_code] || ""); var cell = card.querySelector("[data-air]"); if (cell) cell.hidden = false;
        }).catch(function () {});
    }
  }

  // Header sólido al hacer scroll y barra móvil
  var header = document.querySelector(".site-header");
  var bar = document.querySelector(".mobile-bar");
  var hero = document.querySelector(".hero");
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("solid", y > 40);
    if (bar && hero) bar.classList.toggle("show", y > hero.offsetHeight * 0.6);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();


  // Menú móvil
  var drawer = document.querySelector(".drawer");
  document.querySelectorAll("[data-menu]").forEach(function (b) {
    b.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      document.body.style.overflow = open ? "hidden" : "";
    });
  });
  drawer.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { drawer.classList.remove("open"); document.body.style.overflow = ""; });
  });


  // Secciones internas: se muestran en el sitio completo
  var toast = document.querySelector(".toast"), tt;
  document.querySelectorAll("[data-page]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if (drawer.classList.contains("open")) { drawer.classList.remove("open"); document.body.style.overflow = ""; }
      toast.textContent = "Sección disponible en el sitio completo";
      toast.classList.add("show");
      clearTimeout(tt);
      tt = setTimeout(function () { toast.classList.remove("show"); }, 2600);
    });
  });

  // Pestañas
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var n = tabs[(i + d + tabs.length) % tabs.length];
      select(n); n.focus();
    });
  });


  // Actividades en el celular: flechas que aparecen y se van al deslizar
  var actsWrap = document.querySelector(".acts-wrap");
  if (actsWrap) {
    var acts = actsWrap.querySelector(".acts,.pools");
    actsWrap.classList.add("at-start");
    var showArrows = function () {
      if (actsWrap.classList.contains("ready")) return;
      setTimeout(function () { actsWrap.classList.add("ready"); }, 1300); // después de la ola
    };
    if ("IntersectionObserver" in window) {
      var aio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { showArrows(); aio.disconnect(); } }, { threshold: 0.5 });
      aio.observe(acts);
    } else { showArrows(); }
    var startX = acts.scrollLeft;
    acts.addEventListener("scroll", function () {
      actsWrap.classList.toggle("at-start", acts.scrollLeft < 8);
      if (Math.abs(acts.scrollLeft - startX) > 24) actsWrap.classList.add("swiped");
    }, { passive: true });
    actsWrap.querySelectorAll("[data-acts]").forEach(function (b) {
      b.addEventListener("click", function () {
        var card = acts.querySelector(".act,.pool");
        acts.scrollBy({ left: (+b.dataset.acts) * (card ? card.offsetWidth + 16 : 280), behavior: "smooth" });
      });
    });
  }

  // Barra de compra: próximos días de apertura y entradas
  var form = document.querySelector(".book");
  if (form) {
    var sel = form.querySelector("#b-date"), n0 = nowAR(), added = 0;
    for (var i = 0; added < 6 && i < 21; i++) {
      var d = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate() + i);
      if (!openDay(d.getDay())) continue;
      if (i === 0 && n0.getHours() >= 17) continue;
      var o = document.createElement("option");
      var label = DAYS[d.getDay()].charAt(0).toUpperCase() + DAYS[d.getDay()].slice(1) + " " + d.getDate() + "/" + (d.getMonth() + 1);
      o.textContent = i === 0 ? "Hoy, " + label.toLowerCase() : label; sel.appendChild(o); added++;
    }
    var out = form.querySelector("output");
    form.querySelectorAll("[data-d]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = Math.min(20, Math.max(1, +out.value + +b.dataset.d));
        out.value = v; out.textContent = v;
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      window.open("https://termasdelcampo.com/entradas/", "_blank", "noopener");
    });
  }

  // Animación de entrada
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal,.stagger").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal,.stagger").forEach(function (el) { el.classList.add("in"); });
  }

  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
