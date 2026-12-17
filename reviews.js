/* ==========================================================
   F8 Reviews & Ratings
   Owner: Ahmed Attia — 19002221
   User stories US8.1 (rate a trip) and US8.2 (read and sort reviews)
   ========================================================== */

const boat = getBoat(getParam("boat")) || getBoat("nour-el-nil");
const tripRef = getParam("trip");
const sortSelect = document.getElementById("sort");
const form = document.getElementById("review-form");

// The stars the user picked in the form: 0 = not rated yet
const myRating = { safety: 0, captain: 0, value: 0 };

// Boat picker, so every boat's reviews can be reached from the menu
const picker = document.getElementById("boat-picker");
BOATS.forEach(function (b) {
  picker.innerHTML += "<option value='" + b.id + "'>" + b.name + " (" + b.city + ")</option>";
});
picker.value = boat.id;
picker.addEventListener("change", function () {
  window.location.href = "reviews.html?boat=" + picker.value;
});

document.getElementById("title").textContent = "Reviews — " + boat.name;
document.getElementById("back-link").href = "boat.html?id=" + boat.id;

// Average of the three categories for one review
function overall(review) {
  return (review.safety + review.captain + review.value) / 3;
}

// US8.2 AC1: summary at the top
function renderSummary(reviews) {
  const rating = getBoatRating(boat.id);
  document.getElementById("avg").textContent = rating.count ? rating.average.toFixed(1) : "–";
  document.getElementById("avg-stars").textContent = starsText(rating.average);
  document.getElementById("count").textContent = rating.count + " reviews";

  let bars = "";
  ["safety", "captain", "value"].forEach(function (cat) {
    let sum = 0;
    reviews.forEach(function (r) { sum += r[cat]; });
    const avg = reviews.length ? sum / reviews.length : 0;
    bars +=
      "<div class='bar-row'><span>" + cat.charAt(0).toUpperCase() + cat.slice(1) + "</span>" +
      "<div class='progress'><div class='progress-fill' style='width:" + (avg / 5 * 100) + "%'></div></div>" +
      "<strong>" + avg.toFixed(1) + "</strong></div>";
  });
  document.getElementById("bars").innerHTML = bars;
}

// US8.2 AC1–AC3: the list, sorted
function renderList() {
  const reviews = getReviews(boat.id);
  renderSummary(reviews);

  const list = document.getElementById("list");

  if (reviews.length === 0) {
    list.innerHTML = "<div class='empty'>No reviews yet</div>";
    return;
  }

  if (sortSelect.value === "newest") {
    reviews.sort(function (a, b) { return b.date.localeCompare(a.date); });
  } else if (sortSelect.value === "highest") {
    reviews.sort(function (a, b) { return overall(b) - overall(a); });
  } else {
    reviews.sort(function (a, b) { return overall(a) - overall(b); });
  }

  list.innerHTML = "";
  reviews.forEach(function (r) {
    const initials = r.name.split(" ").map(function (w) { return w.charAt(0); }).join("").slice(0, 2);
    const card = document.createElement("div");
    card.className = "card review";
    card.innerHTML =
      "<div class='avatar small'>" + escapeHTML(initials) + "</div>" +
      "<div class='body'>" +
      "  <div class='row'><strong>" + escapeHTML(r.name) + "</strong><span class='stars'>" + starsText(overall(r)) + "</span></div>" +
      "  <div class='muted'>Trip: " + r.trip + " · " + formatDate(r.date) + "</div>" +
      "  <p>" + escapeHTML(r.comment) + "</p>" +
      "</div>";
    list.appendChild(card);
  });
}

/* ---------- Rate your trip (US8.1) ---------- */

// US8.1 AC3: the form only appears for one of my trips that is in the past
const myTrip = getBookings().find(function (b) {
  return b.ref === tripRef && b.mine && b.boatId === boat.id && b.status !== "Cancelled" &&
    hoursUntil(b.date, b.time) < 0;
});

if (myTrip && !myTrip.reviewed) {
  form.classList.remove("hidden");
  document.getElementById("review-hint").classList.add("hidden");
  document.getElementById("form-title").textContent = "Rate your trip (" + formatDate(myTrip.date) + ")";
}

// Build 5 star buttons for each category
document.querySelectorAll(".star-input").forEach(function (box) {
  const category = box.dataset.cat;
  for (let i = 1; i <= 5; i++) {
    const star = document.createElement("button");
    star.type = "button";
    star.textContent = "★";
    star.setAttribute("aria-label", i + " stars for " + category);
    star.addEventListener("click", function () {
      myRating[category] = i;
      // light up the stars up to the one clicked
      box.querySelectorAll("button").forEach(function (b, index) {
        b.classList.toggle("on", index < i);
      });
    });
    box.appendChild(star);
  }
});

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const error = document.getElementById("review-error");

  // US8.1 AC2: all three categories must be rated
  if (myRating.safety === 0 || myRating.captain === 0 || myRating.value === 0) {
    error.textContent = "Please rate all three categories";
    return;
  }
  error.textContent = "";

  // US8.1 AC1: save the review so it shows on the boat's page
  const userReviews = loadData("felucca_reviews", []);
  userReviews.push({
    boatId: boat.id,
    name: "You",
    date: myTrip.date,
    safety: myRating.safety,
    captain: myRating.captain,
    value: myRating.value,
    trip: myTrip.package || "Standard ride",
    comment: document.getElementById("comment").value.trim() || "(no comment)"
  });
  saveData("felucca_reviews", userReviews);

  // Remember that this trip has been reviewed
  const bookings = getBookings();
  bookings.find(function (b) { return b.ref === myTrip.ref; }).reviewed = true;
  saveBookings(bookings);

  form.innerHTML = "<h3>Thank you! ⭐</h3><p class='muted'>Your review is now on " + boat.name + "'s page.</p>";
  sortSelect.value = "newest";
  renderList();
});

sortSelect.addEventListener("change", renderList);
renderList();
