/* ═══════════════════════════════════════════════════════════════════════════
   TEMA NATALIZIO «MAGLIONE DEL MAGAZZINO» — solo grafica, livello a parte
   ───────────────────────────────────────────────────────────────────────────
   ► INTERRUTTORE: «attivo» qui sotto.
       true  = tema natalizio
       false = grafica originale (sfondo 1.jpg compreso), senza toccare altro
   ► «periodo»: anche se attivo, il tema c'è solo fra queste date
     (mese-giorno). null = sempre.
   ► Per provare senza cambiare il file: ?natale=0 o ?natale=1 nell'indirizzo.

   Non tocca script.js, API, login, pulsanti o dati. Le decorazioni stanno
   SOTTO ai contenuti del sito (o in zone vuote): quelle che si possono
   toccare (lucine, pupazzo, albero, calendario) non coprono mai un
   pulsante o un campo. Niente classe «tema-natale» sull'<html> = niente tema.
   ═══════════════════════════════════════════════════════════════════════════ */
window.TEMA_NATALIZIO = {
  attivo: true,
  periodo: { dal: "12-01", al: "01-07" },
  neve: true,          // fiocchi che cadono
  slitta: true,        // la slitta passa una volta per sessione
  calendario: true,    // il calendario dell'Avvento (il pacchetto in alto a destra)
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
    return a <= b ? (oggi >= a && oggi <= b) : (oggi >= a || oggi <= b);
  }
  var forza = null;
  try { forza = new URLSearchParams(location.search).get("natale"); } catch (e) {}
  var acceso = forza === "1" ? true : forza === "0" ? false
             : (cfg.attivo === true && nelPeriodo(cfg.periodo));
  if (!acceso) return;

  var html = document.documentElement;
  html.classList.add("tema-natale");
  var pagina = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  var modo = ({ index: 1, login: 1 })[pagina] ? "piena" : "leggera";
  html.setAttribute("data-natale", modo);
  html.setAttribute("data-natale-pagina", pagina);
  var muoversi = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  var font = document.createElement("link");
  font.rel = "stylesheet";
  font.href = "https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap";
  document.head.appendChild(font);

  function memLeggi(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function memScrivi(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function el(tag, cls, inner, decorativo) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (inner) e.innerHTML = inner;
    if (decorativo !== false) e.setAttribute("aria-hidden", "true");
    return e;
  }

  // ════════════════════════════════════════════════════════════════════════
  // IL MAGLIONE: fascia a maglia rossa con i motivi in lana panna
  // ════════════════════════════════════════════════════════════════════════
  var MOTIVI = {
    fiocco: ["....#....", ".#..#..#.", "..#.#.#..", "...###...", "#########", "...###...", "..#.#.#..", ".#..#..#.", "....#...."],
    beuta:  ["...###...", "...#.#...", "...#.#...", "..#...#..", "..#...#..", ".#.....#.", ".#ooooo#.", "#ooooooo#", "#########"],
    albero: ["....*....", "...###...", "..##o##..", "...###...", "..#o###..", ".#####o#.", "####o####", "....#....", "...###..."],
    regalo: ["..#...#..", "...#.#...", "#########", "#...*...#", "#...*...#", "#########", "#...*...#", "#...*...#", "#########"],
    renna:  ["#.#...#.#", ".##...##.", "..#####..", "...#o#...", "...###...", "...###...", "..#####..", "...#.#...", "...#.#..."],
  };
  var SEQUENZA = ["fiocco", "beuta", "albero", "renna", "regalo", "fiocco", "beuta", "albero", "regalo", "renna"];
  var COL = { "#": "#f6ecd8", "o": "#7fd3a0", "*": "#e8b64c" };

  function maglione(w, c) {
    var h = c * 9 + 22;
    var s = '<svg class="nt-maglia" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' +
      '<defs><pattern id="ntPunto" width="8" height="7" patternUnits="userSpaceOnUse">' +
        '<path d="M0.5,0.5 L4,6 L7.5,0.5" fill="none" stroke="#7d1420" stroke-width="1.3" opacity=".55"/></pattern>' +
      '<pattern id="ntZig" width="10" height="6" patternUnits="userSpaceOnUse">' +
        '<path d="M0,6 L5,0 L10,6 Z" fill="#f6ecd8"/></pattern></defs>' +
      '<rect width="' + w + '" height="' + h + '" fill="#b4232f"/>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#ntPunto)"/>' +
      '<rect y="2" width="' + w + '" height="6" fill="url(#ntZig)" opacity=".9"/>' +
      '<rect y="' + (h - 8) + '" width="' + w + '" height="6" fill="url(#ntZig)" opacity=".9" transform="rotate(180 ' + (w / 2) + " " + (h - 5) + ')"/>';
    var passo = c * 9 + c * 5, n = Math.ceil(w / passo) + 1, x0 = (w - (n - 1) * passo - c * 9) / 2;
    for (var i = 0; i < n; i++) {
      var m = MOTIVI[SEQUENZA[i % SEQUENZA.length]], ox = x0 + i * passo, oy = 11;
      for (var r = 0; r < 9; r++) for (var k = 0; k < 9; k++) {
        var ch = m[r][k];
        if (ch !== ".") s += '<rect x="' + (ox + k * c) + '" y="' + (oy + r * c) + '" width="' + (c - .4) + '" height="' + (c - .4) + '" rx=".6" fill="' + COL[ch] + '"/>';
      }
      var px = ox + passo - c * 2.5;
      s += '<circle cx="' + px + '" cy="' + (oy + c * 4.5) + '" r="' + (c * .55) + '" fill="#f6ecd8" opacity=".75"/>';
    }
    return { svg: s + "</svg>", h: h };
  }

  // ── le lucine appese sotto al maglione (si possono toccare) ─────────────
  var COLORI_LUCI = ["#ff5a5a", "#f3c95a", "#5bd0e0", "#7ee08f", "#fff1c9", "#ff8fc7"];
  function lucine(w) {
    var passo = w < 600 ? 38 : 48, n = Math.max(6, Math.round(w / passo));
    var d = "M0,2", g = "";
    for (var i = 0; i < n; i++) {
      var x0 = i * w / n, x1 = (i + 1) * w / n, xm = (x0 + x1) / 2;
      d += " Q" + xm.toFixed(1) + ",14 " + x1.toFixed(1) + ",2";
      var c = COLORI_LUCI[i % COLORI_LUCI.length];
      g += '<g class="nt-lampadina" data-i="' + i + '" style="--i:' + (i % 8) + ';--c:' + c + '" transform="translate(' + xm.toFixed(1) + ',9)">' +
        '<rect x="-14" y="-6" width="28" height="34" fill="transparent"/>' +        // area da toccare
        '<g class="nt-dondolo"><rect x="-3" y="-1" width="6" height="6" rx="1.5" fill="#24382b"/>' +
        '<ellipse class="nt-vetro" cx="0" cy="13" rx="5.6" ry="8.6" fill="' + c + '"/>' +
        '<ellipse cx="-1.8" cy="10" rx="1.5" ry="2.8" fill="#fff" opacity=".65"/></g></g>';
    }
    return '<svg width="' + w + '" height="36" viewBox="0 0 ' + w + ' 36"><path d="' + d + '" fill="none" stroke="#24382b" stroke-width="2"/>' + g + "</svg>";
  }

  // ════════════════════════════════════════════════════════════════════════
  // I DISEGNI
  // ════════════════════════════════════════════════════════════════════════
  function beuta(cx, base, w, h, collo, id) {
    var top = base - h, cw = collo / 2, bw = w / 2;
    var corpo = "M" + (cx - cw) + "," + (top - 16) + " h" + collo + " v16 L" + (cx + bw) + "," + (base - 6) +
      " q3,6 -5,6 H" + (cx - bw + 5) + " q-8,0 -5,-6 L" + (cx - cw) + "," + top + " Z";
    var liv = top + h * 0.28;
    return '<g><clipPath id="cl' + id + '"><path d="' + corpo + '"/></clipPath>' +
      '<path d="' + corpo + '" fill="rgba(214,240,248,.16)"/>' +
      '<g clip-path="url(#cl' + id + ')">' +
        '<rect x="' + (cx - bw) + '" y="' + liv + '" width="' + w + '" height="' + (base - liv) + '" fill="url(#liquido)"/>' +
        '<path d="M' + (cx - bw) + ',' + liv + ' q' + (bw / 2) + ',-4 ' + bw + ',0 t' + bw + ',0" fill="none" stroke="#a9ecc4" stroke-width="2" opacity=".7"/>' +
        '<circle class="nt-bolla" cx="' + (cx - bw * .25) + '" cy="' + (base - 10) + '" r="2.6" fill="#e3fdee"/>' +
        '<circle class="nt-bolla nt-b2" cx="' + (cx + bw * .2) + '" cy="' + (base - 8) + '" r="1.9" fill="#e3fdee"/>' +
        '<circle class="nt-bolla nt-b3" cx="' + cx + '" cy="' + (base - 12) + '" r="1.5" fill="#e3fdee"/>' +
      '</g><path d="' + corpo + '" fill="none" stroke="#dff4fa" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M' + (cx - bw * .55) + ',' + (base - 14) + ' L' + (cx - cw - 2) + ',' + (top + 6) + '" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/></g>';
  }
  function pallina(x, y, colore) {
    return '<g class="nt-pallina" style="transform-origin:' + x + 'px ' + (y - 12) + 'px"><g transform="translate(' + x + ',' + y + ')">' +
      '<line x1="0" y1="-12" x2="0" y2="-5" stroke="#e8b64c" stroke-width="1"/><rect x="-2" y="-7" width="4" height="4" rx="1" fill="#e8b64c"/>' +
      '<circle r="6" fill="' + colore + '"/><circle cx="-2" cy="-2" r="1.8" fill="#fff" opacity=".7"/></g></g>';
  }
  var ALBERO = '<svg viewBox="0 0 240 360">' +
    '<defs><linearGradient id="liquido" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fe0a4"/><stop offset="1" stop-color="#249163"/></linearGradient>' +
    '<radialGradient id="alone"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>' +
    '<path d="M86,292 h68 v52 q0,8 -8,8 h-52 q-8,0 -8,-8 Z" fill="rgba(214,240,248,.14)" stroke="#dff4fa" stroke-width="2.4"/>' +
    '<rect x="88" y="312" width="64" height="38" rx="6" fill="#b3263a" opacity=".9"/>' +
    '<path d="M154,300 h10" stroke="#dff4fa" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M100,304 h14 M100,316 h9 M100,328 h14" stroke="#dff4fa" stroke-width="1.6" opacity=".7"/>' +
    beuta(120, 296, 176, 104, 26, "a") + beuta(120, 210, 132, 80, 22, "b") + beuta(120, 142, 92, 60, 18, "c") +
    '<path d="M52,262 q68,26 136,-6" fill="none" stroke="#e8b64c" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>' +
    '<path d="M70,190 q50,20 100,-4" fill="none" stroke="#e8b64c" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>' +
    pallina(70, 280, "#c62f3b") + pallina(122, 268, "#e8b64c") + pallina(170, 276, "#5bc4d6") +
    pallina(88, 202, "#e8b64c") + pallina(150, 200, "#c62f3b") + pallina(110, 132, "#5bc4d6") +
    '<circle class="nt-alone" cx="120" cy="38" r="34" fill="url(#alone)"/>' +
    '<g class="nt-stella"><path d="M120,16 l6.5,13.5 15,2 -11,10.3 2.7,14.7 -13.2,-7.1 -13.2,7.1 2.7,-14.7 -11,-10.3 15,-2 Z" fill="#f3c95a" stroke="#fff3c7" stroke-width="1.2"/></g>' +
    '<g transform="translate(30,318)"><rect width="44" height="32" rx="3" fill="#164a37"/><rect x="19" width="6" height="32" fill="#e8b64c"/>' +
      '<path d="M22,0 q-12,-12 -16,-2 q4,6 16,2 q12,4 16,-2 q-4,-10 -16,2" fill="none" stroke="#e8b64c" stroke-width="2.4"/></g>' +
    '<g transform="translate(166,326)"><rect width="38" height="24" rx="3" fill="#c62f3b"/><rect x="16" width="6" height="24" fill="#f6ecd8"/><rect y="9" width="38" height="5" fill="#f6ecd8"/></g>' +
    "</svg>";

  // il Dott. Neve: pupazzo di neve con occhialini da laboratorio
  function pupazzo(soloTesta) {
    var corpo = soloTesta ? "" :
      '<ellipse cx="110" cy="318" rx="80" ry="10" fill="#06140f" opacity=".3"/>' +
      '<circle cx="110" cy="252" r="66" fill="url(#nevePup)"/>' +
      '<g fill="#1c2633"><circle cx="110" cy="236" r="4.5"/></g>';
    return '<svg viewBox="' + (soloTesta ? "40 20 150 160" : "0 0 220 330") + '">' +
      '<defs><radialGradient id="nevePup" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/>' +
      '<stop offset=".75" stop-color="#e6eff8"/><stop offset="1" stop-color="#bcd0e4"/></radialGradient></defs>' + corpo +
      '<circle cx="110" cy="162" r="48" fill="url(#nevePup)"/>' +
      '<g class="nt-braccio-sx"><path d="M64,160 L22,128 M36,138 l-10,-2 M30,132 l-2,-10" stroke="#6b4a2e" stroke-width="3.5" stroke-linecap="round" fill="none"/></g>' +
      '<g class="nt-braccio-dx"><path d="M156,160 L190,184" stroke="#6b4a2e" stroke-width="3.5" stroke-linecap="round"/>' +
      '<g transform="translate(184,150)"><path d="M8,10 h10 v10 l12,24 q2,6 -4,6 h-26 q-6,0 -4,-6 l12,-24 Z" fill="rgba(214,240,248,.35)" stroke="#dff4fa" stroke-width="2"/>' +
      '<path d="M0,40 l26,0 l3,6 q1,4 -3,4 h-26 q-4,0 -3,-4 Z" fill="#e0598b"/>' +
      '<path class="nt-fumo" d="M13,6 q-6,-8 0,-14 q6,-6 0,-14" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/></g></g>' +
      '<g class="nt-testa"><circle cx="110" cy="92" r="36" fill="url(#nevePup)"/>' +
      '<path d="M76,78 q6,-44 46,-40 q22,4 24,40 Z" fill="#c62f3b"/><rect x="72" y="72" width="78" height="12" rx="6" fill="#f6ecd8"/>' +
      '<circle cx="124" cy="38" r="9" fill="#f6ecd8"/>' +
      '<rect x="80" y="84" width="60" height="5" rx="2" fill="#2d4f73"/>' +
      '<circle cx="98" cy="92" r="10" fill="rgba(191,230,240,.55)" stroke="#2d4f73" stroke-width="3"/>' +
      '<circle cx="122" cy="92" r="10" fill="rgba(191,230,240,.55)" stroke="#2d4f73" stroke-width="3"/>' +
      '<g class="nt-occhi"><circle cx="99" cy="93" r="3" fill="#1c2633"/><circle cx="123" cy="93" r="3" fill="#1c2633"/></g>' +
      '<path d="M94,88 l4,-2" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M110,100 l26,6 l-26,4 Z" fill="#ef8a2b"/>' +
      '<g fill="#1c2633"><circle cx="96" cy="114" r="2"/><circle cx="103" cy="118" r="2"/><circle cx="111" cy="119" r="2"/><circle cx="119" cy="117" r="2"/></g></g>' +
      '<path d="M76,124 q34,14 68,0 l2,12 q-36,14 -72,0 Z" fill="#164a37"/>' +
      '<path d="M84,128 l0,10 M96,131 l0,11 M108,132 l0,11 M120,131 l0,11 M132,128 l0,10" stroke="#f6ecd8" stroke-width="3" opacity=".9"/>' +
      '<path d="M126,134 l10,40 l-14,2 l-6,-38 Z" fill="#164a37"/>' +
      '<g fill="#1c2633"><circle cx="110" cy="160" r="4"/><circle cx="110" cy="180" r="4"/></g></svg>';
  }

  var SLITTA = '<svg viewBox="0 0 300 90"><g fill="#f6dc9a">' +
    '<path d="M222,40 q10,-14 30,-8 l10,-10 4,3 -8,10 q6,4 4,12 l-10,2 q-2,10 -12,12 l4,18 -5,1 -6,-16 q-8,2 -16,0 l-6,16 -5,-1 4,-18 q-8,-6 -6,-16 Z"/>' +
    '<path d="M258,22 l-4,-12 m4,12 l6,-10 m-6,4 l-8,-4" stroke="#f6dc9a" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="266" cy="34" r="3" fill="#ff5a5a"/><path d="M150,52 q36,-18 76,-10" stroke="#f6dc9a" stroke-width="1.6" fill="none"/>' +
    '<path d="M40,60 h112 q14,0 18,-14 l4,2 q-6,18 -22,18 h-110 q-8,0 -8,-6 Z"/><path d="M56,58 v-24 h86 l8,24 Z" opacity=".95"/>' +
    '<path d="M66,34 v-10 h6 v10 l8,0 v-4 Z" opacity=".9"/><path d="M84,34 l6,-14 v-8 h6 v8 l6,14 Z"/>' +
    '<rect x="106" y="16" width="26" height="18" rx="2"/><path d="M119,16 v18" stroke="#c62f3b" stroke-width="3"/>' +
    '<circle cx="146" cy="22" r="7"/><path d="M139,20 l9,-12 6,10 Z"/><circle cx="148" cy="8" r="2.5"/><path d="M136,34 q10,-10 20,0 Z"/>' +
    "</g></svg>";

  var DERIVA = '<svg viewBox="0 0 1440 120" preserveAspectRatio="none">' +
    '<path d="M0,64 C160,30 300,58 460,48 C640,36 760,86 940,70 C1110,56 1270,22 1440,50 V120 H0 Z" fill="#d9e9f2" opacity=".85"/>' +
    '<path d="M0,92 C220,64 380,96 620,84 C860,72 1040,104 1240,90 C1340,84 1400,80 1440,82 V120 H0 Z" fill="#f4f9fc"/></svg>';

  // ════════════════════════════════════════════════════════════════════════
  // COSA DICE IL DOTT. NEVE (tocca il pupazzo)
  // ════════════════════════════════════════════════════════════════════════
  var FRASI = [
    "Buone feste dal magazzino!",
    "Brrr… qui siamo a 4 °C, come i reagenti.",
    "Hai già dato un'occhiata ai sottoscorta?",
    "Occhialini sempre. Anche a Natale.",
    "Non toccarmi la carota: è un campione!",
    "Mi sto sciogliendo… di gioia.",
    "Prima delle ferie: ordina quello che serve a gennaio.",
    "La neve è solo acqua che ha studiato cristallografia.",
    "Quante bottiglie di spumante abbiamo in giacenza?",
    "Chi ha finito i puntali da 200? Babbo Natale lo sa.",
  ];

  // ════════════════════════════════════════════════════════════════════════
  // CALENDARIO DELL'AVVENTO: una casella al giorno, dall'1 al 24 dicembre
  // ════════════════════════════════════════════════════════════════════════
  var AVVENTO = [
    ["fiocco", "Ogni fiocco di neve ha sei punte perché, gelando, le molecole d'acqua si legano a esagono. Cristallografia che cade dal cielo."],
    ["beuta", "Il profumo dell'abete è soprattutto α-pinene: lo stesso terpene che dà l'odore all'acqua ragia."],
    ["regalo", "Consiglio del magazzino: tra Natale e l'Epifania molti fornitori chiudono. Ordina oggi quello che servirà a gennaio."],
    ["albero", "Le prime palline di vetro rosse venivano colorate con oro colloidale: nanoparticelle, secoli prima che fossero di moda."],
    ["renna", "Le renne vedono la luce ultravioletta: nella neve riconoscono licheni e predatori che noi non vedremmo mai."],
    ["fiocco", "Il sale sulle strade abbassa il punto di congelamento dell'acqua: proprietà colligative, sotto le tue ruote."],
    ["beuta", "La cannella deve il suo profumo alla cinnamaldeide. Il biscotto natalizio è chimica organica con lo zucchero sopra."],
    ["regalo", "Giro veloce prima delle ferie: tocca «Prodotti Sottoscorta» e guarda cosa manca. A gennaio ti ringrazierai."],
    ["albero", "Il ghiaccio galleggia perché è meno denso dell'acqua. Se non fosse così, i laghi gelerebbero dal fondo."],
    ["renna", "Babbo Natale ha un solo difetto: non segna mai i prelievi. Tu invece sì, vero?"],
    ["fiocco", "La neve sembra bianca, ma il ghiaccio è trasparente: è la luce diffusa da milioni di cristalli."],
    ["beuta", "Il torrone è un'emulsione di miele, albume e zucchero montati: chimica dei colloidi, da mangiare."],
    ["regalo", "Le bombole vuote si restituiscono anche a Natale: controlla che siano pronte per il ritiro."],
    ["albero", "Le lucine a LED consumano circa il 90% in meno di quelle a incandescenza. E scaldano molto meno l'abete."],
    ["renna", "Che cosa fa un elfo in laboratorio? Il piccolo chimico."],
    ["fiocco", "Le stelline scintillanti bruciano polvere di ferro: ogni scintilla è una gocciolina di metallo incandescente."],
    ["beuta", "Il panettone lievita col lievito madre: una coltura di lieviti e batteri che certe pasticcerie portano avanti da decenni."],
    ["regalo", "Etichetta le confezioni aperte prima di partire: dopo due settimane nessuno ricorda quando è stata aperta quella bottiglia."],
    ["albero", "Il vischio contiene viscotossine: baciatevi pure sotto, ma non mangiatelo."],
    ["renna", "Perché Rudolph ha il naso rosso? Ipotesi del laboratorio: tanta vascolarizzazione, per scaldarsi a −30 °C."],
    ["fiocco", "Lo zucchero filato è saccarosio fuso che solidifica così in fretta da restare amorfo, come un vetro."],
    ["beuta", "Lo spumante: CO₂ disciolta sotto pressione. Stappa con l'occhialino, il tappo può superare i 40 km/h."],
    ["regalo", "Ultimo giro: frigoriferi chiusi, cappe spente, scorte controllate. Il magazzino può andare in vacanza."],
    ["albero", "Domani è Natale. Grazie per tutto il lavoro di quest'anno, e buone feste da tutto il magazzino!"],
  ];

  function oggiDic() {
    var d = new Date(), m = d.getMonth() + 1, g = d.getDate();
    if (m === 12) return Math.min(g, 25);
    if (m === 1) return 25;                  // dopo Natale: tutto aperto
    return 0;
  }
  function apertiSalvati() {
    var a = (memLeggi("natale-avvento") || "").split(",").filter(Boolean).map(Number);
    var o = {}; a.forEach(function (n) { o[n] = 1; }); return o;
  }
  function segnaAperto(n) {
    var o = apertiSalvati(); o[n] = 1;
    memScrivi("natale-avvento", Object.keys(o).join(","));
  }
  function miniMotivo(nome, c, colore) {
    var m = MOTIVI[nome], s = '<svg viewBox="0 0 ' + 9 * c + " " + 9 * c + '" width="' + 9 * c + '" height="' + 9 * c + '">';
    for (var r = 0; r < 9; r++) for (var k = 0; k < 9; k++) if (m[r][k] !== ".")
      s += '<rect x="' + k * c + '" y="' + r * c + '" width="' + (c - .3) + '" height="' + (c - .3) + '" rx=".5" fill="' + (m[r][k] === "#" ? colore : COL[m[r][k]]) + '"/>';
    return s + "</svg>";
  }

  var ultimoFuoco = null;
  function apriCalendario() {
    if (document.getElementById("natale-avvento")) return;
    ultimoFuoco = document.activeElement;
    var oggi = oggiDic(), aperti = apertiSalvati();
    var sfondo = el("div", "natale-avvento-sfondo", null, false);
    sfondo.id = "natale-avvento";
    var mancano = oggi && oggi < 25 ? 25 - oggi : 0;
    var testata = mancano ? (mancano === 1 ? "Domani è Natale!" : "Mancano " + mancano + " giorni a Natale") : "Buone feste!";
    var caselle = "";
    for (var n = 1; n <= 24; n++) {
      var stato = n > oggi ? "chiusa" : (aperti[n] ? "aperta" : (n === oggi ? "oggi" : "da-aprire"));
      caselle += '<button type="button" class="natale-casella ' + stato + '" data-n="' + n + '" style="--k:' + (n % 4) + '" aria-label="Casella ' + n +
        (stato === "chiusa" ? ", si apre il " + n + " dicembre" : "") + '">' +
        '<span class="nt-sportello"><span class="nt-numero">' + n + "</span></span>" +
        '<span class="nt-dentro">' + miniMotivo(AVVENTO[n - 1][0], 3, "#b4232f") + "</span></button>";
    }
    sfondo.innerHTML =
      '<div class="natale-avvento" role="dialog" aria-modal="true" aria-labelledby="natale-avvento-titolo">' +
        '<button type="button" class="natale-avvento-chiudi" aria-label="Chiudi il calendario">×</button>' +
        '<h2 id="natale-avvento-titolo">Calendario dell\'Avvento</h2>' +
        '<p class="natale-avvento-conto">' + testata + "</p>" +
        '<div class="natale-griglia">' + caselle + "</div>" +
        '<div class="natale-biglietto" aria-live="polite"><p>Tocca la casella di oggi.</p></div>' +
      "</div>";
    document.body.appendChild(sfondo);
    var dialogo = sfondo.querySelector(".natale-avvento"), biglietto = sfondo.querySelector(".natale-biglietto");
    requestAnimationFrame(function () { sfondo.classList.add("visibile"); });

    function mostra(n) {
      var v = AVVENTO[n - 1];
      biglietto.innerHTML = '<div class="nt-biglietto-testa">' + miniMotivo(v[0], 3, "#b4232f") + "<strong>" + n + " dicembre</strong></div><p>" + v[1] + "</p>";
      biglietto.classList.remove("nuovo"); void biglietto.offsetWidth; biglietto.classList.add("nuovo");
    }
    sfondo.querySelector(".natale-griglia").addEventListener("click", function (e) {
      var b = e.target.closest(".natale-casella"); if (!b) return;
      var n = +b.getAttribute("data-n");
      if (b.classList.contains("chiusa")) {
        b.classList.remove("no"); void b.offsetWidth; b.classList.add("no");
        biglietto.innerHTML = "<p>Ancora chiusa: si apre il " + n + " dicembre. Niente sbirciatine!</p>";
        return;
      }
      if (!b.classList.contains("aperta")) {
        b.classList.remove("oggi", "da-aprire"); b.classList.add("aperta", "si-apre");
        segnaAperto(n); aggiornaPallino();
        var r = b.getBoundingClientRect(); scintille(r.left + r.width / 2, r.top + r.height / 2, 14);
      }
      mostra(n);
    });
    function chiudi() {
      sfondo.classList.remove("visibile");
      document.removeEventListener("keydown", tasti, true);
      setTimeout(function () { sfondo.remove(); }, 250);
      if (ultimoFuoco && ultimoFuoco.focus) try { ultimoFuoco.focus(); } catch (e) {}
    }
    function tasti(e) {
      if (e.key === "Escape") { e.stopPropagation(); chiudi(); }
      if (e.key === "Tab") {                       // il fuoco resta nel calendario
        var f = dialogo.querySelectorAll("button"), p = f[0], u = f[f.length - 1];
        if (e.shiftKey && document.activeElement === p) { e.preventDefault(); u.focus(); }
        else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus(); }
      }
    }
    document.addEventListener("keydown", tasti, true);
    sfondo.addEventListener("click", function (e) { if (e.target === sfondo) chiudi(); });
    sfondo.querySelector(".natale-avvento-chiudi").addEventListener("click", chiudi);
    var daMettere = sfondo.querySelector(".natale-casella.oggi") || sfondo.querySelector(".natale-avvento-chiudi");
    daMettere.focus();
  }
  var pacco = null;
  function aggiornaPallino() {
    if (!pacco) return;
    var o = oggiDic();
    pacco.classList.toggle("da-aprire", o > 0 && o <= 24 && !apertiSalvati()[o]);
  }

  // ════════════════════════════════════════════════════════════════════════
  // SCINTILLE: un piccolo sbuffo di neve dove tocchi (solo decorazione)
  // ════════════════════════════════════════════════════════════════════════
  var strato = null, ultimoSbuffo = 0;
  function scintille(x, y, quante) {
    if (!muoversi) return;
    if (!strato) { strato = el("div", "natale-scintille"); document.body.appendChild(strato); }
    var segni = ["❄", "✦", "•", "❅", "✧"], colori = ["#ffffff", "#ffe9a8", "#bfe9f5", "#ffd1d6"];
    for (var i = 0; i < quante; i++) {
      var s = document.createElement("span");
      var ang = Math.random() * Math.PI * 2, dist = 22 + Math.random() * 38;
      s.textContent = segni[i % segni.length];
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.color = colori[i % colori.length];
      s.style.fontSize = (9 + Math.random() * 9) + "px";
      s.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      s.style.setProperty("--dy", Math.sin(ang) * dist - 10 + "px");
      s.style.setProperty("--r", (Math.random() * 240 - 120) + "deg");
      strato.appendChild(s);
      setTimeout(function (n) { n.remove(); }, 820, s);
    }
  }

  // ════════════════════════════════════════════════════════════════════════
  // COSTRUZIONE
  // ════════════════════════════════════════════════════════════════════════
  function costruisci() {
    var body = document.body;
    if (!body || document.querySelector(".natale-maglione, .natale-festone")) return;

    if (modo === "leggera") {                      // solo lucine sotto l'intestazione
      var fest = el("div", "natale-festone");
      body.appendChild(fest);
      var ultimaL = 0;
      var disponi = function () {
        var w = document.documentElement.clientWidth;
        if (w !== ultimaL) { fest.innerHTML = lucine(w); ultimaL = w; }
        var h = document.querySelector("header, .header"), r = h ? h.getBoundingClientRect() : null;
        fest.style.top = r ? (r.bottom + window.scrollY - 2) + "px" : "0px";
      };
      disponi();
      var tl; window.addEventListener("resize", function () { clearTimeout(tl); tl = setTimeout(disponi, 150); }, { passive: true });
      return;
    }

    // ── il maglione in alto, con le lucine e il pacchetto del calendario ──
    var magl = el("div", "natale-maglione");
    var luci = el("div", "natale-lucine");
    magl.appendChild(el("div", "natale-maglia-fascia"));
    magl.appendChild(luci);
    if (cfg.calendario !== false && oggiDic() > 0) {
      pacco = el("button", "natale-pacco", '<svg viewBox="0 0 40 40"><rect x="5" y="15" width="30" height="21" rx="3" fill="#164a37"/>' +
        '<rect x="3" y="10" width="34" height="8" rx="2" fill="#1f6b4f"/><rect x="17" y="10" width="6" height="26" fill="#e8b64c"/>' +
        '<path d="M20,10 q-10,-11 -14,-3 q3,5 14,3 q11,2 14,-3 q-4,-8 -14,3" fill="none" stroke="#e8b64c" stroke-width="2.6"/></svg>' +
        '<span class="nt-pacco-testo">Avvento</span>', false);
      pacco.type = "button";
      pacco.setAttribute("aria-label", "Apri il calendario dell'Avvento");
      pacco.addEventListener("click", function (e) { apriCalendario(); });
      magl.appendChild(pacco);
      aggiornaPallino();
    }
    body.appendChild(magl);
    var ultimaW = 0;
    function disponiMaglia() {
      var w = document.documentElement.clientWidth;
      if (w === ultimaW) return;
      ultimaW = w;
      var c = w < 600 ? 3 : 4, m = maglione(w, c);
      magl.firstChild.innerHTML = m.svg;
      html.style.setProperty("--n-maglia", m.h + "px");
      luci.innerHTML = lucine(w);
    }
    disponiMaglia();
    var tm; window.addEventListener("resize", function () { clearTimeout(tm); tm = setTimeout(disponiMaglia, 150); }, { passive: true });

    // lucine: toccane una e si accende; dieci tocchi = festa
    var tocchi = 0;
    luci.addEventListener("click", function (e) {
      var b = e.target.closest(".nt-lampadina"); if (!b) return;
      b.classList.remove("accesa"); void b.getBoundingClientRect(); b.classList.add("accesa");
      luci.classList.remove("onda"); void luci.offsetWidth; luci.classList.add("onda");
      var r = b.getBoundingClientRect(); scintille(r.left + r.width / 2, r.top + r.height / 2, 6);
      if (++tocchi % 10 === 0) festa();
    });

    // ── la scena dietro ai contenuti ──────────────────────────────────────
    var scena = el("div", "natale-scena");
    scena.appendChild(el("div", "natale-luci-sfocate"));
    scena.appendChild(el("div", "natale-deriva", DERIVA));
    var albero = el("div", "natale-albero natale-tocca", ALBERO + '<div class="natale-cartellino">Buone feste<br>dal magazzino!</div>');
    var grande = el("div", "natale-pupazzo natale-tocca", pupazzo(false) + '<div class="natale-cartellino natale-cartellino--nome">Dott. Neve</div>');
    var mini = el("div", "natale-pupazzo-mini natale-tocca", pupazzo(true));
    var fumetto = el("div", "natale-fumetto");
    scena.appendChild(albero); scena.appendChild(grande); scena.appendChild(mini); scena.appendChild(fumetto);
    body.insertBefore(scena, body.firstChild);

    var frase = Math.floor(Math.random() * FRASI.length), tf;
    function parla(chi) {
      chi.classList.remove("saluta"); void chi.offsetWidth; chi.classList.add("saluta");
      frase = (frase + 1) % FRASI.length;
      fumetto.textContent = FRASI[frase];
      var r = chi.getBoundingClientRect();
      fumetto.style.left = Math.min(Math.max(r.left + r.width / 2, 110), window.innerWidth - 110) + "px";
      fumetto.style.top = Math.max(r.top - 10, 70) + "px";
      fumetto.classList.remove("visibile"); void fumetto.offsetWidth; fumetto.classList.add("visibile");
      clearTimeout(tf); tf = setTimeout(function () { fumetto.classList.remove("visibile"); }, 3600);
      scintille(r.left + r.width / 2, r.top + r.height * .3, 8);
    }
    mini.addEventListener("click", function () { parla(mini); });
    grande.addEventListener("click", function () { parla(grande); });
    albero.addEventListener("click", function (e) {
      albero.classList.remove("scuoti"); void albero.offsetWidth; albero.classList.add("scuoti");
      var s = albero.querySelector(".nt-stella").getBoundingClientRect();
      scintille(s.left + s.width / 2, s.top + s.height / 2, 16);
    });

    if (cfg.neve !== false && muoversi) nevica(scena);
    if (cfg.slitta !== false && muoversi) slitta();

    // sbuffo di neve dove si tocca il cielo (non sui pulsanti: lì non si disturba)
    document.addEventListener("pointerdown", function (e) {
      if (!muoversi || e.button > 0) return;
      var t = e.target;
      if (t.closest && t.closest("button, a, input, select, textarea, label, li, .modal, .natale-avvento-sfondo")) return;
      var ora = Date.now(); if (ora - ultimoSbuffo < 120) return; ultimoSbuffo = ora;
      scintille(e.clientX, e.clientY, 7);
    }, { passive: true });
  }

  function festa() {
    html.classList.add("natale-festa");
    var w = window.innerWidth;
    for (var i = 0; i < 6; i++) setTimeout(function () { scintille(Math.random() * w, 40 + Math.random() * 160, 10); }, i * 180);
    setTimeout(function () { html.classList.remove("natale-festa"); }, 4200);
  }

  // ── neve ───────────────────────────────────────────────────────────────
  function nevica(scena) {
    var c = document.createElement("canvas");
    c.className = "natale-neve"; c.setAttribute("aria-hidden", "true");
    scena.insertBefore(c, scena.querySelector(".natale-deriva"));
    var ctx = c.getContext("2d"); if (!ctx) return;
    var fiocchi = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function nuovo(ovunque) {
      var r = Math.random() * 2.3 + 0.8;
      return { x: Math.random() * W, y: ovunque ? Math.random() * H : -6, r: r, v: 0.3 + r * 0.24,
               f: Math.random() * 6.28, a: 0.5 + Math.random() * 0.45 };
    }
    function misura() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr; c.style.width = W + "px"; c.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(30, Math.min(110, Math.round(W * H / 13000)));
      while (fiocchi.length < n) fiocchi.push(nuovo(true));
      fiocchi.length = n;
    }
    misura();
    var tm; window.addEventListener("resize", function () { clearTimeout(tm); tm = setTimeout(misura, 150); }, { passive: true });
    var prima = 0, va = true, vento = 0;
    function passo(ora) {
      if (!va) return;
      var dt = Math.min(48, ora - (prima || ora)) / 16.7; prima = ora;
      vento *= 0.97;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#ffffff";
      for (var i = 0; i < fiocchi.length; i++) {
        var p = fiocchi[i];
        p.f += 0.013 * dt; p.y += p.v * dt; p.x += (Math.sin(p.f) * 0.4 + vento * p.r * .5) * dt;
        if (p.y > H + 6) { fiocchi[i] = nuovo(false); continue; }
        if (p.x < -10) p.x = W + 8; else if (p.x > W + 10) p.x = -8;
        ctx.globalAlpha = p.a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
    document.addEventListener("visibilitychange", function () { va = !document.hidden; if (va) { prima = 0; requestAnimationFrame(passo); } });
    // la neve segue un po' il dito / il mouse
    var ux = null;
    window.addEventListener("pointermove", function (e) {
      if (ux !== null) vento = Math.max(-2.5, Math.min(2.5, vento + (e.clientX - ux) * 0.02));
      ux = e.clientX;
    }, { passive: true });
  }

  function slitta() {
    try { if (sessionStorage.getItem("natale-slitta")) return; sessionStorage.setItem("natale-slitta", "1"); } catch (e) {}
    var s = el("div", "natale-slitta", SLITTA);
    document.body.appendChild(s);
    setTimeout(function () { s.classList.add("in-volo"); }, 1400);
    s.addEventListener("animationend", function () { s.remove(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", costruisci);
  else costruisci();
})();
