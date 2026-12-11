/* ==========================================================
   F2 Boat & Captain Profiles
   Owner: Ahmed Hany — 19004657
   User stories US2.1 (safety details) and US2.2 (captain)
   ========================================================== */

const boat = getBoat(getParam("id"));

if (!boat) {
  // US2.1 AC3: a link to a boat that does not exist
  document.getElementById("not-found").classList.remove("hidden");
} else {
  showProfile();
}

function showProfile() {
  document.getElementById("profile").classList.remove("hidden");
  document.title = boat.name + " — Felucca";

  // Keep the search the user came from, so "Back" and "Book" remember it
  const date = getParam("date") || "";
  const time = getParam("time") || "";
  const guests = getParam("guests") || "";
  document.getElementById("back-link").href = "search.html?city=" + boat.city + (date ? "&date=" + date + "&guests=" + guests : "");

  // Name, badges and rating
  document.getElementById("boat-name").textContent = boat.name;
  document.getElementById("crumb").textContent = "Rides › " + boat.city + " › " + boat.name;
  let badges = "<span class='badge'>" + boat.city + "</span> ";
  if (boat.license) badges = "<span class='badge badge-good'>✓ Licensed</span> " + badges;
  document.getElementById("badges").innerHTML = badges;

  const rating = getBoatRating(boat.id);
  document.getElementById("stars").textContent = starsText(rating.average);
  const reviewsLink = document.getElementById("reviews-link");
  reviewsLink.href = "reviews.html?boat=" + boat.id;
  reviewsLink.textContent = rating.count ? rating.average.toFixed(1) + " · " + rating.count + " reviews" : "No reviews yet";

  // Safety box (US2.1)
  let safety = "<p>Capacity: " + boat.capacity + " guests</p>";
  if (boat.lifeJackets < boat.capacity) {
    safety += "<p class='alert alert-danger'>⚠ Life jackets: " + boat.lifeJackets + " for " + boat.capacity + " seats</p>";
  } else {
    safety += "<p>Life jackets: " + boat.lifeJackets + " (one for every seat)</p>";
  }
  safety += "<p>License no.: " + (boat.license || "Not on file") + "</p>";
  safety += "<p class='muted'>" + boat.extras.join(" · ") + "</p>";
  document.getElementById("safety").innerHTML = safety;

  document.getElementById("price").textContent = boat.pricePerHour + " EGP / hour";

  // Book button (US2.2 AC2 and AC3)
  const bookButton = document.getElementById("book-btn");
  if (boat.fullyBooked) {
    bookButton.classList.add("hidden");
    document.getElementById("fully-booked").classList.remove("hidden");
  } else {
    bookButton.href = "checkout.html?boat=" + boat.id + "&date=" + date + "&time=" + time + "&guests=" + guests;
  }

  // Captain card (US2.2 AC1)
  const captain = getCaptain(boat.captain);
  const words = captain.name.replace("Capt. ", "").split(" ");
  document.getElementById("captain-avatar").textContent = words[0].charAt(0) + words[1].charAt(0); // e.g. "RM"
  document.getElementById("captain-name").textContent = captain.name + " (Rayyes)";
  document.getElementById("captain-info").textContent =
    captain.years + " years sailing · Speaks " + captain.languages +
    (rating.count ? " · Rated " + rating.average.toFixed(1) + " ★" : "");
  document.getElementById("captain-bio").textContent = captain.bio;
}

// Photo gallery: clicking a small photo shows it as the big photo
const thumbs = document.querySelectorAll("#thumbs .boat-img");
const mainPhoto = document.getElementById("main-photo");

thumbs.forEach(function (thumb) {
  thumb.addEventListener("click", function () {
    thumbs.forEach(function (t) { t.classList.remove("active"); });
    thumb.classList.add("active");
    mainPhoto.className = "boat-img gallery-main " + thumb.dataset.style;
  });
});
