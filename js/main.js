// Scroll highlighting: underline the menu link for the section on screen
const navLinks = document.querySelectorAll(".nav-list a");
const sections = document.querySelectorAll("main section[id]");

function setActiveLink(sectionId) {
  navLinks.forEach((link) => {
    if (link.getAttribute("href") === "#" + sectionId) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

// Watch a line across the middle of the screen
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      setActiveLink(entry.target.id);
    }
  });
}, { rootMargin: "-50% 0px -50% 0px" });

sections.forEach((section) => sectionObserver.observe(section));

// The last section is short, so highlight it at the bottom of the page
window.addEventListener("scroll", () => {
  const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
  if (atBottom) {
    setActiveLink(sections[sections.length - 1].id);
  }
});

// Age check: ask once per visit before showing the site
const ageGate = document.querySelector("#age-gate");

if (sessionStorage.getItem("ageVerified") !== "yes") {
  ageGate.showModal();
}

document.querySelector("#age-yes").addEventListener("click", () => {
  sessionStorage.setItem("ageVerified", "yes");
  ageGate.close();
});

document.querySelector("#age-no").addEventListener("click", () => {
  document.querySelector("#age-title").textContent = "Sorry, you can't enter yet.";
  document.querySelector(".age-text").textContent = "This site is only for visitors aged 18 or older. Come back when you're of age!";
  document.querySelector(".age-buttons").hidden = true;
});

// Don't let visitors skip the check with the Escape key
ageGate.addEventListener("close", () => {
  if (sessionStorage.getItem("ageVerified") !== "yes") {
    ageGate.showModal();
  }
});

// Beer filter: show only the chosen style
const filterButtons = document.querySelectorAll(".filters button");
const beerCards = document.querySelectorAll(".beer-card");
const beerCount = document.querySelector("#beer-count");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    let shown = 0;

    // Mark the clicked button as selected
    filterButtons.forEach((otherButton) => {
      otherButton.setAttribute("aria-pressed", otherButton === button ? "true" : "false");
    });

    // Hide the beers that don't match
    beerCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.style === filter;
      card.hidden = !matches;
      if (matches) {
        shown++;
      }
    });

    beerCount.textContent = filter === "all"
      ? "Showing all " + shown + " beers"
      : "Showing " + shown + " " + filter + " beers";
  });
});