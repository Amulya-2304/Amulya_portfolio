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

/* ------------------------------
   NOTES: Daily + Weekly (localStorage)
------------------------------ */
(function () {
  const STORAGE_KEY = "amulya_notes_v1";

  const tabs = document.querySelectorAll(".notes-tab");
  const panes = document.querySelectorAll(".notes-pane");

  const form = document.getElementById("dailyForm");
  const dailyDate = document.getElementById("dailyDate");
  const dailyTitle = document.getElementById("dailyTitle");
  const dailyText = document.getElementById("dailyText");
  const dailyList = document.getElementById("dailyList");
  const weeklyList = document.getElementById("weeklyList");
  const statusEl = document.getElementById("notesStatus");
  const clearBtn = document.getElementById("clearAllUpdates");

  if (!form || !dailyList || !weeklyList) return;

  // Default date = today
  const todayISO = new Date().toISOString().slice(0, 10);
  dailyDate.value = todayISO;

  function loadNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveNotes(notes) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function renderDaily(notes) {
    if (notes.length === 0) {
      dailyList.innerHTML = `<div class="notes-tip">No updates yet. Add your first update above.</div>`;
      return;
    }

    dailyList.innerHTML = notes
      .slice()
      .sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id))
      .map((n) => {
        return `
          <a class="note-card" href="javascript:void(0)" aria-label="Daily update">
            <div class="note-meta">${escapeHtml(n.date)}</div>
            <div class="note-title">${escapeHtml(n.title)}</div>
            <div class="note-text">${escapeHtml(n.text)}</div>
          </a>
        `;
      })
      .join("");
  }

  // Week key: YYYY-WW (ISO week)
  function getISOWeekKey(dateStr) {
    const d = new Date(dateStr + "T00:00:00");
    const dayNum = (d.getUTCDay() + 6) % 7; // Mon=0..Sun=6
    d.setUTCDate(d.getUTCDate() - dayNum + 3); // to Thursday
    const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
    const diff = d - firstThursday;
    const week = 1 + Math.round(diff / (7 * 24 * 3600 * 1000));
    const year = d.getUTCFullYear();
    return `${year}-W${String(week).padStart(2, "0")}`;
  }

  function renderWeekly(notes) {
    if (notes.length === 0) {
      weeklyList.innerHTML = `<div class="notes-tip">Weekly notes will appear after you add daily updates.</div>`;
      return;
    }

    const groups = new Map();
    for (const n of notes) {
      const key = getISOWeekKey(n.date);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(n);
    }

    const sortedKeys = Array.from(groups.keys()).sort().reverse();

    weeklyList.innerHTML = sortedKeys
      .map((key) => {
        const items = groups
          .get(key)
          .slice()
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((n) => `<li><strong>${escapeHtml(n.title)}:</strong> ${escapeHtml(n.text)}</li>`)
          .join("");

        return `
          <div class="note-card" style="cursor:default;">
            <div class="note-meta">${escapeHtml(key)} • Auto summary</div>
            <div class="note-title">Weekly highlights</div>
            <div class="note-text">
              <ul style="margin:10px 0 0; padding-left:18px; color: var(--gold);">
                ${items}
              </ul>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function setStatus(msg) {
    statusEl.textContent = msg || "";
    if (!msg) return;
    setTimeout(() => (statusEl.textContent = ""), 1800);
  }

  function refresh() {
    const notes = loadNotes();
    renderDaily(notes);
    renderWeekly(notes);
  }

  // Save daily update
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const date = dailyDate.value || todayISO;
    const title = (dailyTitle.value || "").trim();
    const text = (dailyText.value || "").trim();

    if (!title || !text) {
      setStatus("Please add a title and update text.");
      return;
    }

    const notes = loadNotes();
    notes.push({
      id: String(Date.now()),
      date,
      title,
      text,
    });

    saveNotes(notes);
    dailyTitle.value = "";
    dailyText.value = "";
    dailyDate.value = todayISO;

    setStatus("Saved ✅");
    refresh();
  });

  // Clear all
  clearBtn?.addEventListener("click", () => {
    const ok = confirm("Clear all saved updates from this browser?");
    if (!ok) return;
    localStorage.removeItem(STORAGE_KEY);
    setStatus("Cleared.");
    refresh();
  });

  // Tabs
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;

      tabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });

      panes.forEach((p) => p.classList.toggle("active", p.dataset.pane === tab));
    });
  });

  refresh();
})();