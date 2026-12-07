// // ===== RECENT WATCH (SIDEBAR) =====
// function renderRecentSidebar() {
//     const list = document.getElementById("recentList");
//     if (!list) return;
  
//     const items = lsGet("recent").slice(0, 3);
  
//     list.innerHTML = items.length
//       ? items
//           .map((m) => {
//             const year = m.release_date ? m.release_date.slice(0, 4) : "—";
//             const poster = m.poster_path
//               ? `<img src="https://image.tmdb.org/t/p/w92${m.poster_path}" alt="" onerror="this.remove()" />`
//               : "";
//             return `
//               <li class="recent-item" data-id="${m.id}" data-type="${m.kind || "movie"}">
//                 <div class="recent-poster">${poster}</div>
//                 <div class="recent-info">
//                   <h5>${escapeHTML(m.title || "")}</h5>
//                   <p>${year}</p>
//                 </div>
//               </li>`;
//           })
//           .join("")
//       : `<li class="recent-empty">Nothing yet.</li>`;
//   }
  
//   document.getElementById("recentList")?.addEventListener("click", (e) => {
//     const item = e.target.closest(".recent-item");
//     if (item) openDetails(item.dataset.id, item.dataset.type);
//   });