/* ==========================================================
   F5 Group Booking & Cost Split
   Owner: Sama Hisham — 19004376
   User stories US5.1 (invite link) and US5.2 (split the cost)
   ========================================================== */

const RIDE_HOURS = 2; // every group ride is 2 hours

// A demo group for the first visit: the ride is about 23 hours away
function createDemoGroup() {
  const now = new Date();
  const hour = String(now.getHours()).padStart(2, "0") + ":00";
  const names = ["You (organizer)", "Nada Fouad", "Youssef Amr", "Salma Tarek", "Omar Khaled", "Mariam Hossam", "Karim Wael"];
  const paid = [true, true, false, true, false, true, true];
  return {
    code: "BKQ2X",
    name: "CS Club Sail",
    boatId: "zamalek-star",
    date: addDays(todayISO(), 1),
    time: hour,
    members: names.map(function (n, i) { return { name: n, paid: paid[i] }; })
  };
}

let group = loadData("felucca_group", null);
if (group === null) {
  group = createDemoGroup();
  saveData("felucca_group", group);
}

// Show everything about the group
function render() {
  const boat = getBoat(group.boatId);
  const total = boat.pricePerHour * RIDE_HOURS;
  const share = total / group.members.length;

  document.getElementById("group-title").textContent = "Group ride: " + group.name;
  document.getElementById("group-info").textContent =
    boat.name + " · " + boat.city + " · " + formatDate(group.date) + ", " + group.time + " · organizer: you";

  // Invite link (US5.1 AC1)
  const link = window.location.origin + window.location.pathname + "?join=" + group.code;
  document.getElementById("invite-link").value = link;

  // Seats (US5.1 AC2)
  const filled = group.members.length;
  document.getElementById("seats-text").textContent = filled + " of " + boat.capacity + " seats filled";
  document.getElementById("seats-bar").style.width = (filled / boat.capacity * 100) + "%";

  // Money (US5.2 AC1 and AC2)
  let paidCount = 0;
  group.members.forEach(function (m) { if (m.paid) paidCount++; });
  const collected = share * paidCount;

  document.getElementById("total").textContent = formatEGP(total);
  document.getElementById("share").textContent = formatEGP(share);
  document.getElementById("collected").textContent = formatEGP(collected);
  document.getElementById("remaining").textContent = formatEGP(total - collected);

  // Members table
  const tbody = document.getElementById("members");
  tbody.innerHTML = "";
  group.members.forEach(function (member, index) {
    const row = document.createElement("tr");
    row.innerHTML =
      "<td>" + escapeHTML(member.name) + "</td>" +
      "<td>" + formatEGP(share) + "</td>" +
      "<td><span class='badge " + (member.paid ? "badge-good'>Paid" : "badge-fair'>Unpaid") + "</span></td>" +
      "<td><button class='btn btn-secondary btn-small'>" + (member.paid ? "Mark Unpaid" : "Mark Paid") + "</button></td>";
    row.querySelector("button").addEventListener("click", function () {
      group.members[index].paid = !group.members[index].paid;
      saveData("felucca_group", group);
      render();
    });
    tbody.appendChild(row);
  });

  // US5.2 AC3: less than 24 hours to go and some people have not paid
  const unpaid = group.members.length - paidCount;
  const hoursLeft = hoursUntil(group.date, group.time);
  const warning = document.getElementById("unpaid-warning");
  if (unpaid > 0 && hoursLeft > 0 && hoursLeft < 24) {
    warning.textContent = "⚠ Under 24 h to go: " + unpaid + (unpaid === 1 ? " person hasn't" : " people haven't") + " paid yet";
    warning.classList.remove("hidden");
  } else {
    warning.classList.add("hidden");
  }

  renderJoinBox(boat);
}

// The invite page: shown when the address has ?join=CODE
function renderJoinBox(boat) {
  if (getParam("join") !== group.code) return;

  document.getElementById("join-box").classList.remove("hidden");
  document.getElementById("join-title").textContent = group.name;

  const isFull = group.members.length >= boat.capacity;
  document.getElementById("join-form-area").classList.toggle("hidden", isFull);
  document.getElementById("join-full").classList.toggle("hidden", !isFull);
}

// A friend joins (US5.1 AC2 and AC3)
document.getElementById("join-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const nameInput = document.getElementById("join-name");
  const name = nameInput.value.trim();
  const boat = getBoat(group.boatId);

  if (name === "") {
    document.getElementById("join-error").textContent = "Enter your name";
    return;
  }
  if (group.members.length >= boat.capacity) {
    render(); // shows "This ride is full"
    return;
  }

  group.members.push({ name: name, paid: false });
  saveData("felucca_group", group);
  nameInput.value = "";
  document.getElementById("join-error").textContent = "";
  render();
});

// Copy the invite link
document.getElementById("copy-btn").addEventListener("click", function () {
  const linkInput = document.getElementById("invite-link");
  const message = document.getElementById("copy-msg");
  linkInput.select();
  navigator.clipboard.writeText(linkInput.value)
    .then(function () { message.textContent = "Link copied! Send it to your friends."; })
    .catch(function () { message.textContent = "Press Ctrl+C to copy the selected link."; });
});

/* ---------- Create a new group ride (US5.1 AC1) ---------- */
const boatSelect = document.getElementById("new-boat");
const timeSelect = document.getElementById("new-time");
const dateInput = document.getElementById("new-date");

BOATS.forEach(function (b) {
  if (!b.fullyBooked) {
    boatSelect.innerHTML += "<option value='" + b.id + "'>" + b.name + " (" + b.city + ", up to " + b.capacity + ")</option>";
  }
});
SLOT_TIMES.forEach(function (t) { timeSelect.innerHTML += "<option>" + t + "</option>"; });
dateInput.value = addDays(todayISO(), 3);
dateInput.min = todayISO();

document.getElementById("create-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const name = document.getElementById("new-name").value.trim();
  const error = document.getElementById("create-error");

  if (name === "") {
    error.textContent = "Give your ride a name";
    return;
  }
  if (dateInput.value < todayISO()) {
    error.textContent = "Choose a date in the future";
    return;
  }
  error.textContent = "";

  group = {
    code: makeCode(),
    name: name,
    boatId: boatSelect.value,
    date: dateInput.value,
    time: timeSelect.value,
    members: [{ name: "You (organizer)", paid: false }]
  };
  saveData("felucca_group", group);
  history.replaceState(null, "", "group.html"); // remove any old ?join= from the address
  document.getElementById("join-box").classList.add("hidden");
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// A random 5-letter invite code, e.g. "BKQ2X"
function makeCode() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  return code;
}

render();
