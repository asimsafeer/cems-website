(function () {
  window.GH = {
    u: function (a) {
      var t = ((a.querySelector("b,h3") || a).textContent || "").toLowerCase();
      if (/contact|get in touch|talk to|start a project/.test(t)) return "contact.html";
      if (/florid|hospitality/.test(t)) return "hospitality.html";
      if (/energy/.test(t)) return "energy.html";
      if (/\bmep\b/.test(t)) return "mep.html";
      if (/o&m/.test(t)) return "om.html";
      if (/poultry/.test(t)) return "poultry.html";
      if (/recognition/.test(t)) return "index.html#recognition";
      if (/our story|about/.test(t)) return "about.html";
      if (/meet everyone|our team/.test(t)) return "team.html";
      if (/projects/.test(t)) return "projects.html";
      if (/home/.test(t)) return "index.html";
      return null;
    },
  };
  var nav = document.querySelector(".nav");
  if (!nav) return;
  var burger = nav.querySelector(".gh-burger"),
    dd = nav.querySelector(".gh-dd"),
    ddb = nav.querySelector(".gh-ddb");
  function setMenu(o) {
    nav.classList.toggle("gh-open", o);
    burger.setAttribute("aria-expanded", o);
    burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  }
  function setDD(o) {
    dd.classList.toggle("open", o);
    ddb.setAttribute("aria-expanded", o);
  }
  burger.addEventListener("click", function () {
    setMenu(!nav.classList.contains("gh-open"));
  });
  ddb.addEventListener("click", function (e) {
    e.stopPropagation();
    setDD(!dd.classList.contains("open"));
  });
  var hov = window.matchMedia("(hover:hover) and (min-width:881px)");
  dd.addEventListener("mouseenter", function () {
    if (hov.matches) setDD(true);
  });
  dd.addEventListener("mouseleave", function () {
    if (hov.matches) setDD(false);
  });
  document.addEventListener("click", function (e) {
    if (!dd.contains(e.target)) setDD(false);
    if (!nav.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      setDD(false);
      setMenu(false);
    }
  });
  nav.querySelectorAll(".gh-links a").forEach(function (a) {
    a.addEventListener("click", function () {
      setMenu(false);
    });
  });
  // resolve placeholder links (#top used on cards) to the right page by their text
  function fix(a) {
    var h = a.getAttribute("href");
    if (h !== "#top" && h !== "#footer") return;
    if (a.closest(".nav") || a.closest("footer.sf")) return;
    var u = window.GH.u(a);
    if (u) a.setAttribute("href", u);
  }
  document.querySelectorAll('a[href="#top"],a[href="#footer"]').forEach(fix);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1) return;
        if (n.matches && n.matches("a")) fix(n);
        n.querySelectorAll && n.querySelectorAll('a[href="#top"],a[href="#footer"]').forEach(fix);
      });
    });
  }).observe(document.body, { childList: true, subtree: true });
  // fade out before moving to another page of the site (skipped where view transitions run)
  var vt = "onpagereveal" in window;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (
      !a ||
      vt ||
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.button !== 0 ||
      a.target === "_blank" ||
      a.hasAttribute("download")
    )
      return;
    var h = a.getAttribute("href");
    if (!/^[a-z]+\.html(#.*)?$/.test(h)) return;
    var here = location.pathname.split("/").pop() || "index.html";
    if (h.split("#")[0] === here) return;
    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    e.preventDefault();
    document.documentElement.classList.add("gh-out");
    setTimeout(function () {
      location.href = a.href;
    }, 170);
  });
  window.addEventListener("pageshow", function () {
    document.documentElement.classList.remove("gh-out");
  });
})();
