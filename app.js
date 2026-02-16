const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const READ_ACCESS_TOKEN = import.meta.env.VITE_TMDB_READ_ACCESS_TOKEN;
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";
const FALLBACK_POSTER = "https://via.placeholder.com/500x750?text=No+Poster";

const STORAGE_KEYS = {
  genres: "moviematch:selectedGenres",
  wishlist: "moviematch:wishlist",
  ratings: "moviematch:ratings"
};

const state = {
  allMovies: [],
  selectedGenres: new Set(loadArray(STORAGE_KEYS.genres)),
  wishlist: new Set(loadArray(STORAGE_KEYS.wishlist)),
  ratings: loadObject(STORAGE_KEYS.ratings),
  genreMap: new Map(),
  searchQuery: ""
};

const el = {
  onboarding: document.getElementById("onboarding"),
  dashboard: document.getElementById("dashboard"),
  searchInput: document.getElementById("searchInput"),
  genreList: document.getElementById("genreList"),
  proceedBtn: document.getElementById("proceedBtn"),
  suggestionsGrid: document.getElementById("suggestionsGrid"),
  allMoviesGrid: document.getElementById("allMoviesGrid"),
  wishlistList: document.getElementById("wishlistList"),
  ratingHistoryList: document.getElementById("ratingHistoryList"),
  movieCardTemplate: document.getElementById("movieCardTemplate")
};

init().catch((error) => {
  console.error(error);
  el.onboarding.innerHTML = `<h2>TMDB Connection Error</h2><p>${escapeHtml(error.message)}</p><p>Use a valid key in <code>.env</code> as <code>VITE_TMDB_API_KEY</code> or <code>VITE_TMDB_READ_ACCESS_TOKEN</code>, then restart dev server.</p>`;
});

async function init() {
  await loadGenres();
  renderGenreOnboarding();
  bindEvents();

  if (state.selectedGenres.size >= 3) {
    showDashboard();
  }

  await loadMovies();
  renderAll();
}

async function loadGenres() {
  const url = "https://api.themoviedb.org/3/genre/movie/list?language=en-US";
  const data = await fetchJson(url);
  data.genres.forEach((g) => state.genreMap.set(g.id, g.name));
}

async function loadMovies() {
  const pages = [1, 2, 3];
  const results = await Promise.all(
    pages.map((page) => {
      const url = `https://api.themoviedb.org/3/discover/movie?language=en-US&sort_by=popularity.desc&vote_count.gte=200&page=${page}`;
      return fetchJson(url);
    })
  );

  const flattened = results.flatMap((r) => r.results);
  state.allMovies = flattened.slice(0, 50).map((movie) => {
    const primaryGenre = movie.genre_ids?.[0];
    const platformPool = ["Netflix", "Prime Video", "Disney+", "HBO Max", "Hulu", "Apple TV+"];

    return {
      id: movie.id,
      title: movie.title,
      genre: state.genreMap.get(primaryGenre) || "Mixed",
      producer: "TMDB Studio Data",
      ott: platformPool[movie.id % platformPool.length],
      duration: `${90 + (movie.id % 61)} min`,
      poster: movie.poster_path ? `${IMAGE_BASE}${movie.poster_path}` : FALLBACK_POSTER,
      genreIds: movie.genre_ids || []
    };
  });
}

function renderGenreOnboarding() {
  const genreEntries = [...state.genreMap.entries()];
  el.genreList.innerHTML = "";

  genreEntries.forEach(([id, name]) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `genre-chip ${state.selectedGenres.has(String(id)) ? "active" : ""}`;
    chip.textContent = name;
    chip.dataset.id = String(id);
    el.genreList.appendChild(chip);
  });

  syncProceedState();
}

function bindEvents() {
  el.searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value.trim().toLowerCase();
    renderAll();
  });

  el.genreList.addEventListener("click", (e) => {
    const chip = e.target.closest(".genre-chip");
    if (!chip) return;

    const genreId = chip.dataset.id;
    if (state.selectedGenres.has(genreId)) {
      state.selectedGenres.delete(genreId);
      chip.classList.remove("active");
    } else {
      state.selectedGenres.add(genreId);
      chip.classList.add("active");
    }

    persistArray(STORAGE_KEYS.genres, [...state.selectedGenres]);
    syncProceedState();
  });

  el.proceedBtn.addEventListener("click", () => {
    if (state.selectedGenres.size < 3) return;
    showDashboard();
    renderAll();
  });
}

function showDashboard() {
  el.onboarding.classList.add("hidden");
  el.dashboard.classList.remove("hidden");
}

function syncProceedState() {
  el.proceedBtn.disabled = state.selectedGenres.size < 3;
  el.proceedBtn.textContent =
    state.selectedGenres.size < 3
      ? `Pick ${3 - state.selectedGenres.size} more genre(s)`
      : "Continue to Dashboard";
}

function renderAll() {
  const filteredAll = applySearchFilter(state.allMovies);
  renderMovies(filteredAll, el.allMoviesGrid);
  renderSuggestions();
  renderWishlist();
  renderRatingHistory();
}

