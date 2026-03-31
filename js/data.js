// =============================================================================
// Air Pollution Dashboard Pro — Sample Data & City Database
// =============================================================================

const CITY_DATABASE = [
  { name: "New York", country: "US", lat: 40.7128, lon: -74.006 },
  { name: "London", country: "GB", lat: 51.5074, lon: -0.1278 },
  { name: "Paris", country: "FR", lat: 48.8566, lon: 2.3522 },
  { name: "Tokyo", country: "JP", lat: 35.6762, lon: 139.6503 },
  { name: "Beijing", country: "CN", lat: 39.9042, lon: 116.4074 },
  { name: "Delhi", country: "IN", lat: 28.6139, lon: 77.209 },
  { name: "Mumbai", country: "IN", lat: 19.076, lon: 72.8777 },
  { name: "Shanghai", country: "CN", lat: 31.2304, lon: 121.4737 },
  { name: "São Paulo", country: "BR", lat: -23.5505, lon: -46.6333 },
  { name: "Mexico City", country: "MX", lat: 19.4326, lon: -99.1332 },
  { name: "Cairo", country: "EG", lat: 30.0444, lon: 31.2357 },
  { name: "Lagos", country: "NG", lat: 6.5244, lon: 3.3792 },
  { name: "Istanbul", country: "TR", lat: 41.0082, lon: 28.9784 },
  { name: "Karachi", country: "PK", lat: 24.8607, lon: 67.0011 },
  { name: "Dhaka", country: "BD", lat: 23.8103, lon: 90.4125 },
  { name: "Moscow", country: "RU", lat: 55.7558, lon: 37.6173 },
  { name: "Los Angeles", country: "US", lat: 34.0522, lon: -118.2437 },
  { name: "Bangkok", country: "TH", lat: 13.7563, lon: 100.5018 },
  { name: "Kolkata", country: "IN", lat: 22.5726, lon: 88.3639 },
  { name: "Buenos Aires", country: "AR", lat: -34.6037, lon: -58.3816 },
  { name: "Jakarta", country: "ID", lat: -6.2088, lon: 106.8456 },
  { name: "Seoul", country: "KR", lat: 37.5665, lon: 126.978 },
  { name: "Lahore", country: "PK", lat: 31.5204, lon: 74.3587 },
  { name: "Lima", country: "PE", lat: -12.0464, lon: -77.0428 },
  { name: "Kinshasa", country: "CD", lat: -4.4419, lon: 15.2663 },
  { name: "Bogotá", country: "CO", lat: 4.711, lon: -74.0721 },
  { name: "Ho Chi Minh City", country: "VN", lat: 10.8231, lon: 106.6297 },
  { name: "Riyadh", country: "SA", lat: 24.7136, lon: 46.6753 },
  { name: "Nairobi", country: "KE", lat: -1.2921, lon: 36.8219 },
  { name: "Berlin", country: "DE", lat: 52.52, lon: 13.405 },
  { name: "Madrid", country: "ES", lat: 40.4168, lon: -3.7038 },
  { name: "Rome", country: "IT", lat: 41.9028, lon: 12.4964 },
  { name: "Toronto", country: "CA", lat: 43.6532, lon: -79.3832 },
  { name: "Sydney", country: "AU", lat: -33.8688, lon: 151.2093 },
  { name: "Singapore", country: "SG", lat: 1.3521, lon: 103.8198 },
  { name: "Dubai", country: "AE", lat: 25.2048, lon: 55.2708 },
  { name: "Johannesburg", country: "ZA", lat: -26.2041, lon: 28.0473 },
  { name: "Chicago", country: "US", lat: 41.8781, lon: -87.6298 },
  { name: "Houston", country: "US", lat: 29.7604, lon: -95.3698 },
  { name: "San Francisco", country: "US", lat: 37.7749, lon: -122.4194 },
  { name: "Chengdu", country: "CN", lat: 30.5728, lon: 104.0668 },
  { name: "Wuhan", country: "CN", lat: 30.5928, lon: 114.3055 },
  { name: "Hanoi", country: "VN", lat: 21.0278, lon: 105.8342 },
  { name: "Milan", country: "IT", lat: 45.4642, lon: 9.19 },
  { name: "Taipei", country: "TW", lat: 25.033, lon: 121.5654 },
  { name: "Hong Kong", country: "HK", lat: 22.3193, lon: 114.1694 },
  { name: "Kuala Lumpur", country: "MY", lat: 3.139, lon: 101.6869 },
  { name: "Addis Ababa", country: "ET", lat: 9.0054, lon: 38.7636 },
  { name: "Ankara", country: "TR", lat: 39.9334, lon: 32.8597 },
  { name: "Manila", country: "PH", lat: 14.5995, lon: 120.9842 },
];

