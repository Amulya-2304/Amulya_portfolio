(() => {
  // ---------- Mobile menu toggle ----------
  const btn = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-nav");

  if (btn && nav) {
    btn.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
      btn.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "Open menu");
      });
    });
  }

  // ---------- Reveal on scroll ----------
  const revealEls = document.querySelectorAll("section, .project-card");
  revealEls.forEach((el) => el.classList.add("reveal"));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  // ---------- Navbar background on scroll ----------
  const navbar = document.querySelector(".navbar");
  const onScroll = () => {
    if (!navbar) return;
    if (window.scrollY > 18) navbar.classList.add("scrolled");
    else navbar.classList.remove("scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Sticky section indicator active ----------
  const sectionIds = ["hero", "about", "skills", "projects", "notes", "contact"];
  const dots = document.querySelectorAll(".section-indicator a");

  const dotObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        dots.forEach((a) =>
          a.classList.toggle("active", a.dataset.section === entry.target.id)
        );
      });
    },
    { threshold: 0.55 }
  );

  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) dotObserver.observe(el);
  });

  // ---------- (1) Navbar active underline ----------
  const navAnchors = document.querySelectorAll(".nav-links a");
  const sections = document.querySelectorAll("main section[id]");

  const navObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navAnchors.forEach((a) => {
          const href = a.getAttribute("href");
          a.classList.toggle("active", href === `#${e.target.id}`);
        });
      });
    },
    { threshold: 0.55 }
  );

  sections.forEach((s) => navObs.observe(s));

  // ---------- (2) Project glow-follow (mouse position) ----------
  const cards = document.querySelectorAll(".project-card");
  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty("--mx", `${x}%`);
      card.style.setProperty("--my", `${y}%`);
    });
  });
})();