/* ==========================================================
   F7 Captain Dashboard
   Owner: Roqaya Aboshawaly — 19003666
   User stories US7.1 (set slots and price) and US7.2 (accept / decline)
   ========================================================== */

const MY_BOAT = getBoat("nour-el-nil");          // the boat of the captain who is logged in
const ROW_TIMES = ["10:00", "12:00", "14:00", "16:00", "18:00"];
const END_TIMES = ["11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"];

// The 7 days shown in the calendar, starting today
const weekDays = [];
for (let i = 0; i < 7; i++) weekDays.push(addDays(todayISO(), i));

/* ---------- Demo data for the first visit ---------- */
function createDemoSlots() {
  // [day number, start, booked?]
  const pattern = [[0, "12:00", false], [0, "14:00", true], [0, "16:00", false],
    [1, "12:00", false], [1, "14:00", true], [1, "16:00", true],
    [2, "14:00", false], [2, "16:00", false], [3, "12:00", true], [3, "16:00", false],
    [4, "14:00", false], [4, "16:00", true], [5, "14:00", true], [5, "16:00", true],
    [6, "14:00", false], [6, "16:00", true], [6, "18:00", true]];
  return pattern.map(function (p) {
    return { date: weekDays[p[0]], start: p[1], end: addHours(p[1], 2), price: 350, booked: p[2] };
  });
}

function createDemoRequests() {
  return [
    { id: 1, customer: "Nada Fouad", date: weekDays[0], time: "16:00", guests: 6, total: 1050, status: "New" },
    { id: 2, customer: "John Miller", date: weekDays[1], time: "12:00", guests: 2, total: 700, status: "New" },
    { id: 3, customer: "Youssef Amr", date: weekDays[2], time: "14:00", guests: 10, total: 1750, status: "New" }
  ];
}

let slots = loadData("felucca_captain_slots", null) || createDemoSlots();
let requests = loadData("felucca_requests", null) || createDemoRequests();

function saveAll() {
  saveData("felucca_captain_slots", slots);
  saveData("felucca_requests", requests);
}

// addHours("14:00", 2) gives "16:00"
function addHours(time, hours) {
  const h = Number(time.slice(0, 2)) + hours;
  return String(h).padStart(2, "0") + ":00";
}

/* ---------- Weekly calendar ---------- */
function renderCalendar() {
  const head = document.getElementById("cal-head");
  head.innerHTML = "<th></th>";
  weekDays.forEach(function (day) {
    head.innerHTML += "<th>" + formatDate(day).replace(",", "") + "</th>";
  });

  const body = document.getElementById("cal-body");
  body.innerHTML = "";

  ROW_TIMES.forEach(function (time) {
    let row = "<tr><td class='muted'>" + time + "</td>";
    weekDays.forEach(function (day) {
      const slot = slots.find(function (s) { return s.date === day && s.start === time; });
      if (!slot) {
        row += "<td></td>";
      } else if (slot.booked) {
        row += "<td><div class='chip booked'>Booked</div></td>";
      } else {
        row += "<td><div class='chip'>Free<br><small>" + slot.start + "–" + slot.end + "</small></div></td>";
      }
    });
    body.innerHTML += row + "</tr>";
  });

  // Summary line: bookings and money this week
  let count = 0;
  let money = 0;
  slots.forEach(function (s) {
    if (s.booked && weekDays.includes(s.date)) {
      count++;
      money += s.price * (Number(s.end.slice(0, 2)) - Number(s.start.slice(0, 2)));
    }
  });
  const captain = getCaptain(MY_BOAT.captain);
  document.getElementById("summary").textContent =
    MY_BOAT.name + " · " + captain.name + " · this week: " + count + " bookings · " + formatEGP(money);
}

/* ---------- Add slot form (US7.1) ---------- */
const dateSelect = document.getElementById("slot-date");
const startSelect = document.getElementById("slot-start");
const endSelect = document.getElementById("slot-end");
const priceInput = document.getElementById("slot-price");
const slotError = document.getElementById("slot-error");

