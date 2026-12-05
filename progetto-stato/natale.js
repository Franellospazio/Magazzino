/* ═══════════════════════════════════════════════════════════════════════════
   TEMA NATALIZIO — livello solo grafico, indipendente dal resto del sito
   ───────────────────────────────────────────────────────────────────────────
   ► INTERRUTTORE: cambia «attivo» qui sotto.
       true  = tema natalizio
       false = grafica originale (sfondo 1.jpg compreso), subito, senza
               toccare nient'altro
   ► «periodo»: anche se attivo, il tema c'è solo fra queste date
     (mese-giorno). null = sempre.
   ► Per provare senza cambiare il file: aggiungi ?natale=0 o ?natale=1
     all'indirizzo della pagina.

   Cosa NON fa: non tocca script.js, le API, il login, i pulsanti o i dati.
   Aggiunge solo elementi decorativi che non si possono cliccare
   (pointer-events: none) e una classe «tema-natale» sull'<html> a cui sono
   agganciate tutte le regole di natale.css. Niente classe = niente tema.
   ═══════════════════════════════════════════════════════════════════════════ */
window.TEMA_NATALIZIO = {
  attivo: true,
  periodo: { dal: "12-01", al: "01-07" },
  neve: true,      // fiocchi che cadono (solo pagina principale e login)
  slitta: true,    // la slitta che attraversa il cielo, una volta per sessione
};

