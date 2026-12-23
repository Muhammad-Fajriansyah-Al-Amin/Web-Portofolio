document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("site-header");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const iconOpen = document.getElementById("icon-menu-open");
  const iconClose = document.getElementById("icon-menu-close");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");
  const desktopLinks = document.querySelectorAll("[data-nav-link]");
  const sections = document.querySelectorAll("main section[id]");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyEmailLabel = document.getElementById("copy-email-label");
  const portraitImg = document.getElementById("hero-portrait-img");
  const portraitFallback = document.getElementById("portrait-fallback");

  // 1. Mobile Navigation Drawer Toggle
  function setMobileMenuState(isOpen) {
    if (!mobileMenu || !mobileMenuBtn) return;
    mobileMenu.classList.toggle("hidden", !isOpen);
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    if (iconOpen && iconClose) {
      iconOpen.classList.toggle("hidden", isOpen);
      iconClose.classList.toggle("hidden", !isOpen);
    }
  }

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", () => {
      const currentlyOpen =
        mobileMenuBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuState(!currentlyOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setMobileMenuState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        mobileMenuBtn.getAttribute("aria-expanded") === "true"
      ) {
        setMobileMenuState(false);
        mobileMenuBtn.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        mobileMenuBtn.getAttribute("aria-expanded") === "true" &&
        !mobileMenu.contains(event.target) &&
        !mobileMenuBtn.contains(event.target)
      ) {
        setMobileMenuState(false);
      }
    });
  }

  // 2. Sticky Header Shadow & Active Section Scroll-Spy
  function updateActiveSection() {
    if (header) {
      header.classList.toggle("shadow-lg", window.scrollY > 12);
    }

    const scrollPosition = window.scrollY + 140;
    let currentSectionId = "";

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPosition >= top && scrollPosition < top + height) {
        currentSectionId = section.getAttribute("id") || "";
      }
    });

    desktopLinks.forEach((link) => {
      const href = link.getAttribute("href");
      const isMatch = currentSectionId && href === `#${currentSectionId}`;
      link.classList.toggle("is-active", Boolean(isMatch));
    });

    mobileLinks.forEach((link) => {
      const href = link.getAttribute("href");
      const isMatch = currentSectionId && href === `#${currentSectionId}`;
      link.classList.toggle("is-active", Boolean(isMatch));
    });
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          updateActiveSection();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true },
  );
  updateActiveSection();

  // 3. One-Click Email Copy Helper
  if (copyEmailBtn && copyEmailLabel) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.getAttribute("data-email") || "";
      try {
        await navigator.clipboard.writeText(email);
        copyEmailLabel.textContent = "Copied!";
        copyEmailBtn.classList.add("border-accent-secondary");
        setTimeout(() => {
          copyEmailLabel.textContent = "Copy Email";
          copyEmailBtn.classList.remove("border-accent-secondary");
        }, 2000);
      } catch {
        copyEmailLabel.textContent = email;
      }
    });
  }
});

// 4. Portrait Image Fallback Resolver (supports portrait.jpg, potrait.jpg, portrait.webp, portrait.png)

if (portraitImg) {
  const candidateSources = [
    "./assets/images/portrait.jpg",
    "./assets/images/potrait.jpg",
    "./assets/images/portrait.webp",
    "./assets/images/portrait.png",
  ];
  let candidateIndex = 0;

  portraitImg.addEventListener("error", () => {
    candidateIndex += 1;
    if (candidateIndex < candidateSources.length) {
      portraitImg.src = candidateSources[candidateIndex];
    } else {
      portraitImg.classList.add("hidden");
      if (portraitFallback) portraitFallback.classList.remove("hidden");
    }
  });
}
