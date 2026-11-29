/* PhysLab, урок 2: навигация (кликер), дескрипторы по кнопке «вперёд», лаборатории. */
(function () {
  "use strict";
  var PL = window.PL, $ = PL.$, $$ = PL.$$;

  /* ---------- навигация ---------- */
  var slides = $$(".slide"), cur = 0, stepsEl = $("#steps");
  slides.forEach(function (s, i) { var b = PL.el("button", { type: "button", text: (i + 1) + " " + s.dataset.title }, stepsEl); b.addEventListener("click", function () { go(i); }); });
  function go(i) {
    cur = PL.clamp(i, 0, slides.length - 1);
    slides.forEach(function (s, k) { s.classList.toggle("active", k === cur); });
    $$("button", stepsEl).forEach(function (b, k) { if (k === cur) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    try { history.replaceState(null, "", "#" + (cur + 1)); } catch (e) {}
  }
  function next() { var f = slides[cur].querySelector(".frag:not(.shown)"); if (f) { f.classList.add("shown"); return; } go(cur + 1); }
  function prev() { var s = slides[cur].querySelectorAll(".frag.shown"); if (s.length) { s[s.length - 1].classList.remove("shown"); return; } go(cur - 1); }
  $("#next").addEventListener("click", next); $("#prev").addEventListener("click", prev);
  document.addEventListener("keydown", function (e) {
    var t = e.target.tagName; if (t === "TEXTAREA" || t === "INPUT" || t === "SELECT") return;
    var btn = t === "BUTTON" || t === "A";
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === "ArrowDown" || ((e.key === " " || e.key === "Enter") && !btn)) { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp" || e.key === "ArrowUp" || e.key === "Backspace") { e.preventDefault(); prev(); }
    else if (e.key === "Home") { e.preventDefault(); go(0); } else if (e.key === "End") { e.preventDefault(); go(slides.length - 1); }
    else if ("tTеЕ".indexOf(e.key) > -1 && e.key.length === 1) toggleTeacher();
    else if ("fFаА".indexOf(e.key) > -1 && e.key.length === 1) toggleFull();
    else if ("mMьЬ".indexOf(e.key) > -1 && e.key.length === 1) document.body.classList.toggle("chrome");
  });
  function toggleTeacher() { var on = document.body.classList.toggle("teacher"); $("#tTeacher").setAttribute("aria-pressed", on); }
  function toggleFull() { if (!document.fullscreenElement) { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); } else { document.exitFullscreen && document.exitFullscreen(); } }
  $("#tTeacher").addEventListener("click", toggleTeacher); $("#tFull").addEventListener("click", toggleFull);
  try { var lastCode = localStorage.getItem("physlab-code"); if (lastCode) $$("#toBoard, .toBoardLink").forEach(function (a) { a.href = "board.html?c=" + lastCode; }); } catch (e) {}
  $("#guessBtn").addEventListener("click", function () { $("#topicReveal").classList.add("on"); });

  /* ---------- лаборатории ---------- */
  var r1 = new PL.RubLab($("#rub1"), { msg: $("#r1Msg"), photos: $("#r1Photos") });
  $("#r1Rub").addEventListener("click", function () { r1.rub(); }); $("#r1Reset").addEventListener("click", function () { r1.setPair("glass"); });
  var r2 = new PL.RubLab($("#rub2"), { msg: $("#r2Msg"), photos: $("#r2Photos") });
  $("#r2Rub").addEventListener("click", function () { r2.rub(); }); $("#r2Reset").addEventListener("click", function () { r2.setPair(r2.pair); });
  $$("#pairSeg button").forEach(function (b) { b.addEventListener("click", function () { $$("#pairSeg button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); r2.setPair(b.dataset.p); }); });
  var tm = new PL.TwoMeters($("#meters"), { msg: $("#mMsg"), sum: $("#mSum") });
  $$("[data-m]").forEach(function (b) { b.addEventListener("click", function () { tm.change(+b.dataset.m, +b.dataset.d); }); });
  $$("[data-c]").forEach(function (b) { b.addEventListener("click", function () { tm.connect(b.dataset.c); }); });
  var dr = new PL.Drops($("#drops"), { msg: $("#dMsg") });
  $$("[data-dq]").forEach(function (b) { b.addEventListener("click", function () { dr.change(+b.dataset.dq, +b.dataset.d); $("#dMsg").textContent = "Задайте заряды и слейте капли."; }); });
  $("#dMerge").addEventListener("click", function () { dr.merge(); }); $("#dReset").addEventListener("click", function () { dr.reset(); });

  /* ---------- повторение: карточки открываются по нажатию ---------- */
  $$("#qa .panel").forEach(function (p) { p.addEventListener("click", function () { p.classList.toggle("open"); }); });

  /* ---------- проверка понимания ---------- */
  var host = $("#check1"), msg = $("#check1Msg");
  ["0 (шёлк остался нейтральным)", "+q", "−q", "−2q"].forEach(function (t, i) {
    var b = PL.el("button", { class: "opt", type: "button", html: '<span class="k">' + "ABCD"[i] + '</span><span></span>' }, host); b.children[1].textContent = t;
    b.addEventListener("click", function () {
      $$(".opt", host).forEach(function (x) { x.classList.remove("right", "wrong"); });
      if (i === 2) { b.classList.add("right"); msg.textContent = "Верно! Сумма зарядов палочки и шёлка равна нулю, как до трения."; msg.className = "feedback ok"; }
      else { b.classList.add("wrong"); msg.textContent = "Подумай: заряд не создаётся, он только перераспределяется. Чему равна сумма?"; msg.className = "feedback bad"; }
    });
  });

  var h = parseInt((location.hash || "").slice(1), 10);
  go(h > 0 && h <= slides.length ? h - 1 : 0);
})();
