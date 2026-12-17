/* ==========================================================
   F1 Ride Search & Wind-Based Slots
   Owner: Malak Islam Sakr — 19005116
   User stories US1.1 (search) and US1.2 (sailing score)
   ========================================================== */

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city");
const dateInput = document.getElementById("date");
const guestsInput = document.getElementById("guests");
const searchError = document.getElementById("search-error");
const resultsBox = document.getElementById("results");
const slotsBox = document.getElementById("slots");
const boatsBox = document.getElementById("boats");
const sortSelect = document.getElementById("sort");

let selectedTime = null; // the slot the user clicked

// 1. Fill the form from the address (when coming from the Home page)
cityInput.value = getParam("city") || "Luxor";
dateInput.value = getParam("date") || todayISO();
guestsInput.value = getParam("guests") || 4;

// 2. Check the form. Returns an error message, or "" if everything is fine.
function validateSearch() {
  const date = dateInput.value;
  const guests = Number(guestsInput.value);

  // ISO dates ("2026-12-06") can be compared as text
  if (date === "" || date < todayISO() || date > addDays(todayISO(), 14)) {
    return "Choose a date within the next 14 days";
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 30) {
    return "Guests must be between 1 and 30";
  }
  return "";
}

// 3. Run the search
function runSearch() {
  const message = validateSearch();
  searchError.textContent = message;

  if (message !== "") {
    resultsBox.classList.add("hidden"); // no results when the input is wrong
    return;
  }

  resultsBox.classList.remove("hidden");
  document.getElementById("slots-title").textContent =
    "Time slots for " + formatDate(dateInput.value) + " in " + cityInput.value;
  document.getElementById("crumb").textContent = "Rides › " + cityInput.value;

  // Keep the search in the address bar, so the page can be shared or refreshed
  const query = "?city=" + cityInput.value + "&date=" + dateInput.value + "&guests=" + guestsInput.value;
  history.replaceState(null, "", query);

  showSlots();
}

// 4. Show one button per time slot, with the live wind and sailing score
function showSlots() {
  slotsBox.innerHTML = "<p class='muted'>Loading wind forecast…</p>";

  getForecast(cityInput.value)
    .then(function (forecast) {
      drawSlots(forecast);
    })
    .catch(function () {
      drawSlots(null); // API failed: still show the slots
    });
}

function drawSlots(forecast) {
  slotsBox.innerHTML = "";
  selectedTime = null;
  let bestTime = null;      // first "Good" slot
  let firstFreeTime = null; // first slot that is not Unsafe

  SLOT_TIMES.forEach(function (time) {
    const button = document.createElement("button");
    button.className = "slot";
    button.type = "button";

    let windText = "Wind forecast unavailable";
    let label = "";
    let wind = null;

    if (forecast) {
      wind = getWindAt(forecast, dateInput.value, time);
    }

    if (wind !== null) {
      const score = sailingScore(wind);
      windText = "Wind " + wind + " km/h";
      label = "<span class='badge " + scoreClass(score) + "'>" + score + "</span>";
      if (score === "Good") {
        label += " <small>★ Best time to sail</small>";
        if (bestTime === null) bestTime = time;
      }
      if (score === "Unsafe") button.disabled = true; // cannot be selected
    }

    if (!button.disabled && firstFreeTime === null) firstFreeTime = time;

    button.innerHTML = "<strong>" + time + "</strong><small>" + windText + "</small>" + label;

    button.addEventListener("click", function () {
      selectSlot(time);
    });

    slotsBox.appendChild(button);
  });

  // Pre-select the first "Best time to sail" slot, or else the first slot that can be booked
  const first = bestTime || firstFreeTime;

  if (first) {
    selectSlot(first);
  } else {
    boatsBox.innerHTML = "<div class='empty'>No safe time slots on this day. Try another date.</div>";
  }
}

function selectSlot(time) {
  selectedTime = time;
  const buttons = slotsBox.querySelectorAll(".slot");
  buttons.forEach(function (button, i) {
    button.classList.toggle("selected", SLOT_TIMES[i] === time);
  });
  showBoats();
}

// 5. Show the boats in this city that fit the group and are free at the chosen time
function showBoats() {
  const city = cityInput.value;
  const guests = Number(guestsInput.value);
  const date = dateInput.value;

  let boats = BOATS.filter(function (boat) {
    return boat.city === city &&
      boat.capacity >= guests &&
      !boat.fullyBooked &&
      !isSlotTaken(boat.id, date, selectedTime);
  });

  // Sort the list
  if (sortSelect.value === "price") {
    boats.sort(function (a, b) { return a.pricePerHour - b.pricePerHour; });
  } else {
    boats.sort(function (a, b) { return getBoatRating(b.id).average - getBoatRating(a.id).average; });
  }

  document.getElementById("boats-title").textContent =
    boats.length + " boats available at " + selectedTime + " for " + guests + " guests";

  boatsBox.innerHTML = "";

  if (boats.length === 0) {
    boatsBox.innerHTML = "<div class='empty'>No boats free at this time. Try another slot.</div>";
    return;
  }

  boats.forEach(function (boat) {
    const rating = getBoatRating(boat.id);
    const captain = getCaptain(boat.captain);
    const link = "boat.html?id=" + boat.id + "&date=" + date + "&time=" + selectedTime + "&guests=" + guests;

    const card = document.createElement("div");
    card.className = "card boat-card";
    card.innerHTML =
      "<div class='boat-img' role='img' aria-label='" + boat.name + "'></div>" +
      "<div>" +
      "  <h3>" + boat.name + "</h3>" +
      "  <div class='muted'>" + captain.name + " · up to " + boat.capacity + " guests</div>" +
      "  <div><span class='stars'>" + starsText(rating.average) + "</span> " +
           (rating.count ? rating.average.toFixed(1) + " (" + rating.count + ")" : "New") +
           (boat.license ? " <span class='badge badge-good'>Licensed</span>" : "") + "</div>" +
      "  <div class='row' style='margin-top:8px'>" +
      "    <span class='price'>" + boat.pricePerHour + " EGP / hour</span>" +
      "    <a class='btn btn-secondary btn-small' href='" + link + "'>View Boat</a>" +
      "  </div>" +
      "</div>";
    boatsBox.appendChild(card);
  });
}

// 6. Events
searchForm.addEventListener("submit", function (event) {
  event.preventDefault(); // stay on this page
  runSearch();
});

sortSelect.addEventListener("change", showBoats);

// Run once when the page opens
runSearch();
