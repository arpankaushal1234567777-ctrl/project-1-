// Basic JSON-based admin authentication and simple event management.
// NOTE: This is suitable only for demos on a trusted environment,
// because all data lives on the client side.

const AUTH_STORAGE_KEY = "bskkm_admin_session";
const EVENTS_STORAGE_KEY = "bskkm_events";

async function fetchAuthConfig() {
  try {
    const response = await fetch("auth.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`auth.json not found (status ${response.status})`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to load auth.json:", error);
    throw error;
  }
}

function saveSession(admin) {
  localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({
      username: admin.username,
      role: admin.role,
      loggedInAt: new Date().toISOString(),
    })
  );
}

function getSession() {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

function requireAuthForAddEvent() {
  const session = getSession();
  if (!session) {
    window.location.href = "index.html";
  }
}

// Login page logic
async function handleLoginSubmit(event) {
  event.preventDefault();
  const statusEl = document.getElementById("loginStatus");
  if (statusEl) {
    statusEl.textContent = "";
    statusEl.className = "status";
  }

  const username = document.getElementById("username")?.value.trim();
  const password = document.getElementById("password")?.value;

  if (!username || !password) {
    if (statusEl) {
      statusEl.textContent = "Please fill in both fields.";
      statusEl.classList.add("error");
    }
    return;
  }

  try {
    const config = await fetchAuthConfig();
    const admins = Array.isArray(config.admins) ? config.admins : [];
    const match = admins.find(
      (admin) => admin.username === username && admin.password === password
    );

    if (!match) {
      if (statusEl) {
        statusEl.textContent = "Invalid credentials. Please try again.";
        statusEl.classList.add("error");
      }
      return;
    }

    saveSession(match);
    if (statusEl) {
      statusEl.textContent = "Login successful. Redirecting…";
      statusEl.classList.add("success");
    }
    setTimeout(() => {
      window.location.href = "add-event.html";
    }, 700);
  } catch (error) {
    if (statusEl) {
      statusEl.textContent = "Unable to verify credentials (auth.json missing?).";
      statusEl.classList.add("error");
    }
  }
}

// Simple event management using localStorage on add-event page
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

function saveEvents(events) {
  localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
}

function renderEvents() {
  const tbody = document.getElementById("eventsTbody");
  const badge = document.getElementById("eventCountBadge");
  if (!tbody) return;

  const events = loadEvents();

  tbody.innerHTML = "";
  if (!events.length) {
    const row = document.createElement("tr");
    row.className = "empty";
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "No events yet. Add the first event using the form.";
    row.appendChild(cell);
    tbody.appendChild(row);
  } else {
    events.forEach((ev) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${ev.title || ""}</td>
        <td>${ev.date || ""}</td>
        <td>${ev.venue || ""}</td>
        <td>${ev.description || ""}</td>
      `;
      tbody.appendChild(row);
    });
  }

  if (badge) {
    badge.textContent = `${events.length} event${events.length === 1 ? "" : "s"}`;
  }
}

function handleEventFormSubmit(event) {
  event.preventDefault();
  const statusEl = document.getElementById("eventStatus");
  if (statusEl) {
    statusEl.textContent = "";
    statusEl.className = "status";
  }

  const title = document.getElementById("title")?.value.trim();
  const date = document.getElementById("date")?.value;
  const venue = document.getElementById("venue")?.value.trim();
  const description = document.getElementById("description")?.value.trim();

  if (!title || !date || !venue) {
    if (statusEl) {
      statusEl.textContent = "Title, date, and venue are required.";
      statusEl.classList.add("error");
    }
    return;
  }

  const events = loadEvents();
  events.push({ title, date, venue, description });
  saveEvents(events);
  renderEvents();

  const form = document.getElementById("eventForm");
  if (form instanceof HTMLFormElement) {
    form.reset();
  }

  if (statusEl) {
    statusEl.textContent = "Event saved locally.";
    statusEl.classList.add("success");
  }
}

// Attach logic depending on which admin page is loaded
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("adminLoginForm");
  const eventForm = document.getElementById("eventForm");
  const logoutBtn = document.getElementById("logoutBtn");

  if (loginForm) {
    loginForm.addEventListener("submit", handleLoginSubmit);
  }

  if (eventForm) {
    requireAuthForAddEvent();
    eventForm.addEventListener("submit", handleEventFormSubmit);
    renderEvents();
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      clearSession();
      window.location.href = "index.html";
    });
  }
});

