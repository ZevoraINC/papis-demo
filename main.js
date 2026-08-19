/* Papi's Barbershop — scroll motion (GSAP 3.12.5 + ScrollTrigger)
   Safety model:
   - ?static=1 in the URL  -> no animation at all
   - prefers-reduced-motion -> no animation at all
   - GSAP fails to load     -> content stays visible (gsap-on class never added)
   - safety timeout (2.5 s) -> force-reveal everything, kill triggers if broken */
(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var staticMode = params.get("static") === "1";
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gsapReady = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  if (staticMode || reducedMotion || !gsapReady) {
    document.documentElement.classList.remove("gsap-on");
    return;
  }

  // Only hide content once we know GSAP is actually here.
  document.documentElement.classList.add("gsap-on");

  var revealed = false;
  function forceReveal() {
    if (revealed) return;
    revealed = true;
    document.documentElement.classList.remove("gsap-on");
    try {
      gsap.set(".line__inner, .anim-fade, .split-reveal, .hero__photo, .werk__item, .werk__frame img, .camera__content, .over__cols, .menu__row, .menu__group, .regel, .bezoek__grid > *", {
        clearProps: "all"
      });
    } catch (e) { /* content is visible via class removal regardless */ }
  }

  // Safety net: whatever happens, everything is visible after 2.5 s
  // for elements currently in view; scrolled-to elements are handled by
  // ScrollTrigger, and if that breaks the class removal shows them.
  var safetyTimer = setTimeout(function () {
    var triggersAlive = ScrollTrigger.getAll().length > 0;
    if (!triggersAlive) forceReveal();
  }, 2500);

  try {
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: "power3.out" });

    // --- Hero: lines rise in, meta fades up ---
    var intro = gsap.timeline({ delay: 0.15 });
    intro
      .to(".hero .line__inner", { y: 0, duration: 1, stagger: 0.12 })
      .fromTo(".hero__photo",
        { opacity: 0, y: 56, rotate: 0 },
        { opacity: 1, y: 0, rotate: function (i) { return i === 0 ? -2.5 : 2; }, duration: 1.1, stagger: 0.16, clearProps: "rotate" },
        "-=0.7")
      .to(".hero .anim-fade", { opacity: 1, duration: 0.8, stagger: 0.12 }, "-=0.6");

    // --- Hero photos: slow parallax drift while scrolling away ---
    gsap.utils.toArray(".hero__photo").forEach(function (el, i) {
      gsap.to(el, {
        yPercent: i === 0 ? -10 : 8,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.5 }
      });
    });

    // --- Generic reveal helper ---
    function reveal(targets, opts) {
      gsap.utils.toArray(targets).forEach(function (el) {
        gsap.fromTo(
          el,
          { opacity: 0, y: opts && opts.y !== undefined ? opts.y : 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            scrollTrigger: { trigger: el, start: "top 88%" }
          }
        );
      });
    }

    reveal(".split-reveal");
    reveal(".over__cols", { y: 28 });
    reveal(".camera__content", { y: 40 });
    reveal(".regel", { y: 30 });
    reveal(".bezoek__grid > *", { y: 30 });
    reveal(".menu__group", { y: 20 });

    // --- Werk-galerij: wipe-reveal + Ken Burns per foto ---
    gsap.utils.toArray(".werk__item").forEach(function (item, i) {
      var img = item.querySelector(".werk__frame img");
      var tl = gsap.timeline({
        scrollTrigger: { trigger: item, start: "top 88%" },
        delay: (i % 4) * 0.09
      });
      tl.fromTo(item,
        { opacity: 0, clipPath: "inset(100% 0% 0% 0%)" },
        { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power4.out", clearProps: "clipPath" });
      if (img) {
        tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.2, clearProps: "scale" }, 0);
      }
    });

    // --- Werk-galerij: kolommen driften uit elkaar tijdens scroll ---
    gsap.utils.toArray(".werk__item").forEach(function (item, i) {
      gsap.to(item, {
        yPercent: i % 2 === 0 ? -5 : 5,
        ease: "none",
        scrollTrigger: { trigger: ".werk__grid", start: "top bottom", end: "bottom top", scrub: 0.7 }
      });
    });

    // --- Menu rows: quick stagger per row ---
    gsap.utils.toArray(".menu__row").forEach(function (row) {
      gsap.fromTo(
        row,
        { opacity: 0, x: -24 },
        {
          opacity: 1,
          x: 0,
          duration: 0.6,
          scrollTrigger: { trigger: row, start: "top 92%" }
        }
      );
    });

    // --- Giant GEFILMD word: horizontal scrub drift ---
    gsap.fromTo(
      ".camera__giant",
      { xPercent: -62, yPercent: -50 },
      {
        xPercent: -38,
        yPercent: -50,
        ease: "none",
        scrollTrigger: {
          trigger: ".camera",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6
        }
      }
    );

    // --- Slot title lines ---
    gsap.utils.toArray(".slot .line__inner").forEach(function (el, i) {
      gsap.to(el, {
        y: 0,
        duration: 0.9,
        delay: i * 0.1,
        scrollTrigger: { trigger: ".slot", start: "top 78%" }
      });
    });

    // --- Section titles: subtle rise ---
    gsap.utils.toArray(".section__title").forEach(function (el) {
      gsap.fromTo(
        el,
        { y: 40 },
        { y: 0, duration: 0.9, scrollTrigger: { trigger: el, start: "top 90%" } }
      );
    });

    clearTimeout(safetyTimer);
    // Even with triggers alive, guarantee the hero actually became visible.
    setTimeout(function () {
      var meta = document.querySelector(".hero .anim-fade");
      if (meta && parseFloat(getComputedStyle(meta).opacity) < 0.5) forceReveal();
    }, 2500);
  } catch (err) {
    forceReveal();
  }
})();
