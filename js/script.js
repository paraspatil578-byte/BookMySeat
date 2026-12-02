// ===== TMDB settings =====
// 1. Create a free account at https://www.themoviedb.org
// 2. Go to Settings > API and copy your "API Key (v3 auth)"
// 3. Paste it below
const TMDB_API_KEY = "ba7efd5988c26a41cf035fd86c0a8bb4";
const TMDB_BASE = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const hasKey = TMDB_API_KEY && TMDB_API_KEY !== "PASTE_YOUR_API_KEY_HERE";

// Sample movies (used if the API key is missing or the internet fails)
const fallbackMovies = [
  { id: "local1",  title: "Space Odyssey",   genre: "Sci-Fi",    language: "English", rating: "8.4", price: 250, poster: "images/poster1.jpg",  overview: "A crew travels beyond the solar system to find a new home for humanity.", showtimes: ["10:00 AM", "1:30 PM", "6:00 PM", "9:30 PM"] },
  { id: "local2",  title: "Mumbai Nights",   genre: "Drama",     language: "Hindi",   rating: "7.9", price: 200, poster: "images/poster2.jpg",  overview: "Three friends chase their dreams in the city that never sleeps.", showtimes: ["11:00 AM", "2:30 PM", "7:00 PM"] },
  { id: "local3",  title: "Laugh Riot",      genre: "Comedy",    language: "Hindi",   rating: "7.2", price: 180, poster: "images/poster3.jpg",  overview: "A harmless prank turns into a week of total chaos.", showtimes: ["10:30 AM", "4:00 PM", "8:30 PM"] },
  { id: "local4",  title: "Dark Alley",      genre: "Thriller",  language: "English", rating: "8.1", price: 220, poster: "images/poster4.jpg",  overview: "A detective follows a trail of clues through the city's darkest streets.", showtimes: ["12:00 PM", "3:30 PM", "9:00 PM"] },
  { id: "local5",  title: "Rising Warrior",  genre: "Action",    language: "Hindi",   rating: "7.6", price: 230, poster: "images/poster5.jpg",  overview: "A young fighter rises to defend his village against a powerful army.", showtimes: ["10:00 AM", "1:00 PM", "4:30 PM", "8:00 PM"] },
  { id: "local6",  title: "Love in Paris",   genre: "Romance",   language: "English", rating: "7.4", price: 210, poster: "images/poster6.jpg",  overview: "Two strangers meet by chance on a spring evening in Paris.", showtimes: ["11:30 AM", "3:00 PM", "7:30 PM"] },
  { id: "local7",  title: "The Haunted Manor", genre: "Horror",  language: "English", rating: "6.9", price: 200, poster: "images/poster7.jpg",  overview: "A family moves into an old manor that is not as empty as it seems.", showtimes: ["1:00 PM", "6:30 PM", "10:00 PM"] },
  { id: "local8",  title: "Toon Adventure",  genre: "Animation", language: "English", rating: "8.0", price: 160, poster: "images/poster8.jpg",  overview: "A group of colourful friends sets off on a journey to save their town.", showtimes: ["10:00 AM", "12:30 PM", "3:00 PM", "5:30 PM"] },
  { id: "local9",  title: "Desi Wedding",    genre: "Comedy",    language: "Hindi",   rating: "7.7", price: 190, poster: "images/poster9.jpg",  overview: "Two big families, one wedding, and a lot of drama.", showtimes: ["11:00 AM", "2:00 PM", "6:00 PM", "9:00 PM"] },
  { id: "local10", title: "Last Mission",    genre: "Action",    language: "English", rating: "8.3", price: 260, poster: "images/poster10.jpg", overview: "One final mission, one impossible target, and a ticking clock.", showtimes: ["10:30 AM", "2:00 PM", "6:30 PM", "10:00 PM"] },
  { id: "local11", title: "Mystery of the Lake", genre: "Mystery", language: "Hindi", rating: "7.5", price: 200, poster: "images/poster11.jpg", overview: "A missing boat and a silent lake hide a secret from the past.", showtimes: ["12:30 PM", "4:00 PM", "8:30 PM"] },
  { id: "local12", title: "Galaxy Guardians", genre: "Sci-Fi",   language: "English", rating: "8.6", price: 280, poster: "images/poster12.jpg", overview: "Five unlikely heroes team up to protect the galaxy.", showtimes: ["9:30 AM", "1:00 PM", "5:00 PM", "9:00 PM"] }
];