// AQI level definitions
const AQI_LEVELS = [
  { min: 0, max: 50, label: "Good", color: "#4caf50", textColor: "#fff", description: "Air quality is satisfactory with little or no risk." },
  { min: 51, max: 100, label: "Fair", color: "#ffeb3b", textColor: "#333", description: "Acceptable; moderate health concern for sensitive people." },
  { min: 101, max: 150, label: "Moderate", color: "#ff9800", textColor: "#fff", description: "Unhealthy for sensitive groups. General public less affected." },
  { min: 151, max: 200, label: "Poor", color: "#f44336", textColor: "#fff", description: "Everyone may begin to experience health effects." },
  { min: 201, max: 300, label: "Very Poor", color: "#9c27b0", textColor: "#fff", description: "Health alert: serious effects for everyone." },
  { min: 301, max: 500, label: "Hazardous", color: "#7e0023", textColor: "#fff", description: "Emergency conditions. Entire population affected." },
];

// Map OpenWeatherMap AQI (1-5) to our US-style AQI range
function owmAqiToUsAqi(owmAqi) {
  const mapping = { 1: 25, 2: 75, 3: 125, 4: 175, 5: 275 };
  return mapping[owmAqi] || 75;
}

function getAqiLevel(aqi) {
  return AQI_LEVELS.find(l => aqi >= l.min && aqi <= l.max) || AQI_LEVELS[5];
}

// Generate realistic sample pollution data for a city
function generateSampleData(city) {
  // Use city latitude as a rough pollution proxy (tropical/developing cities tend higher)
  const basePollution = getBasePollutionForCity(city.name);
  const jitter = () => 0.8 + Math.random() * 0.4;

  const components = {
    pm2_5: +(basePollution.pm25 * jitter()).toFixed(1),
    pm10: +(basePollution.pm10 * jitter()).toFixed(1),
    o3: +(basePollution.o3 * jitter()).toFixed(1),
    no2: +(basePollution.no2 * jitter()).toFixed(1),
    so2: +(basePollution.so2 * jitter()).toFixed(1),
    co: +(basePollution.co * jitter()).toFixed(1),
  };

  const aqi = calculateAqiFromPm25(components.pm2_5);

  return {
    city: city.name,
    country: city.country,
    lat: city.lat,
    lon: city.lon,
    aqi,
    components,
    timestamp: Date.now(),
  };
}

