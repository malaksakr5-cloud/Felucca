/* ==========================================================
   Felucca — live weather API (Open-Meteo, free, no key)
   Owner: Whole team — maintained by Malak Islam Sakr (19005116)
   Used by: Home, F1 Search, F3 Checkout, F4 Packages, F6 My Trips
   Docs: https://open-meteo.com/en/docs
   ========================================================== */

// Remember each city's forecast so we only call the API once per page
const forecastCache = {};

// Gets the hourly wind + daily sunset for a city. Returns a Promise.
function getForecast(city) {
  if (forecastCache[city]) return forecastCache[city];

  const place = CITIES[city];
  const url = "https://api.open-meteo.com/v1/forecast" +
    "?latitude=" + place.lat +
    "&longitude=" + place.lon +
    "&current=wind_speed_10m" +
    "&hourly=wind_speed_10m,wind_direction_10m" +
    "&daily=sunset" +
    "&wind_speed_unit=kmh" +
    "&timezone=Africa%2FCairo" +
    "&forecast_days=16";

  forecastCache[city] = fetch(url)
    .then(function (response) {
      if (!response.ok) throw new Error("Weather API error " + response.status);
      return response.json();
    })
    .catch(function (error) {
      delete forecastCache[city]; // allow a retry later
      throw error;
    });

  return forecastCache[city];
}

// Wind speed (km/h) at a date and time, e.g. ("2026-12-06", "15:30") -> uses the 15:00 hour
function getWindAt(forecast, isoDate, time) {
  const key = isoDate + "T" + time.slice(0, 2) + ":00";
  const index = forecast.hourly.time.indexOf(key);
  if (index === -1) return null; // date is outside the forecast
  return Math.round(forecast.hourly.wind_speed_10m[index]);
}

// Sunset time for a date, e.g. "16:58"
function getSunset(forecast, isoDate) {
  const index = forecast.daily.time.indexOf(isoDate);
  if (index === -1) return null;
  return forecast.daily.sunset[index].slice(11, 16);
}

// The team's sailing score (see PD1):
// Good = 10–25 km/h, Fair = 5–10 or 25–35, Poor = under 5, Unsafe = over 35
function sailingScore(windKmh) {
  if (windKmh > 35) return "Unsafe";
  if (windKmh >= 10 && windKmh <= 25) return "Good";
  if (windKmh >= 5) return "Fair";
  return "Poor";
}

// CSS class for a score badge, e.g. "Good" -> "badge-good"
function scoreClass(score) {
  return "badge-" + score.toLowerCase();
}
