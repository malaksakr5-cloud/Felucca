/* ==========================================================
   F3 Booking & Checkout
   Owner: Mohamed Sherif — 19007729
   User stories US3.1 (full price) and US3.2 (confirm booking)
   ========================================================== */

const boat = getBoat(getParam("boat"));
const pkg = getPackage(getParam("pkg"));                       // set when coming from F4 Packages
const addonIds = getParam("addons") ? getParam("addons").split(",") : [];

const form = document.getElementById("checkout-form");
const dateInput = document.getElementById("date");
const timeSelect = document.getElementById("time");
const guestsInput = document.getElementById("guests");
const hoursSelect = document.getElementById("hours");
const payButton = document.getElementById("pay-btn");

if (!boat) {
  document.getElementById("checkout").classList.add("hidden");
  document.getElementById("no-boat").classList.remove("hidden");
} else {
  setUpForm();
}

function setUpForm() {
  // Time options: the normal slots, plus the special sunset time sent by F4
  const times = SLOT_TIMES.slice();
  const timeParam = getParam("time");
  if (timeParam && !times.includes(timeParam)) times.push(timeParam);
  times.forEach(function (t) {
    timeSelect.innerHTML += "<option>" + t + "</option>";
  });

  dateInput.value = getParam("date") || todayISO();
  dateInput.min = todayISO();
  timeSelect.value = timeParam || SLOT_TIMES[2];
  guestsInput.value = getParam("guests") || 2;

  // A package has a fixed length
  if (pkg) {
    hoursSelect.value = String(pkg.hours);
    hoursSelect.disabled = true;
  }

  document.getElementById("crumb").textContent = "Rides › " + boat.name + " › Checkout";
  document.getElementById("sum-boat").textContent = boat.name + (pkg ? " — " + pkg.name + " package" : "");
  updateSummary();
}

// US3.1: work out the price and show it. Runs every time an input changes.
function updateSummary() {
  const guests = Number(guestsInput.value);
  const hours = Number(hoursSelect.value);

  document.getElementById("sum-when").textContent =
    boat.city + " · " + formatDate(dateInput.value) + " · " + timeSelect.value + " · " + guests + " guests";

  let lines = "";
  let total = 0;

  if (pkg) {
    lines += line(pkg.name + " package (" + pkg.hours + " h)", pkg.price);
    total += pkg.price;
  } else {
    const ride = boat.pricePerHour * hours;
    lines += line(boat.pricePerHour + " EGP × " + hours + " h", ride);
    total += ride;

    // The hourly price covers 4 guests; each extra guest costs 50 EGP
    const extraGuests = Math.max(0, guests - INCLUDED_GUESTS);
    lines += line("Extra guests over " + INCLUDED_GUESTS + " (" + EXTRA_GUEST_FEE + " each)", extraGuests * EXTRA_GUEST_FEE);
    total += extraGuests * EXTRA_GUEST_FEE;
  }

  addonIds.forEach(function (id) {
    const addon = getAddon(id);
    if (addon) {
      lines += line("Add-on: " + addon.name, addon.price);
      total += addon.price;
    }
  });

  if (getParam("cake")) {
    lines += "<div class='muted'>Cake message: \"" + escapeHTML(getParam("cake")) + "\"</div>";
  }

  lines += line("Service fee", SERVICE_FEE);
  total += SERVICE_FEE;

  document.getElementById("lines").innerHTML = lines;
  document.getElementById("total").textContent = formatEGP(total);
  payButton.textContent = "Confirm & Pay · " + formatEGP(total);

  // US3.1 AC3: more guests than the boat takes blocks payment
  const guestsError = document.getElementById("guests-error");
  if (guests > boat.capacity) {
    guestsError.textContent = "This boat takes up to " + boat.capacity + " guests";
    payButton.disabled = true;
  } else if (guests < 1) {
    guestsError.textContent = "Choose at least 1 guest";
    payButton.disabled = true;
  } else {
    guestsError.textContent = "";
    payButton.disabled = false;
  }

  showWind();
  return total;
}

function line(text, amount) {
  return "<div class='line-item'><span>" + text + "</span><span>" + formatEGP(amount) + "</span></div>";
}

// Live wind for the chosen slot (Open-Meteo)
function showWind() {
  const windBox = document.getElementById("sum-wind");
  getForecast(boat.city)
    .then(function (forecast) {
      const wind = getWindAt(forecast, dateInput.value, timeSelect.value);
      if (wind === null) {
        windBox.innerHTML = "<span class='badge'>Forecast not out yet</span>";
      } else {
        const score = sailingScore(wind);
        windBox.innerHTML = "<span class='badge " + scoreClass(score) + "'>Wind: " + score + ", " + wind + " km/h</span>";
      }
    })
    .catch(function () {
      windBox.innerHTML = "<span class='badge'>Wind forecast unavailable</span>";
    });
}

// US3.2 AC2: check each field and show the error under it
function validateDetails() {
  const name = document.getElementById("name");
  const phone = document.getElementById("phone");
  const email = document.getElementById("email");
  let ok = true;

  ok = checkField(name, name.value.trim() !== "", "Enter your full name") && ok;
  ok = checkField(phone, /^01[0-9]{9}$/.test(phone.value.trim()), "Enter an 11-digit number starting with 01") && ok;
  ok = checkField(email, email.value.includes("@"), "Enter a valid email address") && ok;

  return ok;
}

function checkField(input, isValid, message) {
  const errorBox = document.getElementById(input.id + "-error");
  errorBox.textContent = isValid ? "" : message;
  input.classList.toggle("invalid", !isValid);
  return isValid;
}

// US3.2 AC1 and AC3: confirm the booking
form.addEventListener("submit", function (event) {
  event.preventDefault();
  if (!validateDetails()) return;

  // Someone else may have booked this slot while the user was filling the form
  if (isSlotTaken(boat.id, dateInput.value, timeSelect.value)) {
    document.getElementById("taken").classList.remove("hidden");
    setTimeout(function () {
      window.location.href = "search.html?city=" + boat.city + "&date=" + dateInput.value + "&guests=" + guestsInput.value;
    }, 3000);
    return;
  }

  const ref = "FL-" + Math.floor(10000 + Math.random() * 90000); // e.g. FL-48213
  const booking = {
    ref: ref,
    boatId: boat.id,
    date: dateInput.value,
    time: timeSelect.value,
    guests: Number(guestsInput.value),
    hours: Number(hoursSelect.value),
    total: updateSummary(),
    name: document.getElementById("name").value.trim(),
    package: pkg ? pkg.name : null,
    status: "Confirmed",
    mine: true
  };

  const bookings = getBookings();
  bookings.push(booking);
  saveBookings(bookings);

  // Show the confirmation page
  document.getElementById("checkout").classList.add("hidden");
  document.getElementById("confirmation").classList.remove("hidden");
  document.getElementById("ref").textContent = ref;
  document.getElementById("confirm-details").textContent =
    boat.name + " · " + formatDate(booking.date) + " at " + booking.time + " · " + formatEGP(booking.total);
});

// Update the price as soon as the user changes something
[dateInput, timeSelect, guestsInput, hoursSelect].forEach(function (input) {
  input.addEventListener("input", updateSummary);
});
