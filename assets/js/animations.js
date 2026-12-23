document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // 1. Progressive Scroll Reveal
  const revealElements = document.querySelectorAll("[data-reveal]");
  if (revealElements.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          });
        },
        {
          threshold: 0.1,
          rootMargin: "0px 0px -36px 0px",
        },
      );

      revealElements.forEach((el, index) => {
        el.classList.add("reveal-ready");
        el.style.transitionDelay = `${(index % 3) * 65}ms`;
        observer.observe(el);
      });
    }
  }

  // 2. Cursor-Tracking Spotlight Glow on Cards
  const cards = document.querySelectorAll(".surface-card");
  cards.forEach((card) => {
    card.addEventListener(
      "pointermove",
      (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--spotlight-x", `${x}px`);
        card.style.setProperty("--spotlight-y", `${y}px`);
      },
      { passive: true },
    );
  });

  // 3. Subtle Magnetic Pull on Primary CTA Buttons
  if (!prefersReducedMotion) {
    const magneticButtons = document.querySelectorAll("[data-magnetic]");
    magneticButtons.forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const offsetX = (e.clientX - rect.left - rect.width / 2) * 0.14;
        const offsetY = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px)`;
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // 4. Top Reading Progress Line
  const progressBar = document.getElementById("scroll-progress");
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }
});
