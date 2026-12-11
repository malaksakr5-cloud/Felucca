/* ==========================================================
   Felucca — shared data and helper functions
   Owner: Whole team — maintained by Roqaya Aboshawaly (19003666)
   Every page loads this file first.
   ========================================================== */

// The three cities and their coordinates (used by the weather API)
const CITIES = {
  Cairo: { lat: 30.0444, lon: 31.2357 },
  Luxor: { lat: 25.6872, lon: 32.6396 },
  Aswan: { lat: 24.0889, lon: 32.8998 }
};

// The time slots every boat offers each day
const SLOT_TIMES = ["10:00", "12:00", "14:00", "15:30", "17:00", "19:00"];

const SERVICE_FEE = 50;      // EGP added to every booking
const INCLUDED_GUESTS = 4;   // the hourly price covers up to 4 guests
const EXTRA_GUEST_FEE = 50;  // EGP for each guest over 4

const CAPTAINS = {
  reda: { name: "Capt. Reda Mahmoud", years: 22, languages: "Arabic, English, a little French",
    bio: "Grew up on the West Bank and learned to sail from his father. Knows where the wind picks up near Banana Island and waits for it before setting off." },
  hassan: { name: "Capt. Hassan Ali", years: 17, languages: "Arabic, English",
    bio: "Sails past Karnak every evening and knows every temple on the way." },
  hany: { name: "Capt. Hany Fathy", years: 12, languages: "Arabic, English, Italian",
    bio: "Small boat, big smile. Popular with couples and photographers." },
  mostafa: { name: "Capt. Mostafa Adel", years: 25, languages: "Arabic, English, German",
    bio: "Runs the biggest felucca in Luxor, great for families and school trips." },
  tarek: { name: "Capt. Tarek Nabil", years: 15, languages: "Arabic, English",
    bio: "Known in Zamalek for calm, smooth rides and good music on board." },
  samir: { name: "Capt. Samir Gad", years: 9, languages: "Arabic, English",
    bio: "Young captain who loves hosting small groups of friends at sunset." },
  fathy: { name: "Capt. Fathy Idris", years: 30, languages: "Arabic, Nubian, English",
    bio: "A Nubian captain who knows every island around Elephantine." },
  karim: { name: "Capt. Karim Mostafa", years: 4, languages: "Arabic, English",
    bio: "New on Felucca. Sails his father's boat from the Aswan corniche." }
};

// busySlots = times already taken every day. fullyBooked = no free slot for 14 days.
const BOATS = [
  { id: "nour-el-nil", name: "Nour El Nil", city: "Luxor", captain: "reda", capacity: 10, lifeJackets: 8,
    license: "LXR-0412", pricePerHour: 350, extras: ["Shade canopy", "Cushions", "Speaker"], busySlots: [] },
  { id: "karnak-wind", name: "Karnak Wind", city: "Luxor", captain: "hassan", capacity: 12, lifeJackets: 12,
    license: "LXR-0518", pricePerHour: 350, extras: ["Shade canopy", "Cushions"], busySlots: ["10:00"] },
  { id: "layla", name: "Layla", city: "Luxor", captain: "hany", capacity: 6, lifeJackets: 6,
    license: "LXR-0644", pricePerHour: 400, extras: ["Cushions", "Tea on board"], busySlots: ["17:00"] },
  { id: "sobek", name: "Sobek", city: "Luxor", captain: "mostafa", capacity: 20, lifeJackets: 20,
    license: "LXR-0702", pricePerHour: 320, extras: ["Shade canopy", "Table", "Speaker"], busySlots: [] },
  { id: "zamalek-star", name: "Zamalek Star", city: "Cairo", captain: "tarek", capacity: 12, lifeJackets: 12,
    license: "CAI-1187", pricePerHour: 300, extras: ["Shade canopy", "Speaker", "Cooler box"], busySlots: [] },
  { id: "el-rayyes", name: "El Rayyes", city: "Cairo", captain: "samir", capacity: 6, lifeJackets: 6,
    license: "CAI-0951", pricePerHour: 250, extras: ["Cushions"], busySlots: ["15:30"] },
  { id: "layali-el-nil", name: "Layali El Nil", city: "Cairo", captain: "tarek", capacity: 20, lifeJackets: 20,
    license: "CAI-1420", pricePerHour: 450, extras: ["Lights", "Speaker", "Table"], busySlots: [], fullyBooked: true },
  { id: "elephantine", name: "Elephantine", city: "Aswan", captain: "fathy", capacity: 8, lifeJackets: 8,
    license: "ASW-0233", pricePerHour: 280, extras: ["Nubian cushions", "Tea on board"], busySlots: ["10:00"] },
  { id: "amira", name: "Amira", city: "Aswan", captain: "karim", capacity: 10, lifeJackets: 10,
    license: null, pricePerHour: 220, extras: ["Cushions"], busySlots: [] }
];