function getBasePollutionForCity(name) {
  const profiles = {
    "Delhi": { pm25: 180, pm10: 280, o3: 45, no2: 60, so2: 25, co: 1800 },
    "Lahore": { pm25: 170, pm10: 260, o3: 40, no2: 55, so2: 22, co: 1600 },
    "Dhaka": { pm25: 160, pm10: 240, o3: 42, no2: 50, so2: 20, co: 1500 },
    "Karachi": { pm25: 140, pm10: 220, o3: 38, no2: 48, so2: 18, co: 1400 },
    "Beijing": { pm25: 110, pm10: 170, o3: 55, no2: 52, so2: 15, co: 1200 },
    "Kolkata": { pm25: 120, pm10: 190, o3: 40, no2: 45, so2: 16, co: 1300 },
    "Mumbai": { pm25: 95, pm10: 150, o3: 38, no2: 42, so2: 14, co: 1100 },
    "Shanghai": { pm25: 75, pm10: 120, o3: 60, no2: 48, so2: 12, co: 900 },
    "Cairo": { pm25: 100, pm10: 200, o3: 50, no2: 55, so2: 20, co: 1300 },
    "Lagos": { pm25: 85, pm10: 140, o3: 35, no2: 38, so2: 10, co: 800 },
    "Jakarta": { pm25: 70, pm10: 110, o3: 42, no2: 40, so2: 12, co: 850 },
    "Mexico City": { pm25: 55, pm10: 90, o3: 65, no2: 50, so2: 10, co: 700 },
    "Bangkok": { pm25: 50, pm10: 80, o3: 48, no2: 38, so2: 8, co: 650 },
    "Seoul": { pm25: 40, pm10: 65, o3: 55, no2: 42, so2: 8, co: 600 },
    "Istanbul": { pm25: 38, pm10: 60, o3: 45, no2: 40, so2: 7, co: 550 },
    "Moscow": { pm25: 25, pm10: 40, o3: 50, no2: 35, so2: 6, co: 500 },
    "Los Angeles": { pm25: 22, pm10: 38, o3: 70, no2: 42, so2: 4, co: 450 },
    "New York": { pm25: 15, pm10: 28, o3: 55, no2: 38, so2: 5, co: 400 },
    "London": { pm25: 14, pm10: 25, o3: 50, no2: 40, so2: 5, co: 380 },
    "Paris": { pm25: 16, pm10: 27, o3: 52, no2: 42, so2: 5, co: 400 },
    "Tokyo": { pm25: 18, pm10: 30, o3: 48, no2: 35, so2: 4, co: 420 },
    "Berlin": { pm25: 12, pm10: 22, o3: 48, no2: 30, so2: 4, co: 350 },
    "Sydney": { pm25: 8, pm10: 18, o3: 40, no2: 18, so2: 2, co: 250 },
    "Toronto": { pm25: 10, pm10: 20, o3: 45, no2: 25, so2: 3, co: 300 },
    "San Francisco": { pm25: 10, pm10: 20, o3: 50, no2: 25, so2: 3, co: 300 },
    "Singapore": { pm25: 20, pm10: 35, o3: 40, no2: 30, so2: 5, co: 400 },
  };

  if (profiles[name]) return profiles[name];

  // Default moderate profile
  return { pm25: 35, pm10: 55, o3: 45, no2: 35, so2: 8, co: 550 };
}

// Calculate US AQI from PM2.5 concentration
function calculateAqiFromPm25(pm25) {
  const breakpoints = [
    { cLow: 0, cHigh: 12, iLow: 0, iHigh: 50 },
    { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
    { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
    { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
    { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
    { cLow: 250.5, cHigh: 500.4, iLow: 301, iHigh: 500 },
  ];

  for (const bp of breakpoints) {
    if (pm25 >= bp.cLow && pm25 <= bp.cHigh) {
      return Math.round(((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm25 - bp.cLow) + bp.iLow);
    }
  }
  return 500;
}

// Generate 5-day historical data for charts
function generateHistoricalData(city) {
  const base = getBasePollutionForCity(city.name);
  const hours = 120; // 5 days
  const data = [];
  const now = Date.now();

  for (let i = hours; i >= 0; i -= 3) {
    const ts = now - i * 3600 * 1000;
    const timeJitter = () => 0.6 + Math.random() * 0.8;
    // Add a sine wave for daily variation
    const dailyCycle = Math.sin((i % 24) / 24 * Math.PI * 2) * 0.2 + 1;

    const pm25 = +(base.pm25 * timeJitter() * dailyCycle).toFixed(1);
    data.push({
      timestamp: ts,
      pm2_5: pm25,
      pm10: +(base.pm10 * timeJitter() * dailyCycle).toFixed(1),
      o3: +(base.o3 * timeJitter()).toFixed(1),
      no2: +(base.no2 * timeJitter()).toFixed(1),
      so2: +(base.so2 * timeJitter()).toFixed(1),
      co: +(base.co * timeJitter()).toFixed(1),
      aqi: calculateAqiFromPm25(pm25),
    });
  }

  return data;
}

// Get sample data for all cities (for map markers)
function getAllCitiesSampleData() {
  return CITY_DATABASE.map(city => generateSampleData(city));
}
