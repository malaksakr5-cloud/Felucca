/* ==========================================================
   F4 Sunset & Occasion Packages
   Owner: Lujayne Baddour — 19005902
   User stories US4.1 (browse packages) and US4.2 (add-ons)
   ========================================================== */

const citySelect = document.getElementById("city");
const packagesBox = document.getElementById("packages");
const customizeBox = document.getElementById("customize");
const dateInput = document.getElementById("date");
const timeSelect = document.getElementById("time");
const addonsBox = document.getElementById("addons");
const cakeInput = document.getElementById("cake-msg");
const cakeError = document.getElementById("cake-error");
const bookButton = document.getElementById("book-btn");

let selectedPackage = null;
let sunsetSlot = null; // the boarding time for Sunset Sail, from the API

dateInput.value = todayISO();
dateInput.min = todayISO();
dateInput.max = addDays(todayISO(), 14);

// Draw the add-on checkboxes once
ADDONS.forEach(function (addon) {
  addonsBox.innerHTML +=
    "<label class='check-row'>" +
    "<input type='checkbox' value='" + addon.id + "'>" +
    "<span>" + addon.name + "</span><span>" + formatEGP(addon.price) + "</span></label>";
});

// US4.1: show the packages offered in the chosen city
function showPackages() {
  const city = citySelect.value;
  const list = PACKAGES.filter(function (p) { return p.cities.includes(city); });

  packagesBox.innerHTML = "";

  if (list.length === 0) {
    packagesBox.innerHTML = "<div class='empty' style='grid-column:1/-1'>No packages in this city yet</div>";
    customizeBox.classList.add("hidden");
    return;
  }
  customizeBox.classList.remove("hidden");

  list.forEach(function (p) {
    const card = document.createElement("div");
    card.className = "card pkg-card";
    card.innerHTML =
      "<div class='boat-img'></div>" +
      "<h3>" + p.name + "</h3>" +
      "<div class='muted'>" + p.hours + " hours · up to " + p.guests + " guests</div>" +
      "<p class='muted'>" + p.includes + "</p>" +
      "<strong>from " + formatEGP(p.price) + "</strong>";
    card.addEventListener("click", function () {
      selectPackage(p, card);
    });
    packagesBox.appendChild(card);
  });

  // Keep the same package selected if it exists in this city, otherwise pick the first
  const index = list.findIndex(function (p) { return selectedPackage && p.id === selectedPackage.id; });
  const pick = index === -1 ? 0 : index;
  selectPackage(list[pick], packagesBox.children[pick]);
}

function selectPackage(p, card) {
  selectedPackage = p;
  packagesBox.querySelectorAll(".pkg-card").forEach(function (c) { c.classList.remove("selected"); });
  card.classList.add("selected");
  document.getElementById("custom-title").textContent = "Customize: " + p.name + " package";
  updateTimes();
}

// US4.2 AC2: Sunset Sail starts 60–90 minutes before sunset (live from Open-Meteo)
function updateTimes() {
  const sunsetInfo = document.getElementById("sunset-info");
  sunsetSlot = null;

  if (selectedPackage.id !== "sunset") {
    document.getElementById("time-field").classList.remove("hidden");
    timeSelect.innerHTML = "";
    SLOT_TIMES.forEach(function (t) { timeSelect.innerHTML += "<option>" + t + "</option>"; });
    sunsetInfo.classList.add("hidden");
    updateTotal();
    return;
  }

  document.getElementById("time-field").classList.add("hidden");
  sunsetInfo.classList.remove("hidden");
  sunsetInfo.textContent = "Loading sunset time…";
  updateTotal();

  getForecast(citySelect.value)
    .then(function (forecast) {
      const sunset = getSunset(forecast, dateInput.value);
      const from = minusMinutes(sunset, 90);
      const to = minusMinutes(sunset, 60);
      sunsetSlot = from;
      sunsetInfo.innerHTML = "<strong>Sunset in " + citySelect.value + ": " + sunset + "</strong> (live API)<br>" +
        "Sunset Sail slots start " + from + "–" + to + " on " + formatDate(dateInput.value) + ".";
      updateTotal();
    })
    .catch(function () {
      sunsetInfo.textContent = "Sunset time unavailable right now. Please try again later.";
      updateTotal();
    });
}

// minusMinutes("16:58", 90) gives "15:28"
function minusMinutes(time, minutes) {
  const parts = time.split(":");
  const total = Number(parts[0]) * 60 + Number(parts[1]) - minutes;
  const h = String(Math.floor(total / 60)).padStart(2, "0");
  const m = String(total % 60).padStart(2, "0");
  return h + ":" + m;
}

// Which add-ons are ticked
function getChosenAddons() {
  const boxes = addonsBox.querySelectorAll("input:checked");
  return Array.from(boxes).map(function (box) { return getAddon(box.value); });
}

// US4.2 AC1: package price + every ticked add-on
function updateTotal() {
  const chosen = getChosenAddons();
  let addonsTotal = 0;
  chosen.forEach(function (a) { addonsTotal += a.price; });

  document.getElementById("lines").innerHTML =
    "<div class='line-item'><span>" + selectedPackage.name + "</span><span>" + formatEGP(selectedPackage.price) + "</span></div>" +
    "<div class='line-item'><span>Add-ons (" + chosen.length + ")</span><span>" + formatEGP(addonsTotal) + "</span></div>";
  document.getElementById("total").textContent = formatEGP(selectedPackage.price + addonsTotal);

  // The cake message is only used when the cake is ticked
  const cakeTicked = chosen.some(function (a) { return a.id === "cake"; });
  cakeInput.disabled = !cakeTicked;

  // US4.2 AC3: cake message max 30 characters
  const length = cakeInput.value.length;
  document.getElementById("cake-count").textContent = length + " / 30";
  const tooLong = cakeTicked && length > 30;
  cakeError.textContent = tooLong ? "Cake message: 30 characters max" : "";

  const waitingForSunset = selectedPackage.id === "sunset" && sunsetSlot === null;
  bookButton.disabled = tooLong || waitingForSunset;
}

// Go to Checkout (F3) with the package details
bookButton.addEventListener("click", function () {
  const city = citySelect.value;
  const boat = BOATS.find(function (b) {
    return b.city === city && !b.fullyBooked && b.capacity >= selectedPackage.guests;
  });
  const time = selectedPackage.id === "sunset" ? sunsetSlot : timeSelect.value;
  const addons = getChosenAddons().map(function (a) { return a.id; }).join(",");

  let url = "checkout.html?boat=" + boat.id + "&pkg=" + selectedPackage.id +
    "&date=" + dateInput.value + "&time=" + time + "&guests=2";
  if (addons) url += "&addons=" + addons;
  if (!cakeInput.disabled && cakeInput.value) url += "&cake=" + encodeURIComponent(cakeInput.value);
  window.location.href = url;
});

// Events
citySelect.addEventListener("change", showPackages);
dateInput.addEventListener("change", updateTimes);
addonsBox.addEventListener("change", updateTotal);
cakeInput.addEventListener("input", updateTotal);

showPackages();