const PACKAGES = [
  { id: "sunset", name: "Sunset Sail", cities: ["Cairo", "Luxor", "Aswan"], hours: 2, guests: 8, price: 600,
    includes: "Golden-hour ride, tea & dates" },
  { id: "birthday", name: "Birthday", cities: ["Cairo", "Luxor", "Aswan"], hours: 2, guests: 8, price: 1200,
    includes: "Decorations, music, cake table" },
  { id: "proposal", name: "Proposal", cities: ["Luxor", "Aswan"], hours: 2, guests: 8, price: 2500,
    includes: "Private boat, lanterns, ring moment" },
  { id: "dinner", name: "Dinner on Board", cities: ["Cairo", "Aswan"], hours: 2, guests: 8, price: 1800,
    includes: "Egyptian dinner for the group" }
];

const ADDONS = [
  { id: "cake", name: "Cake", price: 450 },
  { id: "photographer", name: "Photographer", price: 400 },
  { id: "oud", name: "Oud player", price: 700 },
  { id: "flowers", name: "Flowers & lanterns", price: 350 }
];

// Sample reviews already on the site. The boat "amira" has none on purpose.
const SAMPLE_REVIEWS = [
  { boatId: "nour-el-nil", name: "Mariam Khaled", date: "2026-11-24", safety: 5, captain: 5, value: 5, trip: "Sunset Sail",
    comment: "Reda waited ten minutes for the wind to pick up and it was worth it. Smooth, quiet, perfect sunset." },
  { boatId: "nour-el-nil", name: "Lukas Weber", date: "2026-11-18", safety: 4, captain: 4, value: 4, trip: "Standard ride",
    comment: "Fair price with no haggling, which was a relief. Life jackets were there but two short for a full boat." },
  { boatId: "nour-el-nil", name: "Hoda Samir", date: "2026-11-09", safety: 5, captain: 5, value: 5, trip: "Birthday",
    comment: "They set up the cake table on the deck. My mum loved it. Clean cushions and a good speaker." },
  { boatId: "nour-el-nil", name: "Ahmed Fawzy", date: "2026-10-30", safety: 4, captain: 3, value: 3, trip: "Standard ride",
    comment: "Wind dropped halfway and we drifted for a while. The captain was honest about it and gave us extra time." },
  { boatId: "karnak-wind", name: "Sarah Mitchell", date: "2026-11-02", safety: 5, captain: 5, value: 4, trip: "Standard ride",
    comment: "Hassan pointed out every temple. Great value." },
  { boatId: "karnak-wind", name: "Omar Kamal", date: "2026-10-18", safety: 4, captain: 5, value: 5, trip: "Sunset Sail",
    comment: "Perfect wind, we sailed all the way to Banana Island." },
  { boatId: "layla", name: "Nour Adel", date: "2026-11-20", safety: 5, captain: 5, value: 5, trip: "Proposal",
    comment: "She said yes! The lanterns looked amazing." },
  { boatId: "sobek", name: "Ahmed Gamal", date: "2026-11-01", safety: 5, captain: 4, value: 4, trip: "Birthday",
    comment: "Big boat, fit our whole family." },
  { boatId: "zamalek-star", name: "Mariam Hossam", date: "2026-11-12", safety: 5, captain: 4, value: 5, trip: "Birthday",
    comment: "Great music and the boat was very clean." },
  { boatId: "zamalek-star", name: "Tom Baker", date: "2026-10-05", safety: 4, captain: 4, value: 3, trip: "Standard ride",
    comment: "Nice, a bit slow because the wind was weak." },
  { boatId: "el-rayyes", name: "Hana Saleh", date: "2026-11-15", safety: 4, captain: 5, value: 5, trip: "Standard ride",
    comment: "Cheap and fun for a small group." },
  { boatId: "layali-el-nil", name: "Karim Tawfik", date: "2026-11-19", safety: 5, captain: 5, value: 4, trip: "Dinner on Board",
    comment: "Dinner was delicious and the lights were beautiful." },
  { boatId: "elephantine", name: "Nada Farouk", date: "2026-11-08", safety: 5, captain: 5, value: 5, trip: "Sunset Sail",
    comment: "Fathy told us stories about every island. Best part of Aswan." },
  { boatId: "elephantine", name: "Klaus Richter", date: "2026-10-22", safety: 5, captain: 5, value: 4, trip: "Standard ride",
    comment: "Very professional and safe." }
];

