const EVENTS_STORAGE_KEY = "bskkm_events";

// Mobile navigation toggle
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
  });

  navLinks.addEventListener("click", (event) => {
    const target = event.target;
    if (target.tagName === "A") {
      navLinks.classList.remove("active");
    }
  });
}

function loadEvents() {
  const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function renderHomeEvents() {
  const container = document.getElementById("eventContainer");
  if (!container) return;

  const events = loadEvents();
  container.innerHTML = "";

  const source =
    events.length > 0
      ? events
      : [
          {
            title: "Community Gathering",
            date: "20 March 2026",
            venue: "Jaipur, Rajasthan",
          },
          {
            title: "Youth Workshop",
            date: "05 April 2026",
            venue: "Kota, Rajasthan",
          },
        ];

  source.forEach((ev) => {
    const card = document.createElement("div");
    card.className = "event-card";
    card.innerHTML = `
      <h3>${ev.title || "Event"}</h3>
      <p>Date: ${ev.date || "TBA"}</p>
      ${ev.venue ? `<p>Venue: ${ev.venue}</p>` : ""}
      <button class="btn-small">View Details</button>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll(".btn-small").forEach((button) => {
    button.addEventListener("click", () => {
      const title =
        button.closest(".event-card")?.querySelector("h3")?.textContent ??
        "Event";
      alert(`More details about "${title}" will be available soon.`);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderHomeEvents();
});

