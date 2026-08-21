/* JOE Tour Guide & Travel — global interactions */
(function(){
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    /* ---------- Preloader ---------- */
    const pre = document.querySelector(".preloader");
    if (pre){
      window.addEventListener("load", () => {
        setTimeout(() => pre.classList.add("loaded"), 350);
      });
      // fallback in case load already fired
      setTimeout(() => pre.classList.add("loaded"), 2200);
    }

    /* ---------- Footer year ---------- */
    document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

    /* ---------- Nav scroll state ---------- */
    const nav = document.querySelector(".nav");
    const toggleNav = () => {
      if (!nav) return;
      if (window.scrollY > 40) nav.classList.add("solid");
      else nav.classList.remove("solid");
    };
    toggleNav();
    window.addEventListener("scroll", toggleNav, { passive:true });

    /* ---------- Mobile menu ---------- */
    const burger = document.querySelector(".burger");
    const mobileMenu = document.querySelector(".mobile-menu");
    if (burger && mobileMenu){
      burger.addEventListener("click", () => {
        burger.classList.toggle("open");
        mobileMenu.classList.toggle("open");
        document.body.style.overflow = mobileMenu.classList.contains("open") ? "hidden" : "";
      });
      mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
        burger.classList.remove("open");
        mobileMenu.classList.remove("open");
        document.body.style.overflow = "";
      }));
    }

    /* ---------- Active nav link ---------- */
    const here = (location.pathname.split("/").pop() || "index.html");
    document.querySelectorAll(".nav-links a, .mobile-menu a").forEach(a => {
      const target = a.getAttribute("href");
      if (target === here || (here === "" && target === "index.html")) a.classList.add("active");
    });

    /* ---------- Scroll reveal (IntersectionObserver) ---------- */
    const revealEls = document.querySelectorAll(".reveal, .reveal-left, .reveal-right, .reveal-scale");
    if ("IntersectionObserver" in window){
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting){
            const delay = entry.target.dataset.delay || 0;
            setTimeout(() => entry.target.classList.add("in-view"), delay);
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.16, rootMargin: "0px 0px -60px 0px" });
      revealEls.forEach((el, i) => {
        if (!el.dataset.delay && el.closest(".stagger")) el.dataset.delay = (i % 8) * 90;
        io.observe(el);
      });
    } else {
      revealEls.forEach(el => el.classList.add("in-view"));
    }

    /* ---------- Counters ---------- */
    const counters = document.querySelectorAll("[data-count]");
    if (counters.length && "IntersectionObserver" in window){
      const co = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          const suffix = el.dataset.suffix || "";
          const duration = 1400;
          const start = performance.now();
          const step = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.floor(eased * target) + suffix;
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = target + suffix;
          };
          requestAnimationFrame(step);
          co.unobserve(el);
        });
      }, { threshold: 0.6 });
      counters.forEach(el => co.observe(el));
    }

    /* ---------- Lightbox gallery ---------- */
    const lightbox = document.querySelector(".lightbox");
    if (lightbox){
      const lbImg = lightbox.querySelector("img");
      document.querySelectorAll(".gallery-item img").forEach(img => {
        img.addEventListener("click", () => {
          lbImg.src = img.src;
          lbImg.alt = img.alt;
          lightbox.classList.add("open");
          document.body.style.overflow = "hidden";
        });
      });
      const closeLb = () => { lightbox.classList.remove("open"); document.body.style.overflow = ""; };
      lightbox.querySelector(".lightbox-close").addEventListener("click", closeLb);
      lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLb(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });
    }

    /* ---------- Back to top ---------- */
    const toTop = document.querySelector(".to-top");
    if (toTop){
      window.addEventListener("scroll", () => {
        toTop.classList.toggle("show", window.scrollY > 700);
      }, { passive:true });
      toTop.addEventListener("click", () => window.scrollTo({ top:0, behavior:"smooth" }));
    }

    /* ---------- Card tilt (subtle) for image/journey/dest cards ---------- */
    const tiltTargets = document.querySelectorAll(".journey-card, .dest-card, .program-media, .trainer-photo");
    tiltTargets.forEach(card => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });

    /* ---------- Toast helper (exposed globally) ---------- */
    window.showToast = function(message, icon){
      let toast = document.querySelector(".toast");
      if (!toast){
        toast = document.createElement("div");
        toast.className = "toast";
        document.body.appendChild(toast);
      }
      toast.innerHTML = (icon || `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>`) + `<span>${message}</span>`;
      toast.classList.add("show");
      clearTimeout(toast._t);
      toast._t = setTimeout(() => toast.classList.remove("show"), 3200);
    };

  });
})();
