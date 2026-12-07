// ===== SEARCH =====
let searchTimer;
let searchRequestId = 0;

function openSearch() {
  searchOverlay.classList.add("active");
  searchInput.focus();
}

function closeSearchOverlay() {
  searchOverlay.classList.remove("active");
  searchInput.value = "";
  searchResults.innerHTML = "";
  searchHint.style.display = "";
  clearTimeout(searchTimer);
  searchRequestId++;
}

searchButton.addEventListener("click", openSearch);
closeSearch.addEventListener("click", closeSearchOverlay);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSearchOverlay();
  if (event.key === "Escape") { closeSearchOverlay(); closeDetails(); }
});
