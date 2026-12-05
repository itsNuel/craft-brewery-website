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