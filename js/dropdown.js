// ===== DROPDOWN =====

function closeAllDropdowns() {
  document.querySelectorAll(".dd.open").forEach((d) => d.classList.remove("open"));
}

function enhanceSelect(select) {
  select.classList.add("is-enhanced");
  const dd = document.createElement("div");
  dd.className = "dd";
  dd.innerHTML = `<button class="dd-btn" type="button"><span class="dd-label"></span><i class="fa-solid fa-chevron-down"></i></button><ul class="dd-menu"></ul>`;
  select.after(dd);

  const label = dd.querySelector(".dd-label");
  const menu = dd.querySelector(".dd-menu");
  menu.innerHTML = [...select.options]
    .map((o) => `<li class="dd-item" data-value="${escapeHTML(o.value)}">${escapeHTML(o.textContent)}</li>`)
    .join("");

  const sync = () => {
    label.textContent = select.selectedOptions[0].textContent;
    menu.querySelectorAll(".dd-item").forEach((li) =>
      li.classList.toggle("is-selected", li.dataset.value === select.value)
    );
  };

  dd.querySelector(".dd-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    const open = !dd.classList.contains("open");
    closeAllDropdowns();
    dd.classList.toggle("open", open);
  });
  menu.addEventListener("click", (e) => {
    const li = e.target.closest(".dd-item");
    if (!li) return;
    select.value = li.dataset.value;
    select.dispatchEvent(new Event("change"));
    sync();
    dd.classList.remove("open");
  });
  sync();
}

document.addEventListener("click", closeAllDropdowns);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAllDropdowns(); });
document.querySelectorAll("select.sort-select").forEach(enhanceSelect);
