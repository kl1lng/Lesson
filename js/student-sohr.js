/* PhysLab: страница ученика, урок «Закон сохранения заряда». Все проверки выполняет сервер, ключей ответов здесь нет. */
(function () {
  "use strict";
  var PL = window.PL, $ = PL.$, $$ = PL.$$;
  var CODE = (new URLSearchParams(location.search).get("c") || "").toUpperCase(), SK = "physlab-student-" + CODE, pollT = null;
  var sid = null, auto = {}, answers = {};

  /* ---------- связь с сервером ---------- */
  function api(path, body) {
    var opt = body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {};
    return fetch(path, opt).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); })
      .then(function (j) { $("#offline").hidden = true; return j; })
      .catch(function () { $("#offline").hidden = false; setSave("не сохранено", "bad"); return null; });
  }
  function setSave(t, cls) { var s = $("#save"); s.textContent = t; s.className = "status " + (cls || ""); }
  function send(task, value, cb) {
    setSave("сохраняю…");
    return api("/api/answer", { sid: sid, task: task, value: value }).then(function (r) {
      if (r && r.ok !== undefined && !r.error) { setSave("сохранено", "ok"); }
      else if (r && r.error) { setSave("ошибка", "bad"); }
      if (cb && r) cb(r); refreshScore(); return r;
    });
  }
  function refreshScore() {
    return api("/api/state?sid=" + encodeURIComponent(sid)).then(function (s) {
      if (!s || s.error) return; auto = s.auto || {};
      $("#pill").textContent = s.points + " / 10 · " + s.rank + " место";
      progress(s.answers || {});
      var app = $("#app"), was = app.dataset.state;
      app.dataset.state = s.status === "running" ? "running" : s.status === "finished" ? "finished" : "lobby";
      if (s.status === "lobby") $("#waitCount").textContent = "Игроков в сессии: " + s.players;
      if (s.status === "finished") { $("#doneTitle").textContent = "Урок завершён"; $("#doneText").innerHTML = 'Твоё место: <span class="rank">' + s.rank + '</span> из ' + s.players + '. Баллы: <b>' + s.points + '</b> из 10.'; clearInterval(pollT); }
    });
  }
  function progress(a) {
    var done = 0, total = 7;
    if (a.check1 !== undefined) done++;
    if (a.s1 && a.s1.length > 15) done++; if (a.t1 !== undefined) done++; if (a.t2a !== undefined || a.t2b !== undefined) done++; if (a.t3sum !== undefined || a.t3each !== undefined) done++;
    if (a.s3 && a.s3.length > 15) done++; if (a.x1 || a.x2 || a.x3) done++;
    $("#bar").style.width = Math.round(done / total * 100) + "%";
  }

  /* ---------- вход по ссылке с кодом сессии ---------- */
  function start(sidv, st) {
    sid = sidv; answers = st.answers || {}; auto = st.auto || {};
    $("#login").hidden = true; $("#app").hidden = false; $("#who").textContent = (st.name || "");
    restore(); refreshScore(); clearInterval(pollT); pollT = setInterval(refreshScore, 4000);
  }
  if (!CODE) { $("#sessInfo").textContent = "Нет кода сессии в ссылке. Попроси у учителя ссылку заново."; $("#go").disabled = true; }
  else api("/api/session?c=" + CODE).then(function (r) {
    if (r && r.student && location.pathname.split("/").pop() !== r.student) { location.replace(r.student + location.search); return; }
    if (!r || r.error) { $("#sessInfo").textContent = (r && r.error) || "Нет связи с сервером."; $("#go").disabled = true; return; }
    $("#sessInfo").textContent = "Физика · " + r.title + (r.cls ? " · " + r.cls : "") + " · код " + CODE;
    $("#who").textContent = r.title;
  });
  $("#go").addEventListener("click", function () {
    var name = $("#nm").value.trim(), saved = null; try { saved = JSON.parse(localStorage.getItem(SK) || "null"); } catch (e) {}
    api("/api/join", { code: CODE, name: name, sid: saved && saved.name === name ? saved.sid : undefined }).then(function (r) {
      if (!r) { $("#loginMsg").textContent = "Нет связи с сервером."; return; }
      if (r.error) { $("#loginMsg").textContent = r.error; return; }
      try { localStorage.setItem(SK, JSON.stringify({ sid: r.sid, name: r.name })); } catch (e) {}
      start(r.sid, { answers: r.answers, auto: r.auto, name: r.name });
    });
  });
  $("#nm").addEventListener("keydown", function (e) { if (e.key === "Enter") $("#go").click(); });
  $("#tTheme").addEventListener("click", function () { var r = document.documentElement; r.setAttribute("data-theme", r.getAttribute("data-theme") === "dark" ? "light" : "dark"); });


  /* ---------- варианты ответа (проверка на сервере) ---------- */
  function choice(hostSel, task, opts, okText, badText, msgSel) {
    var host = $(hostSel);
    opts.forEach(function (t, i) {
      var b = PL.el("button", { class: "opt", type: "button", html: '<span class="k">' + "ABCD"[i] + '</span><span></span>' }, host); b.children[1].textContent = t;
      b.addEventListener("click", function () {
        send(task, i, function (r) {
          $$(".opt", host).forEach(function (x) { x.classList.remove("right", "wrong"); });
          b.classList.add(r.ok ? "right" : "wrong");
          var m = $(msgSel); m.textContent = r.ok ? okText : badText; m.className = "feedback " + (r.ok ? "ok" : "bad");
        });
      });
    });
  }
  choice("#check1", "check1", ["0 (шёлк остался нейтральным)", "+q", "−q", "−2q"], "Верно! Сумма зарядов палочки и шёлка равна нулю.", "Подумай: заряд не создаётся, он перераспределяется.", "#check1Msg");
  choice("#t2a", "t2a", ["+1000e", "−1000e", "0", "+2000e"], "Верно: тело потеряло электроны и стало положительным.", "Не совсем: электрон заряжен отрицательно, а тело его потеряло.", "#t2msg");
  choice("#t2b", "t2b", ["Выполняется: сумма зарядов двух тел осталась 0", "Нарушается: заряд появился из ничего"], "Верно: +1000e + (−1000e) = 0, как до трения.", "Посчитай сумму зарядов двух тел после трения.", "#t2msg");

  /* ---------- числовые ответы ---------- */
  function num(id) { return $("#" + id).value.trim(); }
  $("#t1check").addEventListener("click", function () {
    if (!num("t1")) return; send("t1", num("t1"), function (r) { var m = $("#t1msg");
      m.textContent = r.error ? r.error : (r.ok ? "Верно!" : "Пока не так. Сложи заряды с учётом знаков."); m.className = "feedback " + (r.ok ? "ok" : "bad"); });
  });
  $("#t3check").addEventListener("click", function () {
    var m = $("#t3msg"), res = [];
    function done() { if (res.length < 2) return; var ok = res.every(function (x) { return x; });
      m.textContent = ok ? "Верно: сумма 10 нКл, у каждого 5 нКл." : (res[0] ? "Сумма найдена верно. Теперь раздели её поровну." : "Сначала сложи заряды с учётом знаков."); m.className = "feedback " + (ok ? "ok" : "bad"); }
    if (!num("t3sum") || !num("t3each")) { m.textContent = "Заполни оба поля."; m.className = "feedback bad"; return; }
    send("t3sum", num("t3sum"), function (r) { res[0] = !!r.ok; done(); }).then(function () { send("t3each", num("t3each"), function (r) { res[1] = !!r.ok; done(); }); });
  });

  /* ---------- задачи из учебника: проверка на сервере, подсказки по шагам ---------- */
  $$("[data-check]").forEach(function (btn) {
    var k = btn.dataset.check;
    btn.addEventListener("click", function () {
      var v = $("#" + k).value.trim(), m = $("#" + k + "msg"); if (!v) return;
      send(k, v, function (r) { m.textContent = r.error ? r.error : (r.ok ? "Верно!" : "Пока не так. Открой подсказку и проверь единицы."); m.className = "feedback " + (r.ok ? "ok" : "bad"); });
    });
  });

  /* ---------- открытые ответы (автосохранение) ---------- */
  ["s1", "s3", "x1", "x2", "x3", "e1", "e2", "e3", "e4"].forEach(function (k) {
    var t = $("#" + k), timer = null; if (!t) return;
    function flush() { clearTimeout(timer); send(k, t.value); }
    t.addEventListener("input", function () { setSave("пишу…"); clearTimeout(timer); timer = setTimeout(flush, 1200); });
    t.addEventListener("blur", flush);
  });

  /* ---------- подсказки ---------- */
  $$("details.hint").forEach(function (d) { d.addEventListener("toggle", function () {
    if (!d.open) return; var used = (answers.hints || []).slice(); if (used.indexOf(d.dataset.h) < 0) { used.push(d.dataset.h); answers.hints = used; send("hints", used); }
  }); });

  /* ---------- восстановление ---------- */
  function restore() {
    ["s1", "s3", "x1", "x2", "x3", "e1", "e2", "e3", "e4"].forEach(function (k) { if (typeof answers[k] === "string" && $("#" + k)) $("#" + k).value = answers[k]; });
    if (answers.t1 !== undefined) $("#t1").value = answers.t1;
    ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10", "p11", "p12"].forEach(function (k) { if (answers[k] !== undefined && $("#" + k)) $("#" + k).value = answers[k]; });
    if (answers.t3sum !== undefined) $("#t3sum").value = answers.t3sum;
    if (answers.t3each !== undefined) $("#t3each").value = answers.t3each;
    [["check1", "#check1", 2], ["t2a", "#t2a", 0], ["t2b", "#t2b", 0]].forEach(function (x) { if (answers[x[0]] !== undefined) { var b = $$(x[1] + " .opt")[answers[x[0]]]; if (b) b.classList.add(answers[x[0]] === x[2] ? "right" : "wrong"); } });
  }

  /* ---------- автовход ---------- */
  var saved = null; try { saved = JSON.parse(localStorage.getItem(SK) || "null"); } catch (e) {}
  if (saved && saved.sid && CODE) {
    api("/api/state?sid=" + encodeURIComponent(saved.sid)).then(function (s) { if (s && !s.error) start(saved.sid, { answers: s.answers, auto: s.auto, name: s.name }); });
  }
})();