weekDays.forEach(function (day) { dateSelect.innerHTML += "<option value='" + day + "'>" + formatDate(day) + "</option>"; });
ROW_TIMES.forEach(function (t) { startSelect.innerHTML += "<option>" + t + "</option>"; });
END_TIMES.forEach(function (t) { endSelect.innerHTML += "<option>" + t + "</option>"; });
endSelect.value = "12:00";

document.getElementById("slot-form").addEventListener("submit", function (event) {
  event.preventDefault();
  document.getElementById("slot-success").textContent = "";

  const date = dateSelect.value;
  const start = startSelect.value;
  const end = endSelect.value;
  const price = Number(priceInput.value);

  // US7.1 AC2: end must be after start ("HH:MM" text can be compared directly)
  if (end <= start) {
    slotError.textContent = "End must be after start";
    return;
  }

  // US7.1 AC2: no overlap with another slot on the same day
  const overlaps = slots.some(function (s) {
    return s.date === date && start < s.end && end > s.start;
  });
  if (overlaps) {
    slotError.textContent = "This slot overlaps an existing slot on " + formatDate(date);
    return;
  }

  // US7.1 AC3: price must be a number greater than 0
  if (priceInput.value.trim() === "" || isNaN(price) || price <= 0) {
    slotError.textContent = "Enter a price greater than 0";
    return;
  }

  slotError.textContent = "";
  slots.push({ date: date, start: start, end: end, price: price, booked: false });
  saveAll();
  renderCalendar();
  document.getElementById("slot-success").textContent = "✓ Slot added to your calendar";
});

/* ---------- Booking requests (US7.2) ---------- */
function renderRequests() {
  const tbody = document.getElementById("requests");
  tbody.innerHTML = "";

  requests.forEach(function (req) {
    const row = document.createElement("tr");
    row.innerHTML =
      "<td>" + req.customer + "</td><td>" + formatDate(req.date) + "</td><td>" + req.time + "</td>" +
      "<td>" + req.guests + "</td><td>" + req.total.toLocaleString("en-US") + "</td><td class='action-cell'></td>";
    const cell = row.querySelector(".action-cell");

    if (req.status === "Confirmed") {
      cell.innerHTML = "<span class='badge badge-good'>Confirmed</span>";
    } else if (req.status === "Declined") {
      cell.innerHTML = "<span class='badge badge-unsafe'>Declined</span> <small class='muted'>" + req.reason + "</small>";
    } else {
      cell.innerHTML =
        "<button class='btn btn-good btn-small'>Accept</button> " +
        "<button class='btn btn-danger btn-small'>Decline</button>" +
        "<div class='decline-box hidden'>" +
        "  <select><option value=''>Choose a reason…</option><option>Boat not available</option>" +
        "  <option>Too many guests</option><option>Weather / wind</option><option>Captain unavailable</option></select>" +
        "  <button class='btn btn-danger btn-small'>Confirm decline</button>" +
        "  <div class='error'></div>" +
        "</div>";

      const buttons = cell.querySelectorAll("button");
      buttons[0].addEventListener("click", function () { acceptRequest(req); });
      buttons[1].addEventListener("click", function () {
        cell.querySelector(".decline-box").classList.remove("hidden");
      });
      buttons[2].addEventListener("click", function () {
        const reason = cell.querySelector("select").value;
        if (reason === "") {
          cell.querySelector(".error").textContent = "Choose a reason"; // US7.2 AC3
          return;
        }
        req.status = "Declined";
        req.reason = reason;
        saveAll();
        renderRequests();
      });
    }
    tbody.appendChild(row);
  });
}

// US7.2 AC2: accepting confirms the request and marks the slot as booked
function acceptRequest(req) {
  req.status = "Confirmed";
  const slot = slots.find(function (s) { return s.date === req.date && s.start === req.time; });
  if (slot) {
    slot.booked = true;
  } else {
    slots.push({ date: req.date, start: req.time, end: addHours(req.time, 2), price: MY_BOAT.pricePerHour, booked: true });
  }
  saveAll();
  renderRequests();
  renderCalendar();
}

renderCalendar();
renderRequests();
