# Air Pollution Dashboard Pro

A real-time, worldwide air quality monitoring dashboard built with vanilla HTML, CSS, and JavaScript. Features an interactive world map, city search, pollutant breakdowns, historical trend charts, and a ranked list of the most polluted cities.

![Dashboard Preview](screenshots/preview.png)

## Features

- **Interactive World Map** — Leaflet.js map with color-coded AQI markers for 50+ major cities worldwide
- **City Search** — Autocomplete search with instant suggestions from a built-in city database
- **AQI Dashboard Cards** — Real-time display of PM2.5, PM10, O3, NO2, SO2, and CO concentrations
- **AQI Scale Legend** — Color-coded scale from Good (green) through Hazardous (maroon)
- **5-Day Historical Trend Chart** — Chart.js line chart with switchable pollutant metrics
- **Top Polluted Cities Ranking** — Sorted list of the 15 most polluted cities with AQI badges
- **Pollutant Breakdown** — Visual bar indicators showing concentration relative to safe limits
- **Dark / Light Theme Toggle** — Persisted in localStorage
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Demo Mode** — Fully functional with realistic sample data, no API key required

## Screenshots

| Dark Theme | Light Theme |
|---|---|
| ![Dark](screenshots/dark.png) | ![Light](screenshots/light.png) |

## Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/air-pollution-dashboard-pro.git
   cd air-pollution-dashboard-pro
   ```

2. **Open in browser**
   ```bash
   open index.html
   # or use any local dev server:
   npx serve .
   ```

   The dashboard works immediately in **demo mode** with sample data.

3. **(Optional) Add your API key for live data**
   - Sign up at [OpenWeatherMap](https://openweathermap.org/api) (free tier)
   - Open `js/app.js` and replace `YOUR_API_KEY` with your key:
     ```js
     const API_KEY = "your_actual_api_key_here";
     ```
   - Refresh the page — the dashboard will now fetch real-time air pollution data

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 / CSS3 / ES6+ | Core structure, styling, and logic |
| [Leaflet.js](https://leafletjs.com/) | Interactive map with custom markers |
| [Chart.js](https://www.chartjs.org/) | Historical trend line charts |
| [OpenWeatherMap API](https://openweathermap.org/api/air-pollution) | Real-time air pollution data |
| [CARTO Basemaps](https://carto.com/basemaps/) | Dark-styled map tiles |
| [Google Fonts (Inter)](https://fonts.google.com/specimen/Inter) | Typography |

## Project Structure

```
air-pollution-dashboard-pro/
├── index.html          # Main HTML page
├── css/
│   └── styles.css      # All styles (CSS variables, grid, responsive)
├── js/
│   ├── app.js          # Application logic, API calls, map & chart setup
│   └── data.js         # City database, sample data generators, AQI helpers
├── .gitignore
└── README.md
```

## API Information

This project uses the [OpenWeatherMap Air Pollution API](https://openweathermap.org/api/air-pollution):

- **Current data**: `/data/2.5/air_pollution?lat={lat}&lon={lon}&appid={key}`
- **Historical data**: `/data/2.5/air_pollution/history?lat={lat}&lon={lon}&start={start}&end={end}&appid={key}`
- **Geocoding**: `/geo/1.0/direct?q={city}&limit=1&appid={key}`

The free tier allows 60 calls/minute and 1,000,000 calls/month.

## AQI Scale

| AQI Range | Level | Color |
|---|---|---|
| 0–50 | Good | Green |
| 51–100 | Fair | Yellow |
| 101–150 | Moderate | Orange |
| 151–200 | Poor | Red |
| 201–300 | Very Poor | Purple |
| 301–500 | Hazardous | Maroon |

## License

MIT License. See [LICENSE](LICENSE) for details.
