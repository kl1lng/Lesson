/* PhysLab, урок 2 «Закон сохранения заряда»: лаборатории «Трение», «Два электрометра», «Слияние капель». */
(function () {
  "use strict";
  var PL = window.PL, mk = PL.mk, clamp = PL.clamp;
  function fmt(n, unit) { var r = Math.round(n * 100) / 100; return (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r) + (unit ? " " + unit : ""); }
  function signs(g, n, x0, y0, w, h, cols) {        // n знаков «+» или «−» сеткой
    g.innerHTML = ""; var k = Math.min(Math.abs(Math.round(n)), cols * 3), s = n > 0 ? "+" : "−";
    for (var i = 0; i < k; i++) { var t = mk("text", { x: x0 + (i % cols + .5) * w / cols, y: y0 + (Math.floor(i / cols) + .6) * h / 3, class: "sign", "font-size": 20, fill: n > 0 ? "var(--pos)" : "var(--neg)" }, g); t.textContent = s; }
  }
  function dot(svg, from, to, dur, done) {           // электрон летит из точки в точку
    var c = mk("circle", { r: 7, fill: "var(--neg)", cx: from[0], cy: from[1] }, svg), t0 = performance.now(); dur = PL.rm ? 1 : dur;
    (function f(t) { var k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
      c.setAttribute("cx", from[0] + (to[0] - from[0]) * e); c.setAttribute("cy", from[1] + (to[1] - from[1]) * e - Math.sin(k * Math.PI) * 30);
      if (k < 1) requestAnimationFrame(f); else { c.parentNode && c.parentNode.removeChild(c); done && done(); } })(t0);
  }

  /* ================= Трение: считаем заряды ================= */
  /* Палочки нарисованы объёмными (стекло прозрачное, эбонит чёрный блестящий), ткань и мех — фото (Wikimedia Commons, см. credits.html). */
  var PAIRS = {
    glass: { a: "стеклянная палочка", b: "шёлк", from: "a", rod: "gGlass", cloth: "pSilk",
      photos: [["img/materials/glassrod.jpg", "стеклянные палочки"], ["img/materials/silk.jpg", "шёлк"]] },     // электроны уходят со стекла на шёлк
    ebonite: { a: "эбонитовая палочка", b: "мех", from: "b", rod: "gEbon", cloth: "pFur",
      photos: [["img/materials/fur.jpg", "мех (кролик)"]], note: "Эбонит — твёрдая чёрная резина; из него делают палочки для опытов и корпуса ручек." }  // электроны уходят с меха на эбонит
  };
  var uidN = 0;
  function badges(g, n, x0, x1, ys) {                // кружки со знаками «+»/«−», хорошо видны и на фото
    g.innerHTML = ""; var k = Math.min(Math.abs(Math.round(n)), 12), s = n > 0 ? "+" : "−", col = n > 0 ? "var(--pos)" : "var(--neg)";
    var rows = ys.length, per = Math.ceil(k / rows) || 1;
    for (var i = 0; i < k; i++) {
      var r = Math.floor(i / per), c = i % per, cnt = Math.min(per, k - r * per), x = x0 + (c + .5) * (x1 - x0) / Math.max(cnt, 1), y = ys[r];
      var b = mk("g", { class: "badge" }, g);
      mk("circle", { cx: x, cy: y, r: 13, fill: "#fff", stroke: col, "stroke-width": 2.5 }, b);
      var t = mk("text", { x: x, y: y + 1, "text-anchor": "middle", "dominant-baseline": "central", "font-size": 22, "font-weight": 800, fill: col }, b); t.textContent = s;
    }
  }
  function RubLab(host, o) {
    o = o || {}; host.innerHTML = "";
    this.pair = "glass"; this.n = 0; var u = "rl" + (++uidN) + "-";
    var st = PL.el("div", { class: "stage" }, host);
    var s = this.svg = mk("svg", { viewBox: "0 0 640 340", role: "img", "aria-label": "Электризация трением: подсчёт зарядов" }, st);
    s.innerHTML = '<defs>' +
      '<linearGradient id="' + u + 'gGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fbff"/><stop offset=".22" stop-color="#ffffff"/><stop offset=".45" stop-color="#cfe7f7"/><stop offset=".8" stop-color="#a9cfe9"/><stop offset="1" stop-color="#e6f4fd"/></linearGradient>' +
      '<linearGradient id="' + u + 'gEbon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5662"/><stop offset=".22" stop-color="#8d8996"/><stop offset=".4" stop-color="#26232b"/><stop offset=".85" stop-color="#0d0c10"/><stop offset="1" stop-color="#3a3740"/></linearGradient>' +
      '<pattern id="' + u + 'pSilk" width="1" height="1" patternContentUnits="objectBoundingBox"><image href="img/materials/silk_tex.jpg" width="1" height="1" preserveAspectRatio="xMidYMid slice"/></pattern>' +
      '<pattern id="' + u + 'pFur" width="1" height="1" patternContentUnits="objectBoundingBox"><image href="img/materials/fur.jpg" width="1" height="1" preserveAspectRatio="xMidYMid slice"/></pattern>' +
      '<filter id="' + u + 'sh" x="-10%" y="-30%" width="120%" height="180%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-opacity=".25"/></filter></defs>';
    this.u = u;
    this.cloth = mk("path", { d: "M50,178 q90,-26 180,0 t180,0 l6,118 q-96,20 -186,4 t-180,-4 Z", stroke: "rgba(0,0,0,.25)", "stroke-width": 2, filter: "url(#" + u + "sh)" }, s);
    this.clothSg = mk("g", {}, s);
    this.clothTxt = mk("text", { x: 230, y: 334, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "var(--ink)" }, s);
    this.rodG = mk("g", {}, s);
    this.rodBody = mk("rect", { x: 55, y: 42, width: 350, height: 44, rx: 22, stroke: "rgba(40,70,100,.55)", "stroke-width": 2, filter: "url(#" + u + "sh)" }, this.rodG);
    this.rodShine = mk("rect", { x: 75, y: 50, width: 310, height: 7, rx: 3.5, fill: "#fff", opacity: .75 }, this.rodG);
    this.rodSg = mk("g", {}, this.rodG);
    this.rodTxt = mk("text", { x: 230, y: 116, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "var(--ink)" }, s);
    /* табло */
    var bx = mk("g", { transform: "translate(440 40)" }, s);
    mk("rect", { width: 185, height: 250, rx: 16, fill: "var(--surface-2)", stroke: "var(--line)", "stroke-width": 2 }, bx);
    var lbl = function (y, t, big) { var e = mk("text", { x: 92, y: y, "text-anchor": "middle", "font-size": big ? 30 : 15, "font-weight": big ? 800 : 650, fill: "var(--ink-2)" }, bx); e.textContent = t; return e; };
    lbl(30, "заряд палочки"); this.qa = lbl(68, "0", true);
    lbl(108, "заряд ткани или меха"); this.qb = lbl(146, "0", true);
    lbl(188, "сумма зарядов"); this.qs = lbl(226, "0", true); this.qs.setAttribute("fill", "var(--ok)");
    this.msg = o.msg; this.photos = o.photos;
    this.setPair("glass");
  }
  RubLab.prototype.setPair = function (k) {
    var P = PAIRS[k]; this.pair = k; this.n = 0;
    this.rodBody.setAttribute("fill", "url(#" + this.u + P.rod + ")"); this.cloth.setAttribute("fill", "url(#" + this.u + P.cloth + ")");
    this.rodShine.setAttribute("opacity", k === "glass" ? .75 : .35);
    this.rodTxt.textContent = P.a; this.clothTxt.textContent = P.b; this.paint();
    if (this.msg) this.msg.textContent = "Тела нейтральны: в каждом поровну протонов и электронов. Сумма зарядов 0.";
    if (this.photos) {
      var h = '<p class="ph-cap">Так выглядит в жизни</p><div class="ph-row">';
      P.photos.forEach(function (x) { h += '<figure' + (/glassrod/.test(x[0]) ? ' class="wide"' : '') + '><img src="' + x[0] + '" alt="' + x[1] + '" width="400" height="300"><figcaption>' + x[1] + '</figcaption></figure>'; });
      h += '</div>' + (P.note ? '<p class="ph-note">' + P.note + '</p>' : '') + '<a class="ph-credit" href="credits.html" target="_blank" rel="noopener">фото: Wikimedia Commons</a>';
      this.photos.innerHTML = h;
    }
  };
  RubLab.prototype.paint = function () {
    var P = PAIRS[this.pair], qa = P.from === "a" ? this.n : -this.n, qb = -qa;
    badges(this.rodSg, qa, 75, 385, [64]); badges(this.clothSg, qb, 80, 390, [222, 262]);
    this.qa.textContent = fmt(qa) + (qa ? "e" : ""); this.qb.textContent = fmt(qb) + (qb ? "e" : ""); this.qs.textContent = "0";
  };
  RubLab.prototype.rub = function () {
    if (this.busy || this.n >= 12) return; var self = this, P = PAIRS[this.pair]; this.busy = true;
    var rodG = this.rodG, txt = this.rodTxt, t0 = performance.now(), dur = PL.rm ? 1 : 1300;
    (function f(t) {                                   // палочка опускается на ткань, трётся и поднимается
      var k = clamp((t - t0) / dur, 0, 1), down = Math.sin(Math.min(k / .18, 1) * Math.PI / 2) * (k < .82 ? 1 : Math.cos((k - .82) / .18 * Math.PI / 2));
      var sw = k > .15 && k < .85 ? Math.sin((k - .15) / .7 * Math.PI * 6) * 45 : 0;
      rodG.setAttribute("transform", "translate(" + sw.toFixed(1) + "," + (down * 150).toFixed(1) + ")"); txt.setAttribute("opacity", (1 - down).toFixed(2));
      if (k < 1) requestAnimationFrame(f); else { rodG.removeAttribute("transform"); txt.setAttribute("opacity", 1); fly(); }
    })(t0);
    function fly() {
      var fromRod = P.from === "a", a = fromRod ? [230, 64] : [230, 240], b = fromRod ? [230, 240] : [230, 64], left = 2;
      for (var i = 0; i < 2; i++) (function (i) { setTimeout(function () { PL.pop(i + self.n); dot(self.svg, [a[0] - 50 + i * 100, a[1]], [b[0] - 50 + i * 100, b[1]], 650, function () { if (--left === 0) { self.n += 2; self.paint(); self.busy = false;
        if (self.msg) { var qa = fromRod ? self.n : -self.n; self.msg.textContent = "Перешло электронов: " + self.n + ". " + P.a + ": " + fmt(qa) + "e, " + P.b + ": " + fmt(-qa) + "e. Сумма: " + fmt(qa) + "e + (" + fmt(-qa) + "e) = 0. Заряд не создаётся, а перераспределяется."; } } }); }, i * 120); })(i);
    }
  };

  /* ================= Два электрометра ================= */
  function TwoMeters(host, o) {
    o = o || {}; var self = this; host.innerHTML = "";
    this.q = [6, 0]; this.msg = o.msg; this.sumEl = o.sum;
    var st = PL.el("div", { class: "stage" }, host);
    var s = this.svg = mk("svg", { viewBox: "0 0 640 330", role: "img", "aria-label": "Два электрометра" }, st);
    this.meter = [0, 1].map(function (i) {
      var cx = i ? 480 : 160, g = mk("g", {}, s);
      mk("rect", { x: cx - 8, y: 34, width: 16, height: 80, rx: 4, fill: "url(#tmBrass)" }, g);
      mk("circle", { cx: cx, cy: 34, r: 22, fill: "#e0a640", stroke: "#6b4410", "stroke-width": 2 }, g);
      mk("circle", { cx: cx, cy: 200, r: 92, fill: "var(--glass)", stroke: "var(--glass-line)", "stroke-width": 4 }, g);
      for (var a = -60; a <= 60; a += 15) { var r = a * Math.PI / 180; mk("line", { x1: cx + Math.sin(r) * 70, y1: 200 - Math.cos(r) * 70, x2: cx + Math.sin(r) * 80, y2: 200 - Math.cos(r) * 80, stroke: "var(--ink-2)", "stroke-width": 2 }, g); }
      var needle = mk("line", { x1: cx, y1: 200, x2: cx, y2: 132, stroke: "var(--ink)", "stroke-width": 5, "stroke-linecap": "round" }, g);
      mk("circle", { cx: cx, cy: 200, r: 7, fill: "var(--ink)" }, g);
      var sg = mk("g", {}, g);
      var t = mk("text", { x: cx, y: 316, "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: "var(--ink)" }, g);
      return { cx: cx, needle: needle, sg: sg, t: t };
    });
    var d = mk("defs", {}, s), lg = mk("linearGradient", { id: "tmBrass", x1: 0, x2: 1 }, d);
    [[0, "#f6d38b"], [.5, "#c98a2b"], [1, "#7a4a12"]].forEach(function (x) { mk("stop", { offset: x[0], "stop-color": x[1] }, lg); });
    this.bridge = mk("g", { opacity: 0 }, s);
    this.paint();
  }
  TwoMeters.prototype.paint = function () {
    var self = this;
    this.meter.forEach(function (m, i) {
      var q = self.q[i], ang = clamp(Math.abs(q) * 9, 0, 60) * Math.PI / 180;
      m.needle.setAttribute("x2", m.cx + Math.sin(ang) * 68); m.needle.setAttribute("y2", 200 - Math.cos(ang) * 68);
      signs(m.sg, q, m.cx - 50, 225, 100, 50, 6);
      m.t.textContent = "q" + (i + 1) + " = " + fmt(q, "нКл").replace("0 нКл", "0");
    });
    if (this.sumEl) this.sumEl.textContent = fmt(this.q[0] + this.q[1], "нКл");
  };
  TwoMeters.prototype.change = function (i, d) { if (this.busy) return; this.q[i] = clamp(this.q[i] + d, -10, 10); this.paint(); };
  TwoMeters.prototype.connect = function (kind) {
    if (this.busy) return; var self = this, before = this.q[0] + this.q[1];
    this.bridge.innerHTML = "";
    var col = kind === "metal" ? "#9aa5b1" : kind === "glass" ? "#9fc8f0" : "#e8b89a";
    mk("rect", { x: 182, y: 22, width: 276, height: 22, rx: 11, fill: col, stroke: "var(--ink-2)", "stroke-width": 2 }, this.bridge);
    var lab = mk("text", { x: 320, y: 64, "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: "var(--ink)" }, this.bridge);
    lab.textContent = kind === "metal" ? "металлический стержень (ручка — изолятор)" : kind === "glass" ? "стеклянная палочка" : "рука касается правого электрометра";
    if (kind === "hand") { this.bridge.innerHTML = ""; var h = mk("text", { x: 540, y: 40, "font-size": 34 }, this.bridge); h.textContent = "✋"; }
    this.bridge.setAttribute("opacity", 1); this.busy = true;
    var after;
    if (kind === "metal") { var m = (this.q[0] + this.q[1]) / 2; after = [m, m]; }
    else if (kind === "glass") after = this.q.slice();
    else after = [this.q[0], 0];
    var moved = Math.round(Math.abs(after[0] - this.q[0]) || Math.abs(after[1] - this.q[1]));
    var dir = after[0] > this.q[0] ? 1 : -1;                 // электроны идут туда, где заряд станет более отрицательным
    var n = Math.min(4, moved), left = n;
    function finish() {
      self.q = after; self.paint(); self.busy = false;
      var sum = after[0] + after[1], txt;
      if (kind === "metal") txt = "Металл — проводник: заряд разделился поровну, по " + fmt(after[0], "нКл") + ". Сумма до: " + fmt(before, "нКл") + ", после: " + fmt(sum, "нКл") + ". Система замкнута — сумма не изменилась.";
      else if (kind === "glass") txt = "Стекло — диэлектрик: заряд не перешёл. Сумма осталась " + fmt(sum, "нКл") + ".";
      else txt = "Рука соединила электрометр с землёй: система уже не замкнута, заряд ушёл в землю. Сумма электрометров изменилась: было " + fmt(before, "нКл") + ", стало " + fmt(sum, "нКл") + ".";
      if (self.msg) self.msg.textContent = txt;
      setTimeout(function () { self.bridge.setAttribute("opacity", 0); }, 1800);
    }
    if (!n || kind === "glass") { setTimeout(finish, 600); return; }
    for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { PL.pop(i);
      var from = kind === "hand" ? [480, 34] : (dir > 0 ? [182, 33] : [458, 33]), to = kind === "hand" ? [560, 20] : (dir > 0 ? [458, 33] : [182, 33]);
      if (kind === "hand" && self.q[1] < 0 === false) { var tmp = from; from = to; to = tmp; }
      dot(self.svg, from, to, 700, function () { if (--left === 0) finish(); }); }, i * 140); })(i);
  };

  /* ================= Слияние капель ================= */
  function Drops(host, o) {
    o = o || {}; host.innerHTML = ""; this.q = [4, -1]; this.merged = false; this.msg = o.msg;
    var st = PL.el("div", { class: "stage" }, host);
    var s = this.svg = mk("svg", { viewBox: "0 0 640 300", role: "img", "aria-label": "Слияние заряженных капель" }, st);
    this.d = [0, 1].map(function (i) {
      var g = mk("g", { transform: "translate(" + (i ? 470 : 170) + " 150)" }, s);
      mk("path", { d: "M0,-90 C40,-40 70,0 70,30 A70,70 0 0 1 -70,30 C-70,0 -40,-40 0,-90 Z", fill: "#cfe8ff", stroke: "#4b8fd1", "stroke-width": 3 }, g);
      var sg = mk("g", {}, g), t = mk("text", { y: 128, "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: "var(--ink)" }, g);
      return { g: g, sg: sg, t: t, x: i ? 470 : 170 };
    });
    this.paint();
  }
  Drops.prototype.paint = function () {
    var self = this;
    this.d.forEach(function (d, i) { signs(d.sg, self.q[i], -55, -10, 110, 75, 5); d.t.textContent = fmt(self.q[i]) + "e"; });
  };
  Drops.prototype.change = function (i, k) { if (this.merged) this.reset(); this.q[i] = clamp(this.q[i] + k, -9, 9); this.paint(); };
  Drops.prototype.reset = function () { this.merged = false; this.d.forEach(function (d) { d.g.setAttribute("opacity", 1); d.g.setAttribute("transform", "translate(" + d.x + " 150)"); }); this.paint(); };
  Drops.prototype.merge = function () {
    if (this.merged) return; var self = this, a = this.d[0], b = this.d[1], t0 = performance.now(), sum = this.q[0] + this.q[1];
    (function f(t) { var k = PL.rm ? 1 : clamp((t - t0) / 900, 0, 1), e = 1 - Math.pow(1 - k, 3);
      a.g.setAttribute("transform", "translate(" + (170 + 150 * e) + " 150)"); b.g.setAttribute("transform", "translate(" + (470 - 150 * e) + " 150)");
      if (k < 1) requestAnimationFrame(f);
      else { self.merged = true; b.g.setAttribute("opacity", 0); signs(a.sg, sum, -55, -10, 110, 75, 5); a.t.textContent = fmt(sum) + "e"; PL.pop(3);
        if (self.msg) self.msg.textContent = "Заряд новой капли равен сумме: " + fmt(self.q[0]) + "e + (" + fmt(self.q[1]) + "e) = " + fmt(sum) + "e."; } })(t0);
  };

  PL.RubLab = RubLab; PL.TwoMeters = TwoMeters; PL.Drops = Drops;
})();
