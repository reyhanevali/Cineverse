// ===== NAV (sidebar menu + phone back button) =====
const sidebarEl = document.querySelector(".sidebar");
const backdropEl = document.getElementById("backdrop");
const menuBtn = document.getElementById("menuBtn");

/* ---------- sidebar open / close ---------- */
const openSidebar = () => {
  sidebarEl.classList.add("open");
  backdropEl?.classList.add("show");
};
const closeSidebar = () => {
  sidebarEl.classList.remove("open");
  backdropEl?.classList.remove("show");
};

menuBtn?.addEventListener("click", () =>
  sidebarEl.classList.contains("open") ? closeSidebar() : openSidebar()
);
backdropEl?.addEventListener("click", closeSidebar);
navLinks.forEach((l) => l.addEventListener("click", closeSidebar));
document.querySelector(".sidebar-logo").addEventListener("click", closeSidebar);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSidebar(); });
window.addEventListener("resize", () => { if (window.innerWidth > 1024) closeSidebar(); });

/* لینک‌های # نباید آدرس/هیستوری رو تغییر بدن */
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  const id = a.getAttribute("href").slice(1);
  const target = id && document.getElementById(id);
  if (target) target.scrollIntoView({ behavior: "smooth" });
});

/* ---------- phone back button ---------- */
const VIEW_RE = /\bshow-(profile|movies|series|trending|categories)\b/;
const LAYERS = {
  sidebar: { isOpen: () => sidebarEl.classList.contains("open"), close: closeSidebar },
  search: { isOpen: () => searchOverlay.classList.contains("active"), close: closeSearchOverlay },
  details: { isOpen: () => details.classList.contains("open"), close: closeDetails },
  view: {
    isOpen: () => VIEW_RE.test(content.className),
    close: () => { hideProfile(); hideMovies(); hideSeries(); hideTrending(); hideCategories(); },
  },
};

const live = {}; // name -> history id
let navCounter = 0;
history.replaceState({ id: 0 }, "");

function reconcile() {
  // بسته‌شده‌ها
  for (const [name, L] of Object.entries(LAYERS)) {
    if (live[name] != null && !L.isOpen()) {
      const id = live[name];
      delete live[name];
      setTimeout(() => {
        if (history.state?.id === id && !Object.values(live).includes(id)) history.back();
      }, 0);
    }
  }
  // بازشده‌ها
  for (const [name, L] of Object.entries(LAYERS)) {
    if (live[name] == null && L.isOpen()) {
      const cur = history.state?.id || 0;
      const id = ++navCounter;
      if (cur > 0 && !Object.values(live).includes(cur)) history.replaceState({ id }, "");
      else history.pushState({ id }, "");
      live[name] = id;
    }
  }
}

const navObserver = new MutationObserver(reconcile);
[content, searchOverlay, details, sidebarEl].forEach((el) =>
  navObserver.observe(el, { attributes: true, attributeFilter: ["class"] })
);

window.addEventListener("popstate", (e) => {
  const cur = e.state?.id || 0;
  Object.entries(live)
    .filter(([, id]) => id > cur)
    .sort((a, b) => b[1] - a[1])
    .forEach(([name]) => {
      delete live[name];
      LAYERS[name].close();
    });
});