/* Optimal SES — site interactions */
(function () {
  "use strict";
  var doc = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----- Header state + scroll progress ----- */
  var header = document.querySelector(".site-header");
  var progress = document.querySelector(".scroll-progress");
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (progress) {
      var max = doc.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    }
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
  onScroll();

  /* ----- Mobile nav ----- */
  var toggle = document.querySelector(".nav-toggle");
  var mobileNav = document.getElementById("mobileNav");
  function setNav(open) {
    body.classList.toggle("nav-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    if (mobileNav) mobileNav.setAttribute("aria-hidden", open ? "false" : "true");
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      setNav(!body.classList.contains("nav-open"));
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && body.classList.contains("nav-open")) setNav(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1080 && body.classList.contains("nav-open")) setNav(false);
  });

  /* ----- Scroll reveal ----- */
  var revealEls = document.querySelectorAll(".reveal, .reveal-img");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ----- Toasts ----- */
  document.querySelectorAll(".toast").forEach(function (t, i) {
    function dismiss() {
      t.classList.add("is-leaving");
      setTimeout(function () {
        t.remove();
      }, 400);
    }
    var btn = t.querySelector("button");
    if (btn) btn.addEventListener("click", dismiss);
    setTimeout(dismiss, 7000 + i * 600);
  });

  /* ----- Project filter ----- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".projects-grid .project-card"));
  var empty = document.getElementById("projectsEmpty");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      var visible = 0;
      cards.forEach(function (card) {
        var show = filter === "all" || card.getAttribute("data-category") === filter;
        if (show) visible++;
        if (show) {
          card.classList.remove("is-hidden");
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              card.classList.remove("is-hiding");
            });
          });
        } else {
          card.classList.add("is-hiding");
          setTimeout(function () {
            if (card.classList.contains("is-hiding")) card.classList.add("is-hidden");
          }, reduceMotion ? 0 : 400);
        }
      });
      if (empty) empty.classList.toggle("is-visible", visible === 0);
    });
  });

  /* ----- Lightbox ----- */
  var lb = document.getElementById("lightbox");
  var lbCards = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  if (lb && lbCards.length && typeof lb.showModal === "function") {
    var lbImg = lb.querySelector("img");
    var lbTitle = lb.querySelector("figcaption strong");
    var lbDesc = lb.querySelector("figcaption span");
    var lbCount = lb.querySelector(".lb-count");
    var current = 0;

    function visibleCards() {
      return lbCards.filter(function (c) {
        return !c.classList.contains("is-hidden");
      });
    }
    function show(card) {
      var list = visibleCards();
      current = Math.max(0, list.indexOf(card));
      var img = card.querySelector("img");
      lbImg.style.animation = "none";
      void lbImg.offsetWidth;
      lbImg.style.animation = "";
      lbImg.src = img.getAttribute("src");
      lbImg.alt = img.getAttribute("alt") || "";
      lbTitle.textContent = card.getAttribute("data-title") || "";
      lbDesc.textContent = card.getAttribute("data-desc") || "";
      lbCount.textContent =
        String(current + 1).padStart(2, "0") + " / " + String(list.length).padStart(2, "0");
    }
    function step(dir) {
      var list = visibleCards();
      show(list[(current + dir + list.length) % list.length]);
    }
    lbCards.forEach(function (card) {
      card.addEventListener("click", function () {
        show(card);
        lb.showModal();
        body.style.overflow = "hidden";
      });
    });
    lb.querySelector(".lb-prev").addEventListener("click", function () { step(-1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { step(1); });
    lb.querySelector(".lb-close").addEventListener("click", function () { lb.close(); });
    lb.addEventListener("close", function () { body.style.overflow = ""; });
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.tagName === "FIGURE") lb.close();
    });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });
  }

  /* ----- Year ----- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
