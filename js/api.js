// ===== API =====
const API_KEY = "1daaad8eab90ce9830cb993114bb34f5";
const BASES = ["https://api.themoviedb.org/3", "https://api.tmdb.org/3"];
const IMG_URL = "https://image.tmdb.org/t/p/w500";
const BACKDROP_URL = "https://image.tmdb.org/t/p/w1280";

async function tmdb(path, params = {}) {
  const query = new URLSearchParams({
    api_key: API_KEY,
    language: "en-US",
    ...params,
  });

  for (const base of BASES) {
    try {
      const res = await fetch(`${base}${path}?${query}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn(`${base} failed:`, err.message);
    }
  }
  throw new Error("All TMDB endpoints failed");
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