(function () {
  "use strict";
  var cfg = window.TEMA_NATALIZIO || {};

  // ── acceso o spento? ────────────────────────────────────────────────────
  function nelPeriodo(p) {
    if (!p || !p.dal || !p.al) return true;
    var d = new Date();
    var oggi = (d.getMonth() + 1) * 100 + d.getDate();
    var n = function (s) { var x = s.split("-"); return +x[0] * 100 + +x[1]; };
    var a = n(p.dal), b = n(p.al);
    return a <= b ? (oggi >= a && oggi <= b) : (oggi >= a || oggi <= b);   // a cavallo d'anno
  }
  var forza = null;
  try { forza = new URLSearchParams(location.search).get("natale"); } catch (e) {}
  var acceso = forza === "1" ? true : forza === "0" ? false
             : (cfg.attivo === true && nelPeriodo(cfg.periodo));
  if (!acceso) return;                       // grafica originale: non si fa nulla

  var html = document.documentElement;
  html.classList.add("tema-natale");

  // pagine: «piena» = scena completa; «leggera» = solo festone e colori
  var pagina = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  var PIENA = { index: 1, login: 1 };
  var modo = PIENA[pagina] ? "piena" : "leggera";
  html.setAttribute("data-natale", modo);
  html.setAttribute("data-natale-pagina", pagina);

  var muoversi = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // il carattere scritto a mano solo per i cartellini (decorativo)
  var font = document.createElement("link");
  font.rel = "stylesheet";
  font.href = "https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap";
  document.head.appendChild(font);

  // ── disegni (SVG) ───────────────────────────────────────────────────────
  // L'albero è fatto di vetreria da laboratorio: tre beute impilate col
  // liquido verde, palline-pallone e una stella. Il vaso è un becher.
  function beuta(cx, base, w, h, collo, id) {
    var top = base - h, cw = collo / 2, bw = w / 2;
    var corpo = "M" + (cx - cw) + "," + (top - 16) + " h" + collo + " v16 L" + (cx + bw) + "," + (base - 6) +
      " q3,6 -5,6 H" + (cx - bw + 5) + " q-8,0 -5,-6 L" + (cx - cw) + "," + top + " Z";
    var liv = top + h * 0.28;
    return '<g>' +
      '<clipPath id="cl' + id + '"><path d="' + corpo + '"/></clipPath>' +
      '<path d="' + corpo + '" fill="rgba(214,240,248,.16)"/>' +
      '<g clip-path="url(#cl' + id + ')">' +
        '<rect x="' + (cx - bw) + '" y="' + liv + '" width="' + w + '" height="' + (base - liv) + '" fill="url(#liquido)"/>' +
        '<path d="M' + (cx - bw) + ',' + liv + ' q' + (bw / 2) + ',-4 ' + bw + ',0 t' + bw + ',0" fill="none" stroke="#9fe0b8" stroke-width="2" opacity=".7"/>' +
        '<circle class="nt-bolla" cx="' + (cx - bw * .25) + '" cy="' + (base - 10) + '" r="2.6" fill="#d9fbe6"/>' +
        '<circle class="nt-bolla nt-b2" cx="' + (cx + bw * .2) + '" cy="' + (base - 8) + '" r="1.9" fill="#d9fbe6"/>' +
        '<circle class="nt-bolla nt-b3" cx="' + cx + '" cy="' + (base - 12) + '" r="1.5" fill="#d9fbe6"/>' +
      '</g>' +
      '<path d="' + corpo + '" fill="none" stroke="#cfeef7" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M' + (cx - bw * .55) + ',' + (base - 14) + ' L' + (cx - cw - 2) + ',' + (top + 6) + '" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>' +
      '</g>';
  }
  function pallina(x, y, colore) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<line x1="0" y1="-12" x2="0" y2="-5" stroke="#e8b64c" stroke-width="1"/>' +
      '<rect x="-2" y="-7" width="4" height="4" rx="1" fill="#e8b64c"/>' +
      '<circle r="6" fill="' + colore + '"/><circle cx="-2" cy="-2" r="1.8" fill="#fff" opacity=".7"/></g>';
  }
  var ALBERO =
    '<svg viewBox="0 0 240 360" role="presentation">' +
    '<defs><linearGradient id="liquido" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#3fae78"/><stop offset="1" stop-color="#1b6b4a"/></linearGradient>' +
    '<radialGradient id="alone"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/>' +
      '<stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>' +
    // becher-vaso
    '<path d="M86,292 h68 v52 q0,8 -8,8 h-52 q-8,0 -8,-8 Z" fill="rgba(214,240,248,.14)" stroke="#cfeef7" stroke-width="2.4"/>' +
    '<rect x="88" y="312" width="64" height="38" rx="6" fill="#b3263a" opacity=".9"/>' +
    '<path d="M154,300 h10" stroke="#cfeef7" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M100,304 h14 M100,316 h9 M100,328 h14" stroke="#cfeef7" stroke-width="1.6" opacity=".7"/>' +
    beuta(120, 296, 176, 104, 26, "a") +
    beuta(120, 210, 132, 80, 22, "b") +
    beuta(120, 142, 92, 60, 18, "c") +
    // festoncini dorati
    '<path d="M52,262 q68,26 136,-6" fill="none" stroke="#e8b64c" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>' +
    '<path d="M70,190 q50,20 100,-4" fill="none" stroke="#e8b64c" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>' +
    pallina(70, 280, "#c62f3b") + pallina(122, 268, "#e8b64c") + pallina(170, 276, "#5bc4d6") +
    pallina(88, 202, "#e8b64c") + pallina(150, 200, "#c62f3b") + pallina(110, 132, "#5bc4d6") +
    // stella
    '<circle class="nt-alone" cx="120" cy="38" r="34" fill="url(#alone)"/>' +
    '<path d="M120,16 l6.5,13.5 15,2 -11,10.3 2.7,14.7 -13.2,-7.1 -13.2,7.1 2.7,-14.7 -11,-10.3 15,-2 Z" fill="#f3c95a" stroke="#fff3c7" stroke-width="1.2"/>' +
    // pacchi
    '<g transform="translate(30,318)"><rect width="44" height="32" rx="3" fill="#1f6b4f"/><rect x="19" width="6" height="32" fill="#e8b64c"/>' +
      '<path d="M22,0 q-12,-12 -16,-2 q4,6 16,2 q12,4 16,-2 q-4,-10 -16,2" fill="none" stroke="#e8b64c" stroke-width="2.4"/></g>' +
    '<g transform="translate(166,326)"><rect width="38" height="24" rx="3" fill="#c62f3b"/><rect x="16" width="6" height="24" fill="#f5f8fc"/>' +
      '<rect y="9" width="38" height="5" fill="#f5f8fc"/></g>' +
    '</svg>';

  // Il pupazzo di neve chimico: occhialini, sciarpa e una beuta che fuma
  var PUPAZZO =
    '<svg viewBox="0 0 220 330" role="presentation">' +
    '<defs><radialGradient id="nevePup" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/>' +
      '<stop offset=".75" stop-color="#e6eff8"/><stop offset="1" stop-color="#bcd0e4"/></radialGradient></defs>' +
    '<ellipse cx="110" cy="318" rx="80" ry="10" fill="#0b1a30" opacity=".25"/>' +
    '<circle cx="110" cy="252" r="66" fill="url(#nevePup)"/>' +
    '<circle cx="110" cy="162" r="48" fill="url(#nevePup)"/>' +
    '<circle cx="110" cy="92" r="36" fill="url(#nevePup)"/>' +
    // braccia
    '<path d="M64,160 L22,128 M36,138 l-10,-2 M30,132 l-2,-10" stroke="#6b4a2e" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
    '<path d="M156,160 L190,184" stroke="#6b4a2e" stroke-width="3.5" stroke-linecap="round"/>' +
    // beuta in mano, col fumo
    '<g transform="translate(184,150)">' +
      '<path d="M8,10 h10 v10 l12,24 q2,6 -4,6 h-26 q-6,0 -4,-6 l12,-24 Z" fill="rgba(214,240,248,.35)" stroke="#cfeef7" stroke-width="2"/>' +
      '<path d="M0,40 l26,0 l3,6 q1,4 -3,4 h-26 q-4,0 -3,-4 Z" fill="#e0598b"/>' +
      '<path class="nt-fumo" d="M13,6 q-6,-8 0,-14 q6,-6 0,-14" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>' +
    '</g>' +
    // cappello di lana
    '<path d="M76,78 q6,-44 46,-40 q22,4 24,40 Z" fill="#c62f3b"/>' +
    '<rect x="72" y="72" width="78" height="12" rx="6" fill="#f5f8fc"/>' +
    '<circle cx="124" cy="38" r="9" fill="#f5f8fc"/>' +
    // occhialini da laboratorio
    '<rect x="80" y="84" width="60" height="5" rx="2" fill="#2d4f73"/>' +
    '<circle cx="98" cy="92" r="10" fill="rgba(191,230,240,.55)" stroke="#2d4f73" stroke-width="3"/>' +
    '<circle cx="122" cy="92" r="10" fill="rgba(191,230,240,.55)" stroke="#2d4f73" stroke-width="3"/>' +
    '<circle cx="99" cy="93" r="3" fill="#1c2633"/><circle cx="123" cy="93" r="3" fill="#1c2633"/>' +
    '<path d="M94,88 l4,-2" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>' +
    // naso e bocca
    '<path d="M110,100 l26,6 l-26,4 Z" fill="#ef8a2b"/>' +
    '<g fill="#1c2633"><circle cx="96" cy="114" r="2"/><circle cx="103" cy="118" r="2"/><circle cx="111" cy="119" r="2"/><circle cx="119" cy="117" r="2"/></g>' +
    // sciarpa
    '<path d="M76,124 q34,14 68,0 l2,12 q-36,14 -72,0 Z" fill="#1f6b4f"/>' +
    '<path d="M84,128 l0,10 M96,131 l0,11 M108,132 l0,11 M120,131 l0,11 M132,128 l0,10" stroke="#f5f8fc" stroke-width="3" opacity=".9"/>' +
    '<path d="M126,134 l10,40 l-14,2 l-6,-38 Z" fill="#1f6b4f"/>' +
    // bottoni
    '<g fill="#1c2633"><circle cx="110" cy="160" r="4"/><circle cx="110" cy="180" r="4"/><circle cx="110" cy="236" r="4.5"/></g>' +
    '</svg>';

  // La slitta: renna davanti, slitta carica di bottiglie e scatole del magazzino
  var SLITTA =
    '<svg viewBox="0 0 300 90" role="presentation"><g fill="#f6dc9a">' +
    // renna
    '<path d="M222,40 q10,-14 30,-8 l10,-10 4,3 -8,10 q6,4 4,12 l-10,2 q-2,10 -12,12 l4,18 -5,1 -6,-16 q-8,2 -16,0 l-6,16 -5,-1 4,-18 q-8,-6 -6,-16 Z"/>' +
    '<path d="M258,22 l-4,-12 m4,12 l6,-10 m-6,4 l-8,-4" stroke="#f6dc9a" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="266" cy="34" r="3" fill="#ff5a5a"/>' +
    // redini
    '<path d="M150,52 q36,-18 76,-10" stroke="#f6dc9a" stroke-width="1.6" fill="none"/>' +
    // slitta
    '<path d="M40,60 h112 q14,0 18,-14 l4,2 q-6,18 -22,18 h-110 q-8,0 -8,-6 Z"/>' +
    '<path d="M56,58 v-24 h86 l8,24 Z" opacity=".95"/>' +
    // carico: una beuta, una bottiglia, una scatola
    '<path d="M66,34 v-10 h6 v10 l8,0 v-4 Z" opacity=".9"/>' +
    '<path d="M84,34 l6,-14 v-8 h6 v8 l6,14 Z"/>' +
    '<rect x="106" y="16" width="26" height="18" rx="2"/>' +
    '<path d="M119,16 v18" stroke="#c62f3b" stroke-width="3"/>' +
    // Babbo Natale
    '<circle cx="146" cy="22" r="7"/><path d="M139,20 l9,-12 6,10 Z"/><circle cx="148" cy="8" r="2.5"/>' +
    '<path d="M136,34 q10,-10 20,0 Z"/>' +
    '</g></svg>';

  // ── costruzione della scena ─────────────────────────────────────────────
  function el(tag, cls, inner) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (inner) e.innerHTML = inner;
    e.setAttribute("aria-hidden", "true");
    return e;
  }

  function festone(larghezza) {
    var passo = larghezza < 600 ? 34 : 46;
    var n = Math.max(6, Math.round(larghezza / passo));
    var colori = ["#ff5a5a", "#f3c95a", "#5bd0e0", "#7ee08f", "#fff1c9"];
    var d = "M0,6";
    var lamp = "";
    for (var i = 0; i < n; i++) {
      var x0 = i * larghezza / n, x1 = (i + 1) * larghezza / n, xm = (x0 + x1) / 2;
      d += " Q" + xm.toFixed(1) + ",22 " + x1.toFixed(1) + ",6";
      var c = colori[i % colori.length];
      var y = 14;
      lamp += '<g class="nt-lampadina" style="--i:' + (i % 7) + ';--c:' + c + '" transform="translate(' + xm.toFixed(1) + ',' + y + ')">' +
        '<rect x="-3" y="-2" width="6" height="6" rx="1.5" fill="#2b3f2f"/>' +
        '<ellipse class="nt-vetro" cx="0" cy="11" rx="5.2" ry="8" fill="' + c + '"/>' +
        '<ellipse cx="-1.6" cy="8" rx="1.4" ry="2.6" fill="#fff" opacity=".6"/></g>';
    }
    return '<svg viewBox="0 0 ' + larghezza + ' 40" width="' + larghezza + '" height="40" preserveAspectRatio="none">' +
      '<path d="' + d + '" fill="none" stroke="#2b3f2f" stroke-width="2"/>' + lamp + '</svg>';
  }

  var COLLINE =
    '<svg viewBox="0 0 1440 160" preserveAspectRatio="none" role="presentation">' +
    '<path d="M0,92 C180,40 320,70 470,60 C640,48 760,100 930,84 C1100,68 1260,30 1440,64 V160 H0 Z" fill="#cfe0ee"/>' +
    '<g fill="#9fbcd6" opacity=".9">' +
      '<path d="M1180,64 l14,-34 14,34 Z M1190,52 l4,-30 4,30 Z"/><path d="M1216,70 l11,-28 11,28 Z"/>' +
      '<path d="M210,66 l12,-30 12,30 Z"/><path d="M236,70 l9,-22 9,22 Z"/></g>' +
    '<path d="M0,120 C220,86 380,118 620,106 C860,94 1040,130 1240,112 C1340,104 1400,98 1440,100 V160 H0 Z" fill="#eef4fa"/>' +
    '</svg>';

  function costruisci() {
    var body = document.body;
    if (!body || document.getElementById("natale-scena")) return;

    // festone: in alto nelle pagine «piene», sotto l'intestazione nelle altre
    var fest = el("div", "natale-festone");
    fest.id = "natale-festone";
    body.appendChild(fest);
    var ultimaL = 0;
    function disponiFestone() {
      var w = document.documentElement.clientWidth;
      if (w !== ultimaL) { fest.innerHTML = festone(w); ultimaL = w; }
      if (modo === "leggera") {
        var h = document.querySelector("header, .header");
        var r = h ? h.getBoundingClientRect() : null;
        fest.style.top = r ? (r.bottom + window.scrollY - 6) + "px" : "0px";
      }
    }
    disponiFestone();
    var t;
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(disponiFestone, 150); }, { passive: true });

    if (modo !== "piena") return;

    var scena = el("div", "natale-scena");
    scena.id = "natale-scena";
    scena.appendChild(el("div", "natale-stelle"));
    scena.appendChild(el("div", "natale-luna"));
    scena.appendChild(el("div", "natale-colline", COLLINE));
    var albero = el("div", "natale-albero", ALBERO +
      '<div class="natale-cartellino">Buone feste<br>dal magazzino!</div>');
    var pupazzo = el("div", "natale-pupazzo", PUPAZZO +
      '<div class="natale-cartellino natale-cartellino--nome">Dott. Neve</div>');
    scena.appendChild(albero);
    scena.appendChild(pupazzo);
    body.insertBefore(scena, body.firstChild);

    if (cfg.neve !== false && muoversi) nevica(scena);
    if (cfg.slitta !== false && muoversi) slitta();
  }

  // ── neve: pochi fiocchi, leggeri, in pausa quando la pagina non si vede ──
  function nevica(scena) {
    var c = document.createElement("canvas");
    c.className = "natale-neve";
    c.setAttribute("aria-hidden", "true");
    scena.insertBefore(c, scena.querySelector(".natale-albero"));
    var ctx = c.getContext("2d");
    if (!ctx) return;
    var fiocchi = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function misura() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      c.style.width = W + "px"; c.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(24, Math.min(90, Math.round(W * H / 16000)));
      while (fiocchi.length < n) fiocchi.push(nuovo(true));
      fiocchi.length = n;
    }
    function nuovo(ovunque) {
      var r = Math.random() * 2.2 + 0.8;
      return { x: Math.random() * W, y: ovunque ? Math.random() * H : -6, r: r,
               v: 0.25 + r * 0.22, f: Math.random() * Math.PI * 2, a: 0.45 + Math.random() * 0.45 };
    }
    misura();
    var tm;
    window.addEventListener("resize", function () { clearTimeout(tm); tm = setTimeout(misura, 150); }, { passive: true });
    var prima = 0, attivo = true;
    function passo(ora) {
      if (!attivo) return;
      var dt = Math.min(48, ora - (prima || ora)) / 16.7;
      prima = ora;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < fiocchi.length; i++) {
        var p = fiocchi[i];
        p.f += 0.012 * dt;
        p.y += p.v * dt;
        p.x += Math.sin(p.f) * 0.35 * dt;
        if (p.y > H + 6) { fiocchi[i] = nuovo(false); continue; }
        ctx.globalAlpha = p.a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
      }
      requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
    document.addEventListener("visibilitychange", function () {
      attivo = !document.hidden;
      if (attivo) { prima = 0; requestAnimationFrame(passo); }
    });
  }

  // ── la slitta: un solo passaggio a sessione, qualche secondo dopo l'apertura
  function slitta() {
    try { if (sessionStorage.getItem("natale-slitta")) return; sessionStorage.setItem("natale-slitta", "1"); }
    catch (e) { /* senza sessionStorage passa comunque */ }
    var s = el("div", "natale-slitta", SLITTA);
    document.body.appendChild(s);
    setTimeout(function () { s.classList.add("in-volo"); }, 1600);
    s.addEventListener("animationend", function () { s.remove(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", costruisci);
  else costruisci();
})();
