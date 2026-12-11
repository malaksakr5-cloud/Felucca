/* ==========================================================
   F6 My Trips
   Owner: Hafsa Amr — 19006324
   User stories US6.1 (see trips) and US6.2 (reschedule / cancel / wind warning)
   ========================================================== */

const tripsBox = document.getElementById("trips");
const cancelPanel = document.getElementById("cancel-panel");
const reschedPanel = document.getElementById("resched-panel");

let currentTab = "upcoming";
let activeTrip = null; // the trip being cancelled or rescheduled

// Only my own bookings
function getMyTrips() {
  return getBookings().filter(function (b) { return b.mine; });
}

function isUpcoming(trip) {
  return trip.status !== "Cancelled" && hoursUntil(trip.date, trip.time) > 0;
}

// US6.1: Upcoming (soonest first) and Past (most recent first)
function render() {
  const trips = getMyTrips();
  const upcoming = trips.filter(isUpcoming);
  const past = trips.filter(function (t) { return !isUpcoming(t); });

  upcoming.sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
  past.sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); });

  document.getElementById("tab-upcoming").textContent = "Upcoming (" + upcoming.length + ")";
  document.getElementById("tab-past").textContent = "Past (" + past.length + ")";

  const list = currentTab === "upcoming" ? upcoming : past;
  tripsBox.innerHTML = "";

  if (trips.length === 0) {
    tripsBox.innerHTML = "<div class='empty'><h3>No trips yet</h3><a class='btn btn-primary' href='search.html'>Find a ride</a></div>";
    return;
  }
  if (list.length === 0) {
    tripsBox.innerHTML = "<div class='empty'>Nothing here yet.</div>";
    return;
  }

  list.forEach(function (trip) {
    tripsBox.appendChild(makeTripCard(trip, currentTab === "upcoming"));
  });
}

function makeTripCard(trip, upcoming) {
  const boat = getBoat(trip.boatId);
  let status = trip.status;
  if (!upcoming && status === "Confirmed") status = "Completed";

  const card = document.createElement("div");
  card.className = "card trip";
  card.innerHTML =
    "<div class='boat-img'></div>" +
    "<div>" +
    "  <div class='row'><h3>" + boat.name + " · " + boat.city + "</h3>" +
    "  <span class='badge " + (status === "Cancelled" ? "badge-unsafe" : "badge-good") + "'>" + status + "</span></div>" +
    "  <div class='muted'>" + formatDate(trip.date) + " · " + trip.time + " · " + trip.guests + " guests · Ref: " + trip.ref + "</div>" +
    "  <div class='wind-warning'></div>" +
    "  <div class='actions'></div>" +
    "</div>";

  const actions = card.querySelector(".actions");

  if (upcoming) {
    const reschedButton = makeButton("Reschedule", function () { openReschedule(trip); });
    const cancelButton = makeButton("Cancel", function () { openCancel(trip); });
    actions.appendChild(reschedButton);
    actions.appendChild(cancelButton);
    checkWind(trip, card.querySelector(".wind-warning"), reschedButton);
  } else if (trip.status !== "Cancelled") {
    // US8.1 AC3: "Write a Review" only for past trips
    const link = document.createElement("a");
    link.className = "btn btn-secondary btn-small";
    link.href = "reviews.html?boat=" + trip.boatId + "&trip=" + trip.ref;
    link.textContent = trip.reviewed ? "View reviews" : "Write a Review";
    actions.appendChild(link);
  }
  return card;
}

