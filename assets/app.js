/* Potions of Code — navigation, house points, quizzes, code tools. No build step. */
(function () {
  "use strict";
  var KEY = "potionsOfCode.progress.v1";
  var POINTS = { visit: 5, quiz: 10, practice: 5 };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* storage blocked: fall through to fresh state */ }
    return { house: "", lessons: {} };
  }
  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function lessonState(state, id) {
    if (!state.lessons[id]) state.lessons[id] = {};
    return state.lessons[id];
  }
  function lessonPoints(l) {
    return (l.visit ? POINTS.visit : 0) + (l.quiz ? POINTS.quiz : 0) + (l.practice ? POINTS.practice : 0);
  }
  function totalPoints(state) {
    var t = 0;
    Object.keys(state.lessons).forEach(function (id) { t += lessonPoints(state.lessons[id]); });
    return t;
  }
  function isComplete(l) { return !!(l && l.visit && l.quiz && l.practice); }

  var state = load();
  var lessonId = document.body.getAttribute("data-lesson");
  if (lessonId) {
    lessonState(state, lessonId).visit = true;
    save(state);
  }

  function refreshPills() {
    var t = totalPoints(state);
    document.querySelectorAll("[data-points]").forEach(function (el) { el.textContent = t; });
    document.querySelectorAll("[data-house-name]").forEach(function (el) {
      el.textContent = state.house ? state.house.charAt(0).toUpperCase() + state.house.slice(1) : "Unsorted";
    });
    document.querySelectorAll(".lesson-list a[data-lesson-id]").forEach(function (a) {
      var l = state.lessons[a.getAttribute("data-lesson-id")];
      var li = a.parentElement;
      var mark = a.querySelector(".check");
      if (isComplete(l)) {
        li.classList.add("done");
        if (mark) mark.textContent = "✓ brewed";
      } else if (l && l.visit) {
        if (mark) mark.textContent = "in progress";
      }
    });
    renderProgressPage();
  }

  function renderProgressPage() {
    var root = document.querySelector("[data-progress-page]");
    if (!root) return;
    var ids = Array.prototype.map.call(document.querySelectorAll("[data-all-lessons] [data-lesson-id]"), function (a) {
      return a.getAttribute("data-lesson-id");
    });
    var done = ids.filter(function (id) { return isComplete(state.lessons[id]); }).length;
    var pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
    var bar = root.querySelector(".progress-track > span");
    if (bar) bar.style.width = pct + "%";
    var txt = root.querySelector("[data-progress-text]");
    if (txt) txt.textContent = done + " of " + ids.length + " lessons fully brewed (" + pct + "%).";
    root.querySelectorAll(".house").forEach(function (h) {
      var mine = h.getAttribute("data-house") === state.house;
      h.classList.toggle("mine", mine);
      var p = h.querySelector(".pts");
      if (p) p.textContent = mine ? totalPoints(state) : "0";
      h.setAttribute("aria-label", h.getAttribute("data-house") + ": " + (mine ? totalPoints(state) : 0) + " points" + (mine ? " (your house)" : ""));
    });
    root.querySelectorAll("input[name=house]").forEach(function (r) { r.checked = r.value === state.house; });
  }

  document.querySelectorAll("input[name=house]").forEach(function (r) {
    r.addEventListener("change", function () { state.house = r.value; save(state); refreshPills(); });
  });
  var reset = document.querySelector("[data-reset-progress]");
  if (reset) reset.addEventListener("click", function () {
    if (confirm("Reset all your house points and lesson progress?")) {
      state = { house: "", lessons: {} };
      save(state);
      refreshPills();
    }
  });

  /* mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var mq = window.matchMedia("(min-width: 820px)");
    var sync = function () { if (mq.matches) nav.hidden = false; else nav.hidden = toggle.getAttribute("aria-expanded") !== "true"; };
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.hidden = open;
    });
    if (mq.addEventListener) mq.addEventListener("change", sync);
    sync();
  }

  /* quizzes */
  document.querySelectorAll(".quiz").forEach(function (quiz) {
    var btn = quiz.querySelector("[data-check-quiz]");
    var result = quiz.querySelector(".quiz-result");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var sets = quiz.querySelectorAll("fieldset");
      var score = 0, answered = 0;
      sets.forEach(function (fs) {
        var chosen = fs.querySelector("input:checked");
        fs.querySelectorAll("label").forEach(function (lb) { lb.classList.remove("correct", "wrong"); });
        fs.querySelectorAll(".explain").forEach(function (ex) { ex.hidden = false; });
        var right = fs.querySelector("input[data-correct]");
        if (right) right.closest("label").classList.add("correct");
        if (chosen) {
          answered++;
          if (chosen.hasAttribute("data-correct")) score++;
          else chosen.closest("label").classList.add("wrong");
        }
      });
      var msg = "You got " + score + " of " + sets.length + " right.";
      if (answered < sets.length) msg += " Some questions were left blank.";
      if (score === sets.length) {
        msg += " Every answer is explained below. Ten points to your house!";
        if (lessonId) { lessonState(state, lessonId).quiz = true; save(state); refreshPills(); }
      } else {
        msg += " Read the explanations below, then try again. Points are awarded for a perfect score, and you may retry as often as you like.";
      }
      if (result) { result.textContent = msg; result.focus(); }
    });
  });

  /* practice: revealing or marking done earns points */
  document.querySelectorAll("[data-practice]").forEach(function (box) {
    var detailsList = box.querySelectorAll("details");
    var markDone = function () {
      if (!lessonId) return;
      lessonState(state, lessonId).practice = true;
      save(state);
      refreshPills();
    };
    detailsList.forEach(function (details) { details.addEventListener("toggle", function () { if (details.open) markDone(); }); });
    var b = box.querySelector("[data-practice-done]");
    if (b) b.addEventListener("click", function () { markDone(); b.textContent = "Brewed! Five points to your house."; b.disabled = true; });
  });

  /* copy buttons */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var code = btn.closest(".codeblock").querySelector("code").textContent;
      var done = function () { var old = btn.textContent; btn.textContent = "Copied!"; setTimeout(function () { btn.textContent = old; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, function () { fallback(code); done(); });
      else { fallback(code); done(); }
    });
  });
  function fallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* glossary filter */
  var filter = document.getElementById("glossary-filter");
  if (filter) {
    filter.addEventListener("input", function () {
      var q = filter.value.trim().toLowerCase();
      var shown = 0;
      document.querySelectorAll(".glossary > div").forEach(function (d) {
        var hit = !q || d.textContent.toLowerCase().indexOf(q) !== -1;
        d.hidden = !hit;
        if (hit) shown++;
      });
      var c = document.getElementById("glossary-count");
      if (c) c.textContent = shown + " terms shown";
    });
  }

  refreshPills();
})();
