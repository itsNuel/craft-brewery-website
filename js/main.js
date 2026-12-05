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

// Tasting flight: pick up to four beers to try
const addButtons = document.querySelectorAll(".add-beer");
const flightList = document.querySelector("#flight-list");
const flightMessage = document.querySelector("#flight-message");
const maxBeers = 4;
let flight = [];

function getBeerName(button) {
  return button.closest(".beer-card").querySelector("h3").textContent;
}

function updateFlight() {
  // Rebuild the list from the flight array
  flightList.replaceChildren();

  flight.forEach((beerName) => {
    const item = document.createElement("li");
    item.textContent = beerName;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-beer";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", "Remove " + beerName);
    removeButton.addEventListener("click", () => {
      flight = flight.filter((name) => name !== beerName);
      updateFlight();
    });

    item.append(removeButton);
    flightList.append(item);
  });

  // Tell the visitor where they're at
  if (flight.length === 0) {
    flightMessage.textContent = "Your flight is empty.";
  } else if (flight.length === maxBeers) {
    flightMessage.textContent = "Your flight is full! Show this list at the bar.";
  } else {
    flightMessage.textContent = flight.length + " of " + maxBeers + " beers chosen.";
  }

  // Update the buttons on the beer cards
  addButtons.forEach((button) => {
    const added = flight.includes(getBeerName(button));
    button.textContent = added ? "Added" : "Add to flight";
    button.disabled = added || flight.length === maxBeers;
  });
}

addButtons.forEach((button) => {
  button.addEventListener("click", () => {
    flight.push(getBeerName(button));
    updateFlight();
  });
});

// Open now status: show whether the taproom is open, in Calgary time
const openStatus = document.querySelector("#open-status");
const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Hours for each day in 24-hour time, starting with Sunday (null means closed)
const openingHours = [
  { open: 12, close: 20 },
  null,
  null,
  { open: 15, close: 22 },
  { open: 15, close: 22 },
  { open: 12, close: 23 },
  { open: 12, close: 23 },
];

function formatHour(hour) {
  if (hour === 12) {
    return "12 pm";
  }
  return hour > 12 ? (hour - 12) + " pm" : hour + " am";
}

function updateOpenStatus() {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Edmonton" }));
  const today = now.getDay();
  const hour = now.getHours();
  const todayHours = openingHours[today];

  // Open right now
  if (todayHours && hour >= todayHours.open && hour < todayHours.close) {
    openStatus.textContent = "Open now until " + formatHour(todayHours.close);
    openStatus.classList.remove("closed");
    return;
  }

  openStatus.classList.add("closed");

  // Opens later today
  if (todayHours && hour < todayHours.open) {
    openStatus.textContent = "Closed now. Opens today at " + formatHour(todayHours.open);
    return;
  }

  // Find the next day we're open
  for (let i = 1; i <= 7; i++) {
    const nextDay = (today + i) % 7;
    if (openingHours[nextDay]) {
      const dayName = i === 1 ? "tomorrow" : dayNames[nextDay];
      openStatus.textContent = "Closed now. Opens " + dayName + " at " + formatHour(openingHours[nextDay].open);
      return;
    }
  }
}

updateOpenStatus();
setInterval(updateOpenStatus, 60000);