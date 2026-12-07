// ===== SIDEBAR =====
function setActiveLink() {
  const viewLinkId = content.classList.contains("show-profile") ? "profileLink"
  : content.classList.contains("show-movies") ? "moviesLink"
  : content.classList.contains("show-series") ? "seriesLink"
  : content.classList.contains("show-trending") ? "trendingLink"
  : content.classList.contains("show-categories") ? "exploreLink"
  : null;

  if (viewLinkId) {
    navLinks.forEach((link) => link.classList.toggle("active", link.id === viewLinkId));
    return;
  }

  const contentTop = content.getBoundingClientRect().top;
  const line = content.clientHeight * 0.35;
  let current = navLinks[0];

  navLinks.forEach((link) => {
    const section = document.getElementById(link.getAttribute("href").slice(1));
    if (section && section.getBoundingClientRect().top - contentTop <= line) {
      current = link;
    }
  });

  navLinks.forEach((link) => link.classList.toggle("active", link === current));
}
content.addEventListener("scroll", setActiveLink, { passive: true });
new MutationObserver(setActiveLink).observe(content, {
  attributes: true,
  attributeFilter: ["class"],
});
