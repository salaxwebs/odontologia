
(function () {
  "use strict";

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  var animEls = document.querySelectorAll("[data-anim]");

  animEls.forEach(function (el) {
    if (!el.style.getPropertyValue("--d")) {
      var parent = el.closest("[data-stagger]");
      if (parent) {
        var kids = Array.prototype.filter.call(parent.children, function (c) {
          return c.hasAttribute("data-anim");
        });
        el.style.setProperty("--d", Math.min(kids.indexOf(el), 5) * 100 + "ms");
      } else {
        var sibs = Array.prototype.filter.call(
          el.parentElement.children,
          function (c) {
            return c.hasAttribute("data-anim");
          },
        );
        el.style.setProperty("--d", Math.min(sibs.indexOf(el), 3) * 100 + "ms");
      }
    }
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    animEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    animEls.forEach(function (el) {
      el.classList.add("in-view");
    });
  }

  /* ---------- 2. Tarjeta escaner: secuencia de diagnostico ---------- */
  var scan = document.querySelector(".scan-card");
  if (scan) {
    // Asigna indice a cada pieza dental para el stagger de montaje
    scan.querySelectorAll(".teeth rect").forEach(function (r, i) {
      r.style.setProperty("--i", i);
    });
    var startScan = function () {
      scan.classList.add("is-live");
    };
    if ("IntersectionObserver" in window && !reduceMotion) {
      var ioScan = new IntersectionObserver(
        function (entries) {
          if (entries[0].isIntersecting) {
            ioScan.disconnect();
            requestAnimationFrame(startScan);
          }
        },
        { threshold: 0.35 },
      );
      ioScan.observe(scan);
    } else {
      startScan();
    }
  }

  /* ---------- 3. Nav: sombra al hacer scroll + menu movil ---------- */
  var nav = document.getElementById("nav");
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var toggle = document.getElementById("nav-toggle");
  var links = document.getElementById("nav-links");
  var closeMenu = function () {
    if (!links) return;
    links.classList.remove("is-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú");
    }
  };
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 760) closeMenu();
    });
  }

  /* ---------- 4. Acordeon FAQ suave (height animado) ---------- */
  var openItem = null;
  document.querySelectorAll(".faq__item").forEach(function (item) {
    var btn = item.querySelector(".faq__q");
    var panel = item.querySelector(".faq__a");
    if (!btn || !panel) return;

    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");

      if (openItem && openItem !== item) {
        var oBtn = openItem.querySelector(".faq__q");
        var oPanel = openItem.querySelector(".faq__a");
        openItem.classList.remove("open");
        oBtn.setAttribute("aria-expanded", "false");
        oPanel.style.height = oPanel.scrollHeight + "px";
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            oPanel.style.height = "0px";
          });
        });
      }

      if (isOpen) {
        item.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        panel.style.height = panel.scrollHeight + "px";
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            panel.style.height = "0px";
          });
        });
        openItem = null;
      } else {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        panel.style.height = panel.scrollHeight + "px";
        panel.addEventListener("transitionend", function te(e) {
          if (e.propertyName === "height") {
            panel.style.height = "auto";
            panel.removeEventListener("transitionend", te);
          }
        });
        openItem = item;
      }
    });
  });

  /* ---------- 5. Formulario: validacion + feedback instantaneo ---------- */
  var form = document.getElementById("turno-form");
  if (form) {
    var validators = {
      nombre: function (v) {
        return v.trim().length >= 3;
      },
      telefono: function (v) {
        return (v.match(/\d/g) || []).length >= 8;
      },
      motivo: function (v) {
        return v !== "";
      },
    };

    var fieldOf = function (input) {
      return input.closest(".field");
    };

    var check = function (input) {
      var ok = validators[input.name](input.value);
      fieldOf(input).classList.toggle("is-error", !ok);
      input.setAttribute("aria-invalid", String(!ok));
      return ok;
    };

    var inputs = form.querySelectorAll("input, select");
    inputs.forEach(function (input) {
      input.addEventListener("blur", function () {
        if (input.value !== "") check(input);
      });
      input.addEventListener("input", function () {
        var f = fieldOf(input);
        if (f.classList.contains("is-error")) check(input);
      });
      input.addEventListener("change", function () {
        check(input);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;
      inputs.forEach(function (input) {
        if (!check(input) && !firstBad) firstBad = input;
      });
      if (firstBad) {
        firstBad.focus();
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = "Enviando…";
      setTimeout(function () {
        form.classList.add("is-sent");
      }, 550);
    });
  }
})();