function renderSuggestions() {
  const chosen = new Set([...state.selectedGenres].map((x) => Number(x)));
  const matches = state.allMovies.filter((m) => m.genreIds.some((id) => chosen.has(id)));
  const filteredSuggestions = applySearchFilter(matches).slice(0, 12);
  renderMovies(filteredSuggestions, el.suggestionsGrid);
}

function applySearchFilter(movies) {
  if (!state.searchQuery) {
    return movies;
  }

  return movies.filter((movie) => {
    const haystack = `${movie.title} ${movie.genre} ${movie.ott}`.toLowerCase();
    return haystack.includes(state.searchQuery);
  });
}

function renderMovies(movies, target) {
  target.innerHTML = "";

  if (!movies.length) {
    target.innerHTML = `<p class="empty">No movies available for this section yet.</p>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  movies.forEach((movie) => fragment.appendChild(buildMovieCard(movie)));
  target.appendChild(fragment);
}

function buildMovieCard(movie) {
  const node = el.movieCardTemplate.content.firstElementChild.cloneNode(true);
  node.dataset.id = movie.id;
  node.id = `movie-${movie.id}`;

  const poster = node.querySelector(".poster");
  poster.src = movie.poster;
  poster.alt = `${movie.title} poster`;

  node.querySelector(".movie-title").textContent = movie.title;
  node.querySelector(".genre").textContent = `Genre: ${movie.genre}`;
  node.querySelector(".producer").textContent = `Producer: ${movie.producer}`;
  node.querySelector(".ott").textContent = `OTT: ${movie.ott}`;
  node.querySelector(".duration").textContent = `Duration: ${movie.duration}`;

  const ratingWrap = node.querySelector(".rating");
  const currentRating = Number(state.ratings[movie.id] || 0);
  for (let value = 1; value <= 5; value += 1) {
    const star = document.createElement("button");
    star.type = "button";
    star.className = `star-btn ${value <= currentRating ? "active" : ""}`;
    star.textContent = "\u2605";
    star.ariaLabel = `${value} star`;
    star.addEventListener("click", () => {
      state.ratings[movie.id] = value;
      persistObject(STORAGE_KEYS.ratings, state.ratings);
      renderAll();
    });
    ratingWrap.appendChild(star);
  }

  const wishlistBtn = node.querySelector(".wishlist-btn");
  const wished = state.wishlist.has(String(movie.id));
  wishlistBtn.classList.toggle("active", wished);
  wishlistBtn.textContent = wished ? "Remove from Wishlist" : "Add to Wishlist";
  wishlistBtn.addEventListener("click", () => {
    if (state.wishlist.has(String(movie.id))) {
      state.wishlist.delete(String(movie.id));
    } else {
      state.wishlist.add(String(movie.id));
    }
    persistArray(STORAGE_KEYS.wishlist, [...state.wishlist]);
    renderAll();
  });

  return node;
}

function renderWishlist() {
  const wishedMovies = state.allMovies.filter((m) => state.wishlist.has(String(m.id)));
  el.wishlistList.innerHTML = "";

  if (!wishedMovies.length) {
    el.wishlistList.innerHTML = `<li class="empty">No wishlist items yet.</li>`;
    return;
  }

  wishedMovies.forEach((movie) => {
    const li = document.createElement("li");
    li.className = "side-item";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = movie.title;
    btn.addEventListener("click", () => {
      const target = document.getElementById(`movie-${movie.id}`);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    li.appendChild(btn);
    el.wishlistList.appendChild(li);
  });
}

function renderRatingHistory() {
  const ratedEntries = Object.entries(state.ratings)
    .filter(([, value]) => Number(value) > 0)
    .sort((a, b) => Number(b[1]) - Number(a[1]));

  el.ratingHistoryList.innerHTML = "";
  if (!ratedEntries.length) {
    el.ratingHistoryList.innerHTML = `<li class="empty">No ratings yet.</li>`;
    return;
  }

  ratedEntries.forEach(([movieId, rating]) => {
    const movie = state.allMovies.find((m) => String(m.id) === String(movieId));
    if (!movie) return;

    const li = document.createElement("li");
    li.className = "side-item";
    li.textContent = `${movie.title} - ${"\u2605".repeat(Number(rating))}`;
    el.ratingHistoryList.appendChild(li);
  });
}

async function fetchJson(baseUrl) {
  const { url, options } = buildTmdbRequest(baseUrl);
  const response = await fetch(url, options);

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const detail = payload?.status_message || payload?.message || `HTTP ${response.status}`;
    throw new Error(`TMDB request failed (${response.status}): ${detail}`);
  }

  return payload;
}

function buildTmdbRequest(baseUrl) {
  if (READ_ACCESS_TOKEN) {
    return {
      url: baseUrl,
      options: {
        headers: {
          Authorization: `Bearer ${READ_ACCESS_TOKEN}`,
          "Content-Type": "application/json;charset=utf-8"
        }
      }
    };
  }

  if (API_KEY) {
    const separator = baseUrl.includes("?") ? "&" : "?";
    return {
      url: `${baseUrl}${separator}api_key=${encodeURIComponent(API_KEY)}`,
      options: {}
    };
  }

  throw new Error("Missing TMDB credentials. Add VITE_TMDB_API_KEY or VITE_TMDB_READ_ACCESS_TOKEN to .env.");
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function loadArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function loadObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

function persistArray(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function persistObject(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
