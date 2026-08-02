/* ============================================================
   DevOps DataFrame - application wiring.
   HUD, legend, search, zoom, data menu, onboarding, startup.
   ============================================================ */
(function () {
  "use strict";
  window.DVF = window.DVF || {};

  var $ = function (id) { return document.getElementById(id); };
  var progText = $("progText"), progBar = $("progBar");
  var clist = $("clist");
  var toastEl = $("toast"), toastTimer = null;
  var countEls = {};

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  function updateProgress() {
    var s = DVF.store.stats();
    progText.innerHTML = "<b>" + s.pct + "%</b> &nbsp;<b>" + s.done + "</b>/" + s.total;
    progBar.style.width = s.pct + "%";
    var stat = $("menuStat");
    if (stat) stat.textContent = s.done + " of " + s.total + " stars complete";
    Object.keys(countEls).forEach(function (pid) {
      var ps = DVF.store.phaseStats(pid);
      countEls[pid].textContent = ps.done + "/" + ps.total;
    });
  }

  function buildLegend() {
    var selected = null;
    Object.keys(DVF.PHASES).sort(function (a, b) { return DVF.PHASES[a].order - DVF.PHASES[b].order; })
      .forEach(function (pid) {
        var row = document.createElement("div");
        var name = document.createElement("span");
        name.textContent = DVF.PHASES[pid].name;
        var count = document.createElement("span");
        count.style.color = "var(--faint)";
        count.style.marginLeft = "8px";
        count.style.fontVariantNumeric = "tabular-nums";
        countEls[pid] = count;
        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.appendChild(name);
        row.appendChild(count);
        row.addEventListener("click", function () {
          if (selected === pid) { selected = null; DVF.graph.clearFilter(); row.classList.remove("on"); }
          else {
            selected = pid;
            clist.querySelectorAll("div").forEach(function (d) { d.classList.remove("on"); });
            row.classList.add("on");
            DVF.graph.filterPhase(pid);
          }
        });
        clist.appendChild(row);
      });
  }

  function recommendNext() {
    var ordered = DVF.STARS.slice().sort(function (a, b) {
      return DVF.PHASES[a.phase].order - DVF.PHASES[b.phase].order;
    });
    var inProgress = ordered.find(function (s) { return DVF.store.statusOf(s) === "progress"; });
    var avail = ordered.find(function (s) { return DVF.store.statusOf(s) === "available"; });
    return inProgress || avail || ordered[0];
  }

  function download(filename, text) {
    var blob = new Blob([text], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function wire() {
    $("nextBtn").addEventListener("click", function () {
      var rec = recommendNext();
      if (rec) { DVF.graph.focus(rec.id); DVF.panel.open(rec.id); dismissHint(); }
    });
    $("zoomIn").addEventListener("click", DVF.graph.zoomIn);
    $("zoomOut").addEventListener("click", DVF.graph.zoomOut);
    $("zoomFit").addEventListener("click", DVF.graph.fit);

    var search = $("search");
    if (search) search.addEventListener("input", function () { DVF.graph.search(search.value); });

    $("panelX").addEventListener("click", DVF.panel.close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { DVF.panel.close(); closeMenu(); }
    });

    // data menu
    var menu = $("menu");
    function closeMenu() { menu.classList.remove("open"); menu.setAttribute("aria-hidden", "true"); }
    window._dvfCloseMenu = closeMenu;
    $("menuBtn").addEventListener("click", function (e) {
      e.stopPropagation();
      var open = menu.classList.toggle("open");
      menu.setAttribute("aria-hidden", open ? "false" : "true");
    });
    document.addEventListener("click", function (e) {
      if (!menu.contains(e.target) && e.target !== $("menuBtn")) closeMenu();
    });
    $("exportBtn").addEventListener("click", function () {
      download("devops-dataframe-progress.json", DVF.store.exportJSON());
      toast("Progress exported"); closeMenu();
    });
    $("importBtn").addEventListener("click", function () { $("importFile").click(); });
    $("importFile").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var ok = DVF.store.importObject(JSON.parse(r.result));
          if (ok) { DVF.graph.refresh(); updateProgress(); toast("Progress imported"); }
          else toast("Could not read that file");
        } catch (err) { toast("Could not read that file"); }
        closeMenu();
      };
      r.readAsText(file);
      e.target.value = "";
    });
    $("linkBtn").addEventListener("click", function () {
      var link = DVF.store.encodeLink();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(function () { toast("Progress link copied"); });
      } else { toast(link); }
      closeMenu();
    });
    $("resetBtn").addEventListener("click", function () {
      if (confirm("Reset all progress? This cannot be undone.")) {
        DVF.store.reset(); DVF.graph.refresh(); updateProgress(); toast("Progress reset");
      }
      closeMenu();
    });

    // hint
    $("hintX").addEventListener("click", dismissHint);
    setTimeout(function () { var h = $("hint"); if (h && h.parentNode) dismissHint(); }, 14000);

    // onboarding
    $("obGo").addEventListener("click", function () {
      $("onboard").classList.remove("open");
      $("onboard").setAttribute("aria-hidden", "true");
      try { localStorage.setItem("devops-dataframe.onboarded", "1"); } catch (e) {}
    });
  }

  function dismissHint() {
    var h = $("hint");
    if (h) { h.style.opacity = "0"; setTimeout(function () { if (h.parentNode) h.remove(); }, 500); }
  }

  function maybeOnboard() {
    var seen = false;
    try { seen = localStorage.getItem("devops-dataframe.onboarded") === "1"; } catch (e) {}
    if (!seen) {
      $("onboard").classList.add("open");
      $("onboard").setAttribute("aria-hidden", "false");
    }
  }

  DVF.app = { updateProgress: updateProgress, toast: toast };

  // ---- startup ----
  var imported = DVF.store.applyFromLocation();
  DVF.graph.build();
  DVF.graph.home();
  buildLegend();
  updateProgress();
  wire();
  maybeOnboard();
  if (imported) toast("Progress loaded from link");
})();
