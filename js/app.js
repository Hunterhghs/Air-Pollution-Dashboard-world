// =============================================================================
// Air Pollution Dashboard Pro — Main Application Logic
// =============================================================================

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------
const API_KEY = "YOUR_API_KEY"; // Replace with your OpenWeatherMap API key
const OWM_BASE = "https://api.openweathermap.org";
const GEO_URL = `${OWM_BASE}/geo/1.0/direct`;
const AIR_URL = `${OWM_BASE}/data/2.5/air_pollution`;
const AIR_HISTORY_URL = `${OWM_BASE}/data/2.5/air_pollution/history`;

const isDemoMode = API_KEY === "YOUR_API_KEY";

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
let map;
let markers = [];
let trendChart;
let currentCity = null;
let allCityData = [];
let currentChartMetric = "pm2_5";

// ---------------------------------------------------------------------------
// Initialization
// ---------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  if (isDemoMode) {
    document.getElementById("demoBadge").classList.add("visible");
  }
  initTheme();
  initMap();
  initSearch();
  initChartButtons();
  loadAllCities();
});

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------
function initTheme() {
  const saved = localStorage.getItem("aqd-theme") || "dark";
  setTheme(saved);
  document.getElementById("themeToggle").addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "dark" ? "light" : "dark");
  });
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("aqd-theme", theme);
  document.getElementById("themeIcon").innerHTML = theme === "dark" ? "&#9790;" : "&#9788;";
  // Re-render chart with new theme colors if it exists
  if (trendChart && currentCity) {
    renderTrendChart(currentCity);
  }
}

// ---------------------------------------------------------------------------
// Map
// ---------------------------------------------------------------------------
function initMap() {
  map = L.map("map", {
    center: [20, 0],
    zoom: 2,
    minZoom: 2,
    maxZoom: 12,
    zoomControl: true,
    scrollWheelZoom: true,
  });

  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
    subdomains: "abcd",
    maxZoom: 19,
  }).addTo(map);
}

