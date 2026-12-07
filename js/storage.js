// ===== STORAGE =====
const lsGet = (k) => JSON.parse(localStorage.getItem(k) || "[]");
const lsSet = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const slim = (m) => ({
  id: m.id, title: m.title, poster_path: m.poster_path,
  release_date: m.release_date, vote_average: m.vote_average,
  kind: m.kind || "movie",
});

function inWatchlist(id, kind = "movie") {
  return lsGet("watchlist").some((f) => f.id === id && f.kind === kind);
}
function toggleWatchlist(m) {
  const kind = m.kind || "movie";
  let list = lsGet("watchlist");
  list = inWatchlist(m.id, kind)
    ? list.filter((f) => !(f.id === m.id && f.kind === kind))
    : [...list, slim(m)];
  lsSet("watchlist", list);
}
function watchBtnHTML(id, kind) {
  return inWatchlist(id, kind)
    ? `<i class="fa-solid fa-bookmark"></i> In Watchlist`
    : `<i class="fa-regular fa-bookmark"></i> Add to Watchlist`;
}
function addRecent(m) {
  const kind = m.kind || "movie";
  const list = lsGet("recent").filter((r) => !(r.id === m.id && r.kind === kind));
  list.unshift(slim(m));
  lsSet("recent", list.slice(0, 12));
}