/* ---------- Finding things ---------- */

function getBoat(id) {
  return BOATS.find(function (boat) { return boat.id === id; });
}

function getCaptain(id) {
  return CAPTAINS[id];
}

function getPackage(id) {
  return PACKAGES.find(function (pkg) { return pkg.id === id; });
}

function getAddon(id) {
  return ADDONS.find(function (addon) { return addon.id === id; });
}

// Reads a value from the page address, e.g. getParam("city") on search.html?city=Luxor
function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

/* ---------- Saving data in the browser (localStorage) ---------- */

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback; // storage blocked: just use the default value
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.log("Could not save", key);
  }
}

/* ---------- Dates and money ---------- */

// Turns a Date into "2026-12-06"
function toISODate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function todayISO() {
  return toISODate(new Date());
}

// addDays("2026-12-06", 3) gives "2026-12-09"
function addDays(isoDate, days) {
  const date = new Date(isoDate + "T00:00");
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

// formatDate("2026-12-06") gives "Sun 6 Dec"
function formatDate(isoDate) {
  const date = new Date(isoDate + "T00:00");
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

// Hours from now until a date + time (negative if it is in the past)
function hoursUntil(isoDate, time) {
  const when = new Date(isoDate + "T" + time);
  return (when - new Date()) / (1000 * 60 * 60);
}

function formatEGP(amount) {
  return Math.round(amount).toLocaleString("en-US") + " EGP";
}

// Makes text typed by a user safe to put inside innerHTML
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function starsText(rating) {
  const full = Math.round(rating);
  return "★★★★★".slice(0, full) + "☆☆☆☆☆".slice(0, 5 - full);
}

/* ---------- Bookings (shared by F1, F3, F6, F8) ---------- */

// First visit: create some demo trips relative to today so every page has data
function createDemoBookings() {
  const today = todayISO();
  return [
    { ref: "FL-48213", boatId: "nour-el-nil", date: addDays(today, 2), time: "14:00", guests: 4, hours: 1.5,
      total: 575, name: "You", status: "Confirmed", mine: true },
    { ref: "FL-48377", boatId: "elephantine", date: addDays(today, 5), time: "17:00", guests: 4, hours: 2,
      total: 650, name: "You", status: "Confirmed", mine: true },
    { ref: "FL-47120", boatId: "nour-el-nil", date: addDays(today, -12), time: "15:30", guests: 2, hours: 1,
      total: 400, name: "You", status: "Confirmed", mine: true },
    { ref: "FL-46555", boatId: "elephantine", date: addDays(today, -30), time: "17:00", guests: 3, hours: 2,
      total: 610, name: "You", status: "Confirmed", mine: true },
    // a booking by another customer, so some slots are already taken
    { ref: "FL-48400", boatId: "nour-el-nil", date: addDays(today, 2), time: "17:00", guests: 6, hours: 1,
      total: 400, name: "Another customer", status: "Confirmed", mine: false }
  ];
}

function getBookings() {
  let bookings = loadData("felucca_bookings", null);
  if (bookings === null) {
    bookings = createDemoBookings();
    saveData("felucca_bookings", bookings);
  }
  return bookings;
}

function saveBookings(bookings) {
  saveData("felucca_bookings", bookings);
}

// True if a boat is not free at this date and time
function isSlotTaken(boatId, date, time) {
  const boat = getBoat(boatId);
  if (boat.busySlots.includes(time)) return true;
  return getBookings().some(function (b) {
    return b.boatId === boatId && b.date === date && b.time === time && b.status !== "Cancelled";
  });
}

/* ---------- Reviews (shared by F1, F2, F8) ---------- */

function getReviews(boatId) {
  const userReviews = loadData("felucca_reviews", []);
  return SAMPLE_REVIEWS.concat(userReviews).filter(function (r) { return r.boatId === boatId; });
}

// Returns { average: 4.6, count: 4 } for one boat
function getBoatRating(boatId) {
  const reviews = getReviews(boatId);
  if (reviews.length === 0) return { average: 0, count: 0 };
  let sum = 0;
  reviews.forEach(function (r) { sum += (r.safety + r.captain + r.value) / 3; });
  return { average: sum / reviews.length, count: reviews.length };
}
