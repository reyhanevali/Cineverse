// ===== HELPERS =====

function bindArrows(list, prev, next) {
  const update = () => {
    const max = list.scrollWidth - list.clientWidth;
    prev.disabled = list.scrollLeft <= 1;
    next.disabled = list.scrollLeft >= max - 1;
  };
  prev.addEventListener("click", () => list.scrollBy({ left: -(list.clientWidth + 10), behavior: "smooth" }));
  next.addEventListener("click", () => list.scrollBy({ left: list.clientWidth + 10, behavior: "smooth" }));
  list.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  return update;
}
function chipsHTML(items, active) {
  return items
    .map((g) => `<button class="genre-chip ${String(g.id) === active ? "active" : ""}" data-id="${g.id}">${escapeHTML(g.name)}</button>`)
    .join("");
}
function moreCellHTML(id) {
  return `<div class="more-cell"><button class="more-btn" id="${id}" type="button"><i class="fa-solid fa-ellipsis"></i> more</button></div>`;
}