// ===== Helpers to convert TMDB data into our movie format =====
const GENRES = { 28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime", 99: "Documentary",
  18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music", 9648: "Mystery",
  10749: "Romance", 878: "Sci-Fi", 10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western" };
const LANGUAGES = { en: "English", hi: "Hindi", mr: "Marathi", ta: "Tamil", te: "Telugu", ml: "Malayalam",
  kn: "Kannada", bn: "Bengali", pa: "Punjabi", ja: "Japanese", ko: "Korean", fr: "French", es: "Spanish" };
const SHOWTIME_SETS = [
  ["10:00 AM", "1:30 PM", "6:00 PM", "9:30 PM"],
  ["11:00 AM", "2:30 PM", "7:00 PM"],
  ["10:30 AM", "4:00 PM", "8:30 PM"],
  ["12:00 PM", "3:30 PM", "9:00 PM"]
];
const PRICES = [180, 200, 220, 250];

// Works for both list items (genre_ids) and detail responses (genres)
function toMovie(m) {
  let genre = "Movie";
  if (m.genres && m.genres.length) genre = m.genres[0].name;
  else if (m.genre_ids && m.genre_ids.length) genre = GENRES[m.genre_ids[0]] || "Movie";
  return {
    id: String(m.id),
    title: m.title,
    genre: genre,
    language: LANGUAGES[m.original_language] || (m.original_language || "").toUpperCase(),
    rating: (m.vote_average || 0).toFixed(1),
    price: PRICES[m.id % 4],
    poster: m.poster_path ? IMG_BASE + m.poster_path
                          : "https://placehold.co/300x450/222/fff?text=" + encodeURIComponent(m.title),
    overview: m.overview || "No description available.",
    showtimes: SHOWTIME_SETS[m.id % 4]
  };
}

// Get the list for the home page
async function getMovies() {
  if (!hasKey) return { list: fallbackMovies, live: false };
  try {
    const res = await fetch(`${TMDB_BASE}/movie/now_playing?api_key=${TMDB_API_KEY}&language=en-US&region=IN&page=1`);
    if (!res.ok) throw new Error("API error " + res.status);
    const data = await res.json();
    const list = data.results.filter(m => m.poster_path).slice(0, 12).map(toMovie);
    if (list.length === 0) throw new Error("No movies returned");
    return { list: list, live: true };
  } catch (e) {
    console.error("TMDB failed, using sample movies:", e);
    return { list: fallbackMovies, live: false };
  }
}

// Get one movie for the details page
async function getMovieById(id) {
  if (!id) return null;
  if (id.startsWith("local")) return fallbackMovies.find(m => m.id === id) || null;
  if (!hasKey) return null;
  try {
    const res = await fetch(`${TMDB_BASE}/movie/${id}?api_key=${TMDB_API_KEY}&language=en-US`);
    if (!res.ok) throw new Error("API error " + res.status);
    return toMovie(await res.json());
  } catch (e) {
    console.error("Could not load movie:", e);
    return null;
  }
}

// ===== Home page (index.html) =====
const movieList = document.getElementById("movieList");

async function initHomePage() {
  movieList.innerHTML = `<p class="text-secondary">Loading movies...</p>`;
  const { list, live } = await getMovies();
  movieList.innerHTML = "";

  if (!live) {
    const note = document.createElement("div");
    note.className = "col-12";
    note.innerHTML = `<div class="alert alert-warning py-2 small mb-0">
      Showing sample movies. Add your TMDB API key in <code>js/script.js</code> to load live movies.</div>`;
    movieList.appendChild(note);
  }

  list.forEach(m => {
    const col = document.createElement("div");
    col.className = "col-sm-6 col-md-4 col-lg-3";
    col.innerHTML = `
      <div class="card movie-card h-100">
        <img src="${m.poster}" class="card-img-top" alt="${m.title}"
             onerror="this.onerror=null;this.src='https://placehold.co/300x450/222/fff?text=${encodeURIComponent(m.title)}'">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${m.title}</h5>
          <p class="card-text mb-1">${m.genre} | ${m.language}</p>
          <p class="card-text">&#9733; ${m.rating} &nbsp;|&nbsp; &#8377;${m.price}</p>
          <a href="movie.html?id=${m.id}" class="btn btn-danger mt-auto">View &amp; Book</a>
        </div>
      </div>`;
    movieList.appendChild(col);
  });
}
if (movieList) initHomePage();

// ===== Movie details page (movie.html) =====
const mTitle = document.getElementById("mTitle");

async function initMoviePage() {
  const id = new URLSearchParams(window.location.search).get("id");
  const movie = await getMovieById(id);

  if (!movie) {
    document.getElementById("movieDetails").innerHTML =
      `<div class="text-center py-5">
         <h3>Movie not found</h3>
         <a href="index.html" class="btn btn-danger mt-3">Back to Home</a>
       </div>`;
    return;
  }

  document.title = movie.title + " | BookMySeat";
  mTitle.textContent = movie.title;
  document.getElementById("mInfo").textContent = movie.genre + " | " + movie.language;
  document.getElementById("mOverview").textContent = movie.overview;
  document.getElementById("mRating").textContent = movie.rating;
  document.getElementById("mPrice").textContent = movie.price;
  const poster = document.getElementById("mPoster");
  poster.src = movie.poster;
  poster.alt = movie.title;
  poster.onerror = () => {
    poster.onerror = null;
    poster.src = "https://placehold.co/300x450/222/fff?text=" + encodeURIComponent(movie.title);
  };

  // Dates: today and the next 4 days
  const dateSelect = document.getElementById("dateSelect");
  for (let i = 0; i < 5; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const label = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    const opt = document.createElement("option");
    opt.value = label;
    opt.textContent = i === 0 ? "Today, " + label : label;
    dateSelect.appendChild(opt);
  }

  // Showtime buttons
  let chosenTime = "";
  const showtimesBox = document.getElementById("showtimes");
  const seatsBtn = document.getElementById("selectSeatsBtn");

  movie.showtimes.forEach(time => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-outline-danger showtime-btn";
    btn.textContent = time;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".showtime-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      chosenTime = time;
      seatsBtn.disabled = false;
      document.getElementById("msg").textContent = "";
    });
    showtimesBox.appendChild(btn);
  });

  // Save the choice and go to seat selection
  seatsBtn.addEventListener("click", () => {
    if (!chosenTime) {
      document.getElementById("msg").textContent = "Please select a showtime.";
      return;
    }
    const draft = {
      movieId: movie.id,
      title: movie.title,
      price: movie.price,
      date: dateSelect.value,
      time: chosenTime
    };
    try {
      localStorage.setItem("bookingDraft", JSON.stringify(draft));
    } catch (e) {
      console.error("Could not save booking", e);
    }
    window.location.href = "booking.html";
  });
}
if (mTitle) initMoviePage();


// ===== Booking page (booking.html) =====
const seatGrid = document.getElementById("seatGrid");

if (seatGrid) {
  // Safe helpers for localStorage
  const load = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch (e) { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (e) { console.error("Could not save", e); }
  };

  const MAX_SEATS = 6;
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const seatsPerRow = 10;

  // Past bookings list
  function renderHistory() {
    const list = document.getElementById("historyList");
    const bookings = load("bookings", []);
    if (bookings.length === 0) {
      list.innerHTML = `<p class="text-secondary">No bookings yet. <a href="index.html#movies" class="text-danger">Browse movies</a></p>`;
      return;
    }
    list.innerHTML = bookings.slice().reverse().map(b => `
      <div class="card bg-white border shadow-sm mb-3">
        <div class="card-body d-flex flex-wrap justify-content-between gap-2">
          <div>
            <h5 class="mb-1">${b.title}</h5>
            <div class="text-secondary small">${b.date} | ${b.time}</div>
            <div>Seats: ${b.seats.join(", ")}</div>
          </div>
          <div class="text-end">
            <div class="small text-secondary">ID: ${b.id}</div>
            <h5 class="text-danger">&#8377;${b.total}</h5>
          </div>
        </div>
      </div>`).join("");
  }
  renderHistory();

  const draft = load("bookingDraft", null);

  if (draft) {
    document.getElementById("seatSection").classList.remove("d-none");
    document.getElementById("bSummary").textContent =
      draft.title + " | " + draft.date + " | " + draft.time;
    document.getElementById("sMovie").textContent = draft.title;
    document.getElementById("sDate").textContent = draft.date;
    document.getElementById("sTime").textContent = draft.time;
    document.getElementById("sPrice").textContent = draft.price;

    // Seats already taken: earlier bookings for the same show + a few pre-booked seats
    const showKey = draft.movieId + "|" + draft.date + "|" + draft.time;
    const booked = new Set();
    load("bookings", []).forEach(b => {
      if (b.showKey === showKey) b.seats.forEach(s => booked.add(s));
    });
    let hash = 0;
    for (const ch of showKey) hash = (hash * 31 + ch.charCodeAt(0)) % 100000;
    rows.forEach((r, ri) => {
      for (let n = 1; n <= seatsPerRow; n++) {
        if ((hash + ri * 7 + n * 13) % 5 === 0) booked.add(r + n);
      }
    });

    // Build the seat grid
    const selected = new Set();
    const seatsText = document.getElementById("sSeats");
    const totalText = document.getElementById("sTotal");
    const confirmBtn = document.getElementById("confirmBtn");
    const msg = document.getElementById("bMsg");

    function updateSummary() {
      const list = [...selected].sort();
      seatsText.textContent = list.length ? list.join(", ") : "None";
      totalText.textContent = list.length * draft.price;
      confirmBtn.disabled = list.length === 0;
    }

    rows.forEach(r => {
      const rowDiv = document.createElement("div");
      rowDiv.className = "seat-row";
      rowDiv.innerHTML = `<span class="row-label">${r}</span>`;
      for (let n = 1; n <= seatsPerRow; n++) {
        const id = r + n;
        const seat = document.createElement("button");
        seat.type = "button";
        seat.className = "seat";
        seat.textContent = n;
        seat.title = id;
        if (booked.has(id)) {
          seat.classList.add("booked");
          seat.disabled = true;
        } else {
          seat.addEventListener("click", () => {
            if (selected.has(id)) {
              selected.delete(id);
              seat.classList.remove("selected");
              msg.textContent = "";
            } else if (selected.size >= MAX_SEATS) {
              msg.textContent = "You can book up to " + MAX_SEATS + " seats at a time.";
              return;
            } else {
              selected.add(id);
              seat.classList.add("selected");
              msg.textContent = "";
            }
            updateSummary();
          });
        }
        rowDiv.appendChild(seat);
        if (n === 5) {
          const gap = document.createElement("span");
          gap.className = "seat-gap";
          rowDiv.appendChild(gap);
        }
      }
      seatGrid.appendChild(rowDiv);
    });

    // Confirm booking
    confirmBtn.addEventListener("click", () => {
      const seats = [...selected].sort();
      if (seats.length === 0) return;
      const booking = {
        id: "BMS" + Date.now().toString().slice(-6),
        showKey: showKey,
        title: draft.title,
        date: draft.date,
        time: draft.time,
        seats: seats,
        total: seats.length * draft.price
      };
      const all = load("bookings", []);
      all.push(booking);
      save("bookings", all);
      try { localStorage.removeItem("bookingDraft"); } catch (e) {}

      document.getElementById("seatSection").classList.add("d-none");
      document.getElementById("successBox").classList.remove("d-none");
      document.getElementById("successText").textContent =
        booking.title + " | " + booking.date + " | " + booking.time +
        " | Seats: " + seats.join(", ") + " | Total: Rs. " + booking.total +
        " | Booking ID: " + booking.id;
      renderHistory();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}