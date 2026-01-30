
const WEATHER_API_KEY = "8c67b96b8f12263bb315a296e8650b6d";
const UNSPLASH_KEY = "D5971_N8UnhHjmTl78jZl_MZZ5BV75TMH2A8ffc7oRY";


// ================= DOM =================
const cityEl = document.getElementById("city");
const tempEl = document.getElementById("temp");
const descEl = document.getElementById("desc");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const forecastEl = document.getElementById("forecast");
const citiesEl = document.getElementById("cities");
const addCityBtn = document.getElementById("addCity");
const searchInput = document.getElementById("search");

// ================= API URLS =================
const weatherAPI = city =>
  `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    city
  )}&units=metric&appid=${WEATHER_API_KEY}`;

const forecastAPI = city =>
  `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
    city
  )}&units=metric&appid=${WEATHER_API_KEY}`;

const unsplashAPI = city =>
  `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
    city + " city landscape"
  )}&orientation=landscape&content_filter=high&per_page=1&client_id=${UNSPLASH_KEY}`;

// ================= WEATHER =================
async function getWeather(city) {
  try {
    showLoading();

    const res = await fetch(weatherAPI(city));
    const data = await res.json();

    if (data.cod !== 200) {
      showError("City not found");
      return;
    }

    cityEl.innerText = data.name;
    tempEl.innerText = Math.round(data.main.temp) + "°C";
    descEl.innerText = data.weather[0].description;
    humidityEl.innerText = data.main.humidity;
    windEl.innerText = (data.wind.speed * 3.6).toFixed(1);

    getForecast(city);
    setCityBackground(city);

  } catch {
    showError("Network error");
  }
}

// ================= FORECAST =================
async function getForecast(city) {
  const res = await fetch(forecastAPI(city));
  const data = await res.json();

  forecastEl.innerHTML = "";

  data.list.slice(0, 8).forEach(item => {
    const div = document.createElement("div");
    div.innerHTML = `
      <p>${item.dt_txt.slice(11, 16)}</p>
      <p>${Math.round(item.main.temp)}°C</p>
    `;
    forecastEl.appendChild(div);
  });
}

// ================= IMAGE ENGINE =================
async function setCityBackground(city) {

  // -------- 1️⃣ WIKIMEDIA (BEST FOR SMALL CITIES) --------
  try {
    const wikiURL = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      city + " city"
    )}&gsrlimit=1&prop=imageinfo&iiprop=url&format=json&origin=*`;

    const wikiRes = await fetch(wikiURL);
    const wikiData = await wikiRes.json();

    if (wikiData.query && wikiData.query.pages) {
      const page = Object.values(wikiData.query.pages)[0];
      if (page.imageinfo && page.imageinfo[0].url) {
        applyBackground(page.imageinfo[0].url);
        return;
      }
    }
  } catch {}

  // -------- 2️⃣ UNSPLASH (HD, LANDSCAPE) --------
  try {
    const unRes = await fetch(unsplashAPI(city));
    const unData = await unRes.json();

    if (unData.results && unData.results.length > 0) {
      applyBackground(unData.results[0].urls.full);
      return;
    }
  } catch {}

  // -------- 3️⃣ FINAL FALLBACK --------
  applyBackground(
    "https://upload.wikimedia.org/wikipedia/commons/d/d6/India_Gate_in_New_Delhi_03-2016.jpg"
  );
}

// ================= APPLY BACKGROUND =================
function applyBackground(url) {
  document.body.style.backgroundImage = `url(${url})`;
  document.body.style.backgroundSize = "cover";        // no zoom
  document.body.style.backgroundPosition = "center";   // no crop
  document.body.style.backgroundRepeat = "no-repeat";
}

// ================= ADD CITY =================
addCityBtn.addEventListener("click", () => {
  const city = prompt("Enter city name:");
  if (!city) return;

  const div = document.createElement("div");
  div.className = "city-card";
  div.dataset.city = city;
  div.innerText = city;

  citiesEl.appendChild(div);
});

// ================= CLICK CITY =================
citiesEl.addEventListener("click", e => {
  if (e.target.classList.contains("city-card")) {
    getWeather(e.target.dataset.city);
  }
});

// ================= SEARCH =================
let timer;
searchInput.addEventListener("input", e => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const city = e.target.value.trim();
    if (city.length > 2) getWeather(city);
  }, 600);
});

// ================= UI HELPERS =================
function showLoading() {
  cityEl.innerText = "Loading...";
  tempEl.innerText = "--°C";
  descEl.innerText = "";
  humidityEl.innerText = "--";
  windEl.innerText = "--";
  forecastEl.innerHTML = "";
}

function showError(msg) {
  cityEl.innerText = "Error";
  tempEl.innerText = "--°C";
  descEl.innerText = msg;
  humidityEl.innerText = "--";
  windEl.innerText = "--";
  forecastEl.innerHTML = "";
}

// ================= INIT =================
getWeather("Delhi");