function makeButton(text, onClick) {
  const button = document.createElement("button");
  button.className = "btn btn-secondary btn-small";
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

// US6.2 AC1: warn when the forecast for the trip is Poor or Unsafe
function checkWind(trip, box, reschedButton) {
  const boat = getBoat(trip.boatId);
  getForecast(boat.city)
    .then(function (forecast) {
      const wind = getWindAt(forecast, trip.date, trip.time);
      if (wind === null) return; // too far ahead for the forecast
      const score = sailingScore(wind);
      if (score === "Poor") {
        box.innerHTML = "<span class='badge badge-fair'>⚠ Low wind expected (" + wind + " km/h)</span>";
      } else if (score === "Unsafe") {
        box.innerHTML = "<span class='badge badge-unsafe'>⚠ Unsafe wind (" + wind + " km/h)</span>";
      } else {
        box.innerHTML = "<span class='muted'>Wind forecast: " + score + ", " + wind + " km/h</span>";
        return;
      }
      reschedButton.className = "btn btn-primary btn-small"; // make Reschedule stand out
    })
    .catch(function () {
      box.innerHTML = "<span class='muted'>Wind forecast unavailable</span>";
    });
}

/* ---------- Cancel (US6.2 AC2) ---------- */
function openCancel(trip) {
  activeTrip = trip;
  reschedPanel.classList.add("hidden");
  cancelPanel.classList.remove("hidden");

  const hours = hoursUntil(trip.date, trip.time);
  document.getElementById("cancel-when").textContent = formatDate(trip.date) + " · " + trip.time + " · " + trip.ref;

  if (hours > 24) {
    document.getElementById("cancel-refund").textContent = "Full refund — " + formatEGP(trip.total);
    document.getElementById("cancel-note").textContent = "More than 24 h before the trip.";
  } else {
    document.getElementById("cancel-refund").textContent = "50% refund — " + formatEGP(trip.total / 2);
    document.getElementById("cancel-note").textContent = "Less than 24 h before the trip. Are you sure you want to cancel?";
  }
  cancelPanel.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("confirm-cancel").addEventListener("click", function () {
  updateTrip(activeTrip.ref, { status: "Cancelled" });
  cancelPanel.classList.add("hidden");
  render();
});

document.getElementById("keep-trip").addEventListener("click", function () {
  cancelPanel.classList.add("hidden");
});

/* ---------- Reschedule (US6.2 AC3) ---------- */
const reschedDate = document.getElementById("resched-date");
const reschedTime = document.getElementById("resched-time");
SLOT_TIMES.forEach(function (t) { reschedTime.innerHTML += "<option>" + t + "</option>"; });
reschedDate.min = todayISO();

function openReschedule(trip) {
  activeTrip = trip;
  cancelPanel.classList.add("hidden");
  reschedPanel.classList.remove("hidden");
  document.getElementById("resched-trip").textContent = getBoat(trip.boatId).name + " · now " + formatDate(trip.date) + " " + trip.time;
  document.getElementById("resched-error").textContent = "";
  reschedDate.value = trip.date;
  reschedTime.value = trip.time;
  reschedPanel.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("confirm-resched").addEventListener("click", function () {
  const error = document.getElementById("resched-error");
  const date = reschedDate.value;
  const time = reschedTime.value;

  if (date === activeTrip.date && time === activeTrip.time) {
    error.textContent = "This is already your trip time";
    return;
  }
  if (date < todayISO()) {
    error.textContent = "Choose a date in the future";
    return;
  }
  if (isSlotTaken(activeTrip.boatId, date, time)) {
    error.textContent = "Slot not available"; // the original booking stays as it is
    return;
  }

  updateTrip(activeTrip.ref, { date: date, time: time });
  reschedPanel.classList.add("hidden");
  render();
});

document.getElementById("close-resched").addEventListener("click", function () {
  reschedPanel.classList.add("hidden");
});

// Change some fields of one booking and save
function updateTrip(ref, changes) {
  const bookings = getBookings();
  const trip = bookings.find(function (b) { return b.ref === ref; });
  Object.assign(trip, changes);
  saveBookings(bookings);
}

/* ---------- Tabs ---------- */
document.querySelectorAll(".tab").forEach(function (tab) {
  tab.addEventListener("click", function () {
    currentTab = tab.dataset.tab;
    document.querySelectorAll(".tab").forEach(function (t) { t.classList.remove("active"); });
    tab.classList.add("active");
    cancelPanel.classList.add("hidden");
    reschedPanel.classList.add("hidden");
    render();
  });
});

render();
