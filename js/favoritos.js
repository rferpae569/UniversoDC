const STORAGE_KEY = "dc_archive_favoritos_v1";

function leerFavoritos() {
     try {
          const raw = localStorage.getItem(STORAGE_KEY);
          const parsed = raw ? JSON.parse(raw) : [];
          return Array.isArray(parsed) ? parsed : [];
     } catch {
          return [];
     }
}

function guardarFavoritos(ids) {
     try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
     } catch {
          // En modo privado estricto o sin espacio podría fallar sin romper la UI
     }
}

document.addEventListener("DOMContentLoaded", () => {
     const cards = Array.from(document.querySelectorAll(".char-card[data-id]"));
     if (cards.length === 0) return;

     const counterEl = document.getElementById("fav-counter");
     const btnAll = document.getElementById("btn-all");
     const btnFavs = document.getElementById("btn-favs");
     const btnClear = document.getElementById("btn-clear");

     let soloFavoritos = false;
     let favoritos = new Set(leerFavoritos());

     function actualizarEstadoVisual() {
          cards.forEach((card) => {
               const id = card.dataset.id;
               const nombre = card.querySelector("h2")?.textContent.trim() || "personaje";
               const btn = card.querySelector(".fav-btn");
               const esFav = favoritos.has(id);

               card.classList.toggle("is-favorite", esFav);

               if (btn) {
                    btn.classList.toggle("is-active", esFav);
                    btn.setAttribute("aria-pressed", String(esFav));
                    btn.setAttribute(
                         "aria-label",
                         esFav ? `Quitar ${nombre} de favoritos` : `Añadir ${nombre} a favoritos`
                    );
                    btn.textContent = esFav ? "♥ Favorito" : "♡ Favorito";
               }

               const ocultar = soloFavoritos && !esFav;
               card.classList.toggle("is-hidden", ocultar);
          });

          if (counterEl) {
               const totalGuardados = favoritos.size;
               const visiblesFavsEnPagina = cards.filter((c) => favoritos.has(c.dataset.id)).length;
               counterEl.textContent = `Favoritos en esta sección: ${visiblesFavsEnPagina} (Total guardados: ${totalGuardados})`;
          }

          if (btnAll && btnFavs) {
               btnAll.classList.toggle("is-active", !soloFavoritos);
               btnFavs.classList.toggle("is-active", soloFavoritos);
          }
     }

     cards.forEach((card) => {
          const btn = card.querySelector(".fav-btn");
          if (!btn) return;

          btn.addEventListener("click", () => {
               const id = card.dataset.id;
               if (favoritos.has(id)) {
                    favoritos.delete(id);
               } else {
                    favoritos.add(id);
               }
               guardarFavoritos(Array.from(favoritos));
               actualizarEstadoVisual();
          });
     });

     btnAll?.addEventListener("click", () => {
          soloFavoritos = false;
          actualizarEstadoVisual();
     });

     btnFavs?.addEventListener("click", () => {
          soloFavoritos = true;
          actualizarEstadoVisual();
     });

     btnClear?.addEventListener("click", () => {
          favoritos.clear();
          guardarFavoritos([]);
          actualizarEstadoVisual();
     });

     actualizarEstadoVisual();
});