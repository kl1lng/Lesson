/* PhysLab, урок 2: таймеры этапов и повтор анимации схем по щелчку. */
(function () {
  "use strict";
  var PL = window.PL, $$ = PL.$$;

  /* схема проигрывается заново по щелчку */
  $$(".viz.replay").forEach(function (v) {
    v.addEventListener("click", function () { v.classList.add("again"); void v.offsetWidth; v.classList.remove("again"); });
  });

  /* таймер: <div class="timer" data-min="3"></div> */
  var R = 42, C = 2 * Math.PI * R;
  function fmt(s) { var m = Math.floor(s / 60), x = s % 60; return m + ":" + (x < 10 ? "0" : "") + x; }
  $$(".timer").forEach(function (t) {
    var total = Math.round(parseFloat(t.dataset.min) * 60), left = total, id = null;
    t.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ring-bg" cx="50" cy="50" r="' + R + '"/><circle class="ring" cx="50" cy="50" r="' + R + '"/></svg>' +
      '<span class="tt" role="timer" aria-live="off"></span><span class="tb"><button class="btn primary" type="button">Старт</button><button class="btn" type="button">Сброс</button></span>';
    var ring = t.querySelector(".ring"), tt = t.querySelector(".tt"), bs = t.querySelectorAll("button");
    ring.style.strokeDasharray = C;
    function draw() { tt.textContent = fmt(left); ring.style.strokeDashoffset = C * (1 - left / total); t.classList.toggle("done", left === 0); }
    function stop() { clearInterval(id); id = null; bs[0].textContent = left ? "Старт" : "Время!"; }
    bs[0].addEventListener("click", function () {
      if (id) { stop(); return; }
      if (!left) return;
      bs[0].textContent = "Пауза";
      id = setInterval(function () { left = Math.max(0, left - 1); draw(); if (!left) stop(); }, 1000);
    });
    bs[1].addEventListener("click", function () { stop(); left = total; bs[0].textContent = "Старт"; draw(); });
    draw();
  });
})();
