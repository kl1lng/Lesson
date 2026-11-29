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
  var PAIRS = {
    glass: { a: "стеклянная палочка", b: "шёлк", from: "a", fillA: "#cfe6ff", fillB: "#e8d6f5" },   // электроны уходят со стекла на шёлк
    ebonite: { a: "эбонитовая палочка", b: "мех", from: "b", fillA: "#2b2730", fillB: "#c9a37a" }   // электроны уходят с меха на эбонит
  };
  function RubLab(host, o) {
    o = o || {}; var self = this; host.innerHTML = "";
    this.pair = "glass"; this.n = 0;
    var st = PL.el("div", { class: "stage" }, host);
    var s = this.svg = mk("svg", { viewBox: "0 0 640 330", role: "img", "aria-label": "Электризация трением: подсчёт зарядов" }, st);
    this.rodBody = mk("rect", { x: 70, y: 60, width: 300, height: 46, rx: 23, stroke: "#4b6a8f", "stroke-width": 2 }, s);
    this.rodTxt = mk("text", { x: 220, y: 135, "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: "var(--ink)" }, s);
    this.rodSg = mk("g", {}, s);
    this.cloth = mk("path", { d: "M90,190 q120,-24 240,0 l12,90 q-132,22 -264,0 Z", stroke: "#6b82a8", "stroke-width": 2 }, s);
    this.clothTxt = mk("text", { x: 220, y: 305, "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: "var(--ink)" }, s);
    this.clothSg = mk("g", {}, s);
    /* табло */
    var bx = mk("g", { transform: "translate(420 40)" }, s);
    mk("rect", { width: 200, height: 250, rx: 16, fill: "var(--surface-2)", stroke: "var(--line)", "stroke-width": 2 }, bx);
    var lbl = function (y, t, big) { var e = mk("text", { x: 100, y: y, "text-anchor": "middle", "font-size": big ? 30 : 15, "font-weight": big ? 800 : 650, fill: "var(--ink-2)" }, bx); e.textContent = t; return e; };
    lbl(30, "заряд палочки"); this.qa = lbl(68, "0", true);
    lbl(108, "заряд ткани"); this.qb = lbl(146, "0", true);
    lbl(188, "сумма зарядов"); this.qs = lbl(226, "0", true); this.qs.setAttribute("fill", "var(--ok)");
    this.msg = o.msg;
    this.setPair("glass");
  }
  RubLab.prototype.setPair = function (k) {
    var P = PAIRS[k]; this.pair = k; this.n = 0;
    this.rodBody.setAttribute("fill", P.fillA); this.cloth.setAttribute("fill", P.fillB);
    this.rodTxt.textContent = P.a; this.clothTxt.textContent = P.b; this.paint();
    if (this.msg) this.msg.textContent = "Тела нейтральны: в каждом поровну протонов и электронов. Сумма зарядов 0.";
  };
  RubLab.prototype.paint = function () {
    var P = PAIRS[this.pair], qa = P.from === "a" ? this.n : -this.n, qb = -qa;
    signs(this.rodSg, qa, 80, 60, 280, 46, 9); signs(this.clothSg, qb, 110, 200, 220, 70, 8);
    this.qa.textContent = fmt(qa) + (qa ? "e" : ""); this.qb.textContent = fmt(qb) + (qb ? "e" : ""); this.qs.textContent = "0";
  };
  RubLab.prototype.rub = function () {
    if (this.busy || this.n >= 12) return; var self = this, P = PAIRS[this.pair]; this.busy = true;
    var fromRod = P.from === "a", a = fromRod ? [220, 85] : [220, 235], b = fromRod ? [220, 235] : [220, 85], left = 2;
    for (var i = 0; i < 2; i++) (function (i) { setTimeout(function () { PL.pop(i + self.n); dot(self.svg, [a[0] - 40 + i * 80, a[1]], [b[0] - 40 + i * 80, b[1]], 650, function () { if (--left === 0) { self.n += 2; self.paint(); self.busy = false;
      if (self.msg) { var qa = fromRod ? self.n : -self.n; self.msg.textContent = "Перешло электронов: " + self.n + ". " + P.a + ": " + fmt(qa) + "e, " + P.b + ": " + fmt(-qa) + "e. Сумма: " + fmt(qa) + "e + (" + fmt(-qa) + "e) = 0. Заряд не создаётся, а перераспределяется."; } } }); }, i * 120); })(i);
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
