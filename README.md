# Felucca — PD3: Website + Live JavaScript API

**Sail when the wind says yes.** Book traditional Nile felucca rides in Cairo, Luxor and Aswan at fixed prices, with time slots ranked by the live wind forecast.

Course: Information & Communication Architecture (BINF 301), GIU · **Team ID: 11** · Team leader: Roqaya Aboshawaly (19003666)

## How to run

Open `index.html` in Chrome, or better, use the **Live Server** extension in VS Code (right-click `index.html` → *Open with Live Server*). No install or build step is needed. An internet connection is needed for the live wind data and the fonts.

## Live API

**Open-Meteo Forecast API**, which is free and needs no key: https://open-meteo.com/en/docs

```
https://api.open-meteo.com/v1/forecast?latitude=25.6872&longitude=32.6396
  &current=wind_speed_10m&hourly=wind_speed_10m,wind_direction_10m
  &daily=sunset&wind_speed_unit=kmh&timezone=Africa%2FCairo&forecast_days=16
```

The JSON returns `current.wind_speed_10m`, `hourly.time[]` with `hourly.wind_speed_10m[]`, and `daily.time[]` with `daily.sunset[]`. All the API code is in `js/weather.js`. `sailingScore()` turns wind speed into the team's score: **Good** 10–25 km/h, **Fair** 5–10 or 25–35, **Poor** under 5, **Unsafe** over 35.

| Page | What it uses the API for |
|---|---|
| Home | Live wind and today's sunset for Cairo, Luxor and Aswan |
| F1 Search | A sailing score for every time slot; Unsafe slots are greyed out |
| F3 Checkout | A wind badge for the chosen slot |
| F4 Packages | Sunset Sail boarding slot = 90 to 60 minutes before the live sunset time |
| F6 My Trips | A "Low wind expected" or "Unsafe wind" warning on upcoming trips |

If the API does not respond, every page still works and shows "Wind forecast unavailable".

## Features and owners

| # | Feature | Owner | Files |
|---|---|---|---|
| — | Home page, shared CSS & JS | Whole team (uploaded by Roqaya Aboshawaly) | `index.html`, `js/home.js`, `css/style.css`, `js/data.js`, `js/main.js`, `img/*` |
| — | Shared weather API code | Malak Islam Sakr — 19005116 | `js/weather.js` |
| F1 | Ride Search & Wind-Based Slots | Malak Islam Sakr — 19005116 | `search.html`, `js/search.js` |
| F2 | Boat & Captain Profiles | Ahmed Hany — 19004657 | `boat.html`, `js/boat.js` |
| F3 | Booking & Checkout | Mohamed Sherif — 19007729 | `checkout.html`, `js/checkout.js` |
| F4 | Sunset & Occasion Packages | Lujayne Baddour — 19005902 | `packages.html`, `js/packages.js` |
| F5 | Group Booking & Cost Split | Sama Hisham — 19004376 | `group.html`, `js/group.js` |
| F6 | My Trips | Hafsa Amr — 19006324 | `my-trips.html`, `js/my-trips.js` |
| F7 | Captain Dashboard | Roqaya Aboshawaly — 19003666 | `captain.html`, `js/captain.js` |
| F8 | Reviews & Ratings | Ahmed Attia — 19002221 | `reviews.html`, `js/reviews.js` |

Every page shows its owner's name and ID in the footer and in a comment on the first line of the file.

## How the pages share data

There is no server. Pages pass values to each other in the address (for example `checkout.html?boat=nour-el-nil&date=2026-12-08&time=14:00&guests=4`) and save bookings, reviews, group rides and captain slots in the browser with `localStorage` (`loadData` and `saveData` in `js/data.js`). On the first visit, demo trips, a demo group and demo requests are created relative to today's date, so every page has something to show.

**To reset the demo**, open the browser console (F12) and run `localStorage.clear()`, then refresh.

## Demo tips for the presentation

- **F3 "slot just taken":** open the same checkout link in two tabs, book in the first tab, then press Confirm & Pay in the second.
- **F5 invite link:** open the link from the Invite box in a new tab and join with a name. When the boat is full, the link shows "This ride is full".
- **F6 wind warning:** this depends on the real forecast. Trips at 10:00 are most likely to show "Low wind expected", because Nile mornings are calm.
- **F8:** go to My Trips → Past → "Write a Review". The form only appears for a past trip.
- Bring screenshots or a screen recording of the API working, in case the internet is down.

## Upload order (each member from their own GitHub account)

1. **Roqaya** creates the repository and uploads the shared files: `index.html`, `README.md`, `css/`, `img/`, `js/data.js`, `js/main.js`, `js/home.js`.
2. **Malak** uploads `js/weather.js`, `search.html` and `js/search.js`.
3. Each other member uploads their own two files from the table above.
4. Everyone pulls the latest version and checks that every menu link works before the deadline (Fri 11 Dec, 23:59).