function addCityMarker(cityData) {
  const level = getAqiLevel(cityData.aqi);
  const size = markerSize(cityData.aqi);

  const icon = L.divIcon({
    className: "",
    html: `<div class="custom-marker" style="width:${size}px;height:${size}px;background:${level.color};">${cityData.aqi}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });

  const marker = L.marker([cityData.lat, cityData.lon], { icon }).addTo(map);

  marker.bindPopup(`
    <div class="popup-city">${cityData.city}</div>
    <span class="popup-aqi" style="background:${level.color};">${level.label} &mdash; AQI ${cityData.aqi}</span>
    <div class="popup-detail">PM2.5: ${cityData.components.pm2_5} &micro;g/m&sup3;</div>
    <div class="popup-detail">PM10: ${cityData.components.pm10} &micro;g/m&sup3;</div>
  `);

  marker.on("click", () => selectCity(cityData));
  markers.push(marker);
}

function markerSize(aqi) {
  if (aqi <= 50) return 26;
  if (aqi <= 100) return 30;
  if (aqi <= 150) return 34;
  if (aqi <= 200) return 38;
  return 42;
}

function clearMarkers() {
  markers.forEach(m => map.removeLayer(m));
  markers = [];
}

// ---------------------------------------------------------------------------
// Data Loading
// ---------------------------------------------------------------------------
async function loadAllCities() {
  if (isDemoMode) {
    allCityData = getAllCitiesSampleData();
  } else {
    // Fetch live data for all cities in parallel (batched to avoid rate limits)
    const batches = chunkArray(CITY_DATABASE, 10);
    allCityData = [];
    for (const batch of batches) {
      const results = await Promise.all(batch.map(city => fetchCityAirData(city)));
      allCityData.push(...results.filter(Boolean));
    }
  }

  clearMarkers();
  allCityData.forEach(d => addCityMarker(d));
  renderTopCities();

  // Select a default city
  const defaultCity = allCityData.find(c => c.city === "New York") || allCityData[0];
  if (defaultCity) selectCity(defaultCity);
}

async function fetchCityAirData(city) {
  try {
    const res = await fetch(`${AIR_URL}?lat=${city.lat}&lon=${city.lon}&appid=${API_KEY}`);
    if (!res.ok) throw new Error("API error");
    const json = await res.json();
    const item = json.list[0];
    const aqi = owmAqiToUsAqi(item.main.aqi);
    return {
      city: city.name,
      country: city.country,
      lat: city.lat,
      lon: city.lon,
      aqi,
      components: {
        pm2_5: item.components.pm2_5,
        pm10: item.components.pm10,
        o3: item.components.o3,
        no2: item.components.no2,
        so2: item.components.so2,
        co: item.components.co,
      },
      timestamp: item.dt * 1000,
    };
  } catch {
    // Fallback to sample data for this city
    return generateSampleData(city);
  }
}

async function fetchHistoricalData(city) {
  if (isDemoMode) {
    return generateHistoricalData(city);
  }
  try {
    const end = Math.floor(Date.now() / 1000);
    const start = end - 5 * 24 * 3600;
    const res = await fetch(`${AIR_HISTORY_URL}?lat=${city.lat}&lon=${city.lon}&start=${start}&end=${end}&appid=${API_KEY}`);
    if (!res.ok) throw new Error("API error");
    const json = await res.json();
    return json.list.map(item => ({
      timestamp: item.dt * 1000,
      pm2_5: item.components.pm2_5,
      pm10: item.components.pm10,
      o3: item.components.o3,
      no2: item.components.no2,
      so2: item.components.so2,
      co: item.components.co,
      aqi: calculateAqiFromPm25(item.components.pm2_5),
    }));
  } catch {
    return generateHistoricalData(city);
  }
}

// ---------------------------------------------------------------------------
// City Selection
// ---------------------------------------------------------------------------
function selectCity(cityData) {
  currentCity = cityData;
  updateHeroCard(cityData);
  updatePollutantCards(cityData);
  showPollutantBreakdown(cityData);
  renderTrendChart(cityData);
  map.flyTo([cityData.lat, cityData.lon], 6, { duration: 1.2 });
}

function updateHeroCard(data) {
  const level = getAqiLevel(data.aqi);
  const hero = document.getElementById("aqiHero");
  hero.style.background = `linear-gradient(135deg, ${level.color}, ${adjustColor(level.color, -30)})`;
  document.getElementById("heroAqiValue").textContent = data.aqi;
  document.getElementById("heroLevel").textContent = level.label;
  document.getElementById("heroCityName").textContent = `${data.city}, ${data.country}`;
  document.getElementById("heroDescription").textContent = level.description;
}

function updatePollutantCards(data) {
  const c = data.components;
  document.getElementById("valPm25").textContent = c.pm2_5;
  document.getElementById("valPm10").textContent = c.pm10;
  document.getElementById("valO3").textContent = c.o3;
  document.getElementById("valNo2").textContent = c.no2;
  document.getElementById("valSo2").textContent = c.so2;
  document.getElementById("valCo").textContent = c.co;
}

function showPollutantBreakdown(data) {
  const section = document.getElementById("pollutantBreakdown");
  section.style.display = "block";
  document.getElementById("breakdownCity").textContent = `${data.city}, ${data.country}`;

  const grid = document.getElementById("pollutantGrid");
  const pollutants = [
    { key: "pm2_5", name: "PM2.5", max: 250, unit: "\u00b5g/m\u00b3", color: "#f44336" },
    { key: "pm10", name: "PM10", max: 400, unit: "\u00b5g/m\u00b3", color: "#ff9800" },
    { key: "o3", name: "O\u2083 Ozone", max: 200, unit: "\u00b5g/m\u00b3", color: "#00bcd4" },
    { key: "no2", name: "NO\u2082", max: 200, unit: "\u00b5g/m\u00b3", color: "#ff5722" },
    { key: "so2", name: "SO\u2082", max: 100, unit: "\u00b5g/m\u00b3", color: "#9c27b0" },
    { key: "co", name: "CO", max: 5000, unit: "\u00b5g/m\u00b3", color: "#607d8b" },
  ];

  grid.innerHTML = pollutants.map(p => {
    const val = data.components[p.key];
    const pct = Math.min((val / p.max) * 100, 100);
    return `
      <div class="pollutant-card">
        <div class="p-name">${p.name}</div>
        <div class="p-value" style="color:${p.color}">${val}</div>
        <div class="p-unit">${p.unit}</div>
        <div class="p-bar"><div class="p-bar-fill" style="width:${pct}%;background:${p.color};"></div></div>
      </div>`;
  }).join("");
}

// ---------------------------------------------------------------------------
// Top Polluted Cities
// ---------------------------------------------------------------------------
function renderTopCities() {
  const sorted = [...allCityData].sort((a, b) => b.aqi - a.aqi).slice(0, 15);
  const list = document.getElementById("topCitiesList");
  list.innerHTML = sorted.map((city, i) => {
    const level = getAqiLevel(city.aqi);
    return `
      <div class="city-row" data-city="${city.city}" onclick="onCityRowClick('${city.city}')">
        <div class="city-rank" style="background:${level.color};">${i + 1}</div>
        <div class="city-info">
          <div class="name">${city.city}</div>
          <div class="country-tag">${city.country}</div>
        </div>
        <span class="aqi-badge" style="background:${level.color};color:${level.textColor};">${level.label}</span>
        <span class="aqi-value">${city.aqi}</span>
      </div>`;
  }).join("");
}

function onCityRowClick(cityName) {
  const city = allCityData.find(c => c.city === cityName);
  if (city) selectCity(city);
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------
function initSearch() {
  const input = document.getElementById("searchInput");
  const sugBox = document.getElementById("searchSuggestions");
  const btn = document.getElementById("searchBtn");

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 1) {
      sugBox.classList.remove("active");
      return;
    }
    const matches = CITY_DATABASE.filter(c =>
      c.name.toLowerCase().includes(q)
    ).slice(0, 8);

    if (matches.length === 0) {
      sugBox.classList.remove("active");
      return;
    }

    sugBox.innerHTML = matches.map(c =>
      `<div class="suggestion-item" data-name="${c.name}">
        <span>${highlightMatch(c.name, q)}</span>
        <span class="country">${c.country}</span>
      </div>`
    ).join("");
    sugBox.classList.add("active");

    sugBox.querySelectorAll(".suggestion-item").forEach(el => {
      el.addEventListener("click", () => {
        input.value = el.dataset.name;
        sugBox.classList.remove("active");
        searchCity(el.dataset.name);
      });
    });
  });

  input.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      sugBox.classList.remove("active");
      searchCity(input.value.trim());
    }
    if (e.key === "Escape") {
      sugBox.classList.remove("active");
    }
  });

  btn.addEventListener("click", () => {
    sugBox.classList.remove("active");
    searchCity(input.value.trim());
  });

  document.addEventListener("click", e => {
    if (!e.target.closest(".search-wrapper")) {
      sugBox.classList.remove("active");
    }
  });
}

function highlightMatch(text, query) {
  const idx = text.toLowerCase().indexOf(query);
  if (idx === -1) return text;
  return text.substring(0, idx) +
    `<strong>${text.substring(idx, idx + query.length)}</strong>` +
    text.substring(idx + query.length);
}

async function searchCity(name) {
  if (!name) return;

  // Check local database first
  let city = CITY_DATABASE.find(c => c.name.toLowerCase() === name.toLowerCase());

  if (!city && !isDemoMode) {
    // Try geocoding API
    try {
      const res = await fetch(`${GEO_URL}?q=${encodeURIComponent(name)}&limit=1&appid=${API_KEY}`);
      const json = await res.json();
      if (json.length > 0) {
        city = { name: json[0].name, country: json[0].country, lat: json[0].lat, lon: json[0].lon };
      }
    } catch { /* fall through */ }
  }

  if (!city) {
    // Fuzzy match
    city = CITY_DATABASE.find(c => c.name.toLowerCase().includes(name.toLowerCase()));
  }

  if (!city) {
    alert(`City "${name}" not found. Try another city from the suggestions.`);
    return;
  }

  // Check if we already have data
  let cityData = allCityData.find(c => c.city === city.name);
  if (!cityData) {
    cityData = isDemoMode ? generateSampleData(city) : await fetchCityAirData(city);
    allCityData.push(cityData);
    addCityMarker(cityData);
  }

  selectCity(cityData);
}

// ---------------------------------------------------------------------------
// Trend Chart
// ---------------------------------------------------------------------------
function initChartButtons() {
  document.querySelectorAll(".chart-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chart-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentChartMetric = btn.dataset.metric;
      if (currentCity) renderTrendChart(currentCity);
    });
  });
}

async function renderTrendChart(cityData) {
  const cityObj = CITY_DATABASE.find(c => c.name === cityData.city) || { name: cityData.city, lat: cityData.lat, lon: cityData.lon };
  const history = await fetchHistoricalData(cityObj);

  const labels = history.map(h => {
    const d = new Date(h.timestamp);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " " +
      d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
  });

  const values = history.map(h => h[currentChartMetric]);
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  const gridColor = isLight ? "rgba(0,0,0,.08)" : "rgba(255,255,255,.08)";
  const textColor = isLight ? "#4a5568" : "#8a9bb0";

  const metricLabels = {
    pm2_5: "PM2.5 (\u00b5g/m\u00b3)",
    pm10: "PM10 (\u00b5g/m\u00b3)",
    o3: "O\u2083 (\u00b5g/m\u00b3)",
    no2: "NO\u2082 (\u00b5g/m\u00b3)",
  };

  const metricColors = {
    pm2_5: "#f44336",
    pm10: "#ff9800",
    o3: "#00bcd4",
    no2: "#ff5722",
  };

  const color = metricColors[currentChartMetric] || "#3b82f6";

  if (trendChart) trendChart.destroy();

  const ctx = document.getElementById("trendChart").getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 0, 380);
  gradient.addColorStop(0, color + "44");
  gradient.addColorStop(1, color + "05");

  trendChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: metricLabels[currentChartMetric] || currentChartMetric,
        data: values,
        borderColor: color,
        backgroundColor: gradient,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: color,
        fill: true,
        tension: 0.35,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: "index" },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isLight ? "#fff" : "#1e2d3d",
          titleColor: isLight ? "#1a202c" : "#e8edf2",
          bodyColor: isLight ? "#4a5568" : "#8a9bb0",
          borderColor: isLight ? "#e2e8f0" : "#2a3a4a",
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          displayColors: false,
          callbacks: {
            title: items => items[0].label,
            label: item => `${metricLabels[currentChartMetric]}: ${item.formattedValue}`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: gridColor },
          ticks: { color: textColor, maxRotation: 45, maxTicksLimit: 10, font: { size: 11 } },
        },
        y: {
          grid: { color: gridColor },
          ticks: { color: textColor, font: { size: 11 } },
          beginAtZero: true,
        },
      },
    },
  });
}

// ---------------------------------------------------------------------------
// Utility
// ---------------------------------------------------------------------------
function adjustColor(hex, amount) {
  let c = hex.replace("#", "");
  if (c.length === 3) c = c.split("").map(x => x + x).join("");
  const num = parseInt(c, 16);
  let r = Math.max(0, Math.min(255, (num >> 16) + amount));
  let g = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amount));
  let b = Math.max(0, Math.min(255, (num & 0x0000ff) + amount));
  return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, "0")}`;
}

function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}
