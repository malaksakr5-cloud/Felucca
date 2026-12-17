/* ==========================================================
   Home page — Owner: Whole team
   Shows the live wind for each city (Open-Meteo API)
   ========================================================== */

// Start the date picker at today
const homeDate = document.getElementById("date");
homeDate.value = todayISO();
homeDate.min = todayISO();
homeDate.max = addDays(todayISO(), 14);

const windStrip = document.getElementById("wind-strip");

Object.keys(CITIES).forEach(function (city) {
  // Create an empty card first, so the page does not jump when data arrives
  const card = document.createElement("div");
  card.className = "card wind-card";
  card.innerHTML = "<h3>" + city + "</h3><p class='muted'>Loading live wind…</p>";
  windStrip.appendChild(card);

  getForecast(city)
    .then(function (forecast) {
      const wind = Math.round(forecast.current.wind_speed_10m);
      const score = sailingScore(wind);
      const sunset = getSunset(forecast, todayISO());
      card.innerHTML =
        "<div class='row'><h3>" + city + "</h3>" +
        "<span class='badge " + scoreClass(score) + "'>" + score + "</span></div>" +
        "<p class='muted'>Wind " + wind + " km/h · Sunset " + sunset + "</p>" +
        "<a href='search.html?city=" + city + "'>See rides in " + city + " →</a>";
    })
    .catch(function () {
      card.innerHTML = "<h3>" + city + "</h3><p class='muted'>Wind forecast unavailable</p>";
    });
});
