/* ==========================================================
   Felucca — shared page behaviour (every page)
   Owner: Whole team — maintained by Roqaya Aboshawaly (19003666)
   ========================================================== */

// Phone menu: the ☰ button shows and hides the navigation links
const menuButton = document.querySelector(".menu-btn");
const navLinks = document.querySelector(".nav-links");

if (menuButton) {
  menuButton.addEventListener("click", function () {
    navLinks.classList.toggle("open");
  });
}
