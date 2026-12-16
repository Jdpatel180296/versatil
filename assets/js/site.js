(function () {
  /* old single-page links like /#shows now live at /shows/ */
  var oldHash = (location.hash || "").slice(1);
  if (
    location.pathname === "/" &&
    ["la-casa", "what-we-do", "artists", "shows", "studio", "contact"].indexOf(oldHash) !== -1
  ) {
    location.replace("/" + oldHash + "/");
    return;
  }
  /* entry: full-screen record first; hover blurs it and the mark comes forward */
  var entry = document.getElementById("entry");
  var seen = false;
  try {
    seen = sessionStorage.getItem("vEntered") === "1";
  } catch (e) {}
  if (entry && seen) entry.classList.add("gone");
  if (entry && !seen) {
  var drawStarted = false;
  function startDraw() {
    if (drawStarted) return;
    drawStarted = true;
    entry.classList.add("drawn");
  }
  function reveal() {
    entry.classList.add("reveal");
    startDraw();
  }
  entry.addEventListener("mousemove", reveal);
  entry.addEventListener("touchstart", reveal, { passive: true });
  entry.addEventListener("mouseleave", function () {
    if (!entry.classList.contains("open"))
      entry.classList.remove("reveal");
  });
  /* nobody should be stuck looking at a record with no way in */
  setTimeout(reveal, 6000);
  /* entry fire: embers while it waits, full burn on enter */
  (function () {
    var noFx =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var canvas = document.getElementById("fireFx");
    var logoBtn = document.getElementById("logoEnter");
    if (noFx || !canvas || !canvas.getContext) {
      logoBtn.addEventListener("click", function () {
        entry.classList.add("open");
        setTimeout(function () {
          entry.classList.add("fadeout");
        }, 1500);
        setTimeout(function () {
          entry.classList.add("gone");
        }, 2400);
      });
      if (canvas) canvas.style.display = "none";
      return;
    }
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = 0,
      H = 0;
    function size() {
      W = entry.clientWidth;
      H = entry.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener("resize", size);

    var streaks = [],
      sparks = [];
    var burning = false,
      burnStart = 0,
      done = false;
    var emberTimer = 0,
      hoverBoost = 1;

    logoBtn.addEventListener("mouseenter", function () {
      hoverBoost = 2;
    });
    logoBtn.addEventListener("mouseleave", function () {
      hoverBoost = 1;
    });

    function spawnEmber() {
      sparks.push({
        x: Math.random() * W,
        y: H - Math.random() * H * 0.35,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.2 + Math.random() * 0.5),
        r: 0.5 + Math.random() * 1.1,
        life: 1,
        decay: 0.003 + Math.random() * 0.004,
      });
    }
    function spawnStreak(fy) {
      streaks.push({
        x: Math.random() * W,
        y: fy + Math.random() * 160,
        v: 3 + Math.random() * 7,
        len: 70 + Math.random() * 240,
        w: Math.random() < 0.75 ? 1 : 1.5 + Math.random() * 1.2,
        a: 0.25 + Math.random() * 0.55,
        life: 1,
        decay: 0.004 + Math.random() * 0.008,
      });
      if (Math.random() < 0.12) {
        sparks.push({
          x: Math.random() * W,
          y: fy + Math.random() * 60,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -(2 + Math.random() * 4),
          r: 0.6 + Math.random() * 1.2,
          life: 1,
          decay: 0.008 + Math.random() * 0.012,
        });
      }
    }
    function frontY(t) {
      var p = t < 0 ? 0 : t > 1 ? 1 : t;
      p = p * p * (3 - 2 * p);
      return H + 40 - p * (H + 260);
    }
    function tick(now) {
      if (done) return;
      ctx.clearRect(0, 0, W, H);
      emberTimer += hoverBoost;
      if (emberTimer >= 12) {
        emberTimer = 0;
        if (sparks.length < 55) spawnEmber();
      }

      if (burning) {
        var t = (now - burnStart) / 2000;
        var fy = frontY(t);
        /* dark veil rising with the streak field, soft top edge */
        var veilTop = Math.max(-200, fy - 80);
        var vg = ctx.createLinearGradient(0, veilTop, 0, veilTop + 260);
        vg.addColorStop(0, "rgba(7,5,2,0)");
        vg.addColorStop(1, "rgba(7,5,2,1)");
        ctx.fillStyle = vg;
        ctx.fillRect(0, veilTop, W, 260);
        ctx.fillStyle = "#070502";
        ctx.fillRect(0, veilTop + 260, W, H - (veilTop + 260));
        var n = Math.max(6, Math.round(W / 70));
        for (var j = 0; j < n; j++) {
          if (streaks.length < 560) spawnStreak(fy);
        }
      }

      ctx.globalCompositeOperation = "lighter";
      for (var f = streaks.length - 1; f >= 0; f--) {
        var p = streaks[f];
        p.y -= p.v;
        p.life -= p.decay;
        if (p.life <= 0 || p.y + p.len < -40) {
          streaks.splice(f, 1);
          continue;
        }
        var a = p.a * Math.min(1, p.life * 1.6);
        var g = ctx.createLinearGradient(0, p.y, 0, p.y + p.len);
        g.addColorStop(0, "rgba(246,216,150," + a + ")");
        g.addColorStop(0.22, "rgba(212,158,72," + a * 0.8 + ")");
        g.addColorStop(1, "rgba(70,36,10,0)");
        ctx.fillStyle = g;
        ctx.fillRect(p.x, p.y, p.w, p.len);
      }
      for (var s = sparks.length - 1; s >= 0; s--) {
        var k = sparks[s];
        k.x += k.vx + Math.sin((k.y + s) * 0.015) * 0.25;
        k.y += k.vy;
        k.life -= k.decay;
        if (k.life <= 0 || k.y < -20) {
          sparks.splice(s, 1);
          continue;
        }
        ctx.fillStyle = "rgba(206,158,92," + 0.5 * k.life + ")";
        ctx.beginPath();
        ctx.arc(k.x, k.y, k.r, 0, 6.29);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    logoBtn.addEventListener("click", function () {
      if (burning) return;
      burning = true;
      burnStart = performance.now();
      setTimeout(function () {
        entry.classList.add("open");
      }, 1200);
      setTimeout(function () {
        entry.classList.add("fadeout");
      }, 2500);
      setTimeout(function () {
        entry.classList.add("gone");
        done = true;
      }, 3600);
    });
  })();

  try {
    sessionStorage.setItem("vEntered", "1");
  } catch (e) {}
  }

  /* mobile menu */
  var mm = document.getElementById("mmenu");
  document.getElementById("mopen").addEventListener("click", function () {
    mm.classList.add("on");
  });
  document
    .getElementById("mclose")
    .addEventListener("click", function () {
      mm.classList.remove("on");
    });

  /* language toggle */
  function setLang(es) {
    document.body.classList.toggle("es-mode", es);
    document.querySelectorAll("[data-lang-toggle]").forEach(function (x) {
      x.textContent = es ? "EN" : "ES";
    });
    document.documentElement.lang = es ? "es" : "en";
    try {
      localStorage.setItem("vLang", es ? "es" : "en");
    } catch (e) {}
  }
  var savedLang = null;
  try {
    savedLang = localStorage.getItem("vLang");
  } catch (e) {}
  if (savedLang === "es") setLang(true);
  document.querySelectorAll("[data-lang-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      setLang(!document.body.classList.contains("es-mode"));
    });
  });

  /* fade-in on scroll */
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("vis");
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  function observeFades() {
    document
      .querySelectorAll(".fade:not(.vis)")
      .forEach(function (f) {
        io.observe(f);
      });
  }

  observeFades();
})();
    
