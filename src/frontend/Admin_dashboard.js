// ============================================================
// DATA
// ============================================================

// List of all users in the system
let allUsers = [];
// Users available for the currently selected slot
let currentSlotUsers = [];

async function fetchAllUsers() {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const response = await fetch(API_USERS, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (response.ok) {
      allUsers = await response.json();
      populateUserFilter();
    } else {
      console.error("Failed to fetch users:", response.statusText);
    }
  } catch (error) {
    console.error("Error fetching users:", error);
  }
}

// List of all events
let events = [];

// Fetch events from the API
async function fetchEvents(dateFilter = "", usersFilter = "") {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  try {
    let url = API_EVENTS;
    const params = new URLSearchParams();
    if (dateFilter) params.append("date", dateFilter);
    if (usersFilter) params.append("users", usersFilter);

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (response.ok) {
      events = await response.json();
      renderEvents(events);
    } else {
      console.error("Failed to fetch events:", response.statusText);
    }
  } catch (error) {
    console.error("Error fetching events:", error);
  }
}

// ============================================================
// RENDER EVENTS
// Build and display the list of events on the dashboard
// ============================================================
function renderEvents(list) {
  let container = document.getElementById("events-list");
  container.innerHTML = ""; // Clear old content

  if (list.length === 0) {
    container.innerHTML = "<p style='color:#888;padding:10px'>No events found.</p>";
    return;
  }

  list.forEach(event => {
    const div = document.createElement("div");
    div.className = "event";

    let year = "", month = "", day = "";
    if (event.date) {
      const parts = event.date.split("-");
      if (parts.length === 3) {
        year = parts[0];
        const mIndex = parseInt(parts[1], 10) - 1;
        const mNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
        month = mNames[mIndex] || parts[1];
        day = parts[2];
      }
    }

    const eventId = event.id || event.eventId;
    const title = event.title || event.description;

    const displayTime = event.time ? formatAMPM(event.time) : "";

    div.innerHTML = `
      <div class="event-left">
        <div class="date-box">
          <b class="date-day">${day}</b>
          <span class="date-month">${month}</span>
          <span class="date-year">${year}</span>
        </div>
        <div class="event-info">
          <b>${title}</b>
          <div class="event-time">${displayTime}</div>
        </div>
      </div>
      <div class="actions">
        <button class="btn-action btn-comment" onclick="openCommentModal('${eventId}')">COMMENT</button>
        <button class="btn-action btn-show-invited" onclick="showInvited('${eventId}')">SHOW ALL INVITED USERS</button>
        <button class="btn-action btn-show-comments" onclick="showComments('${eventId}')">SHOW ALL COMMENTS</button>
      </div>`;

    container.appendChild(div);
  });
}

function formatAMPM(time24) {
  let [h, m] = time24.split(":");
  let hh = parseInt(h);
  let ampm = hh >= 12 ? "PM" : "AM";
  hh = hh % 12;
  hh = hh ? hh : 12; 
  return `${String(hh).padStart(2, '0')}:${m} ${ampm}`;
}


// ============================================================
// FILTERS
// ============================================================

// Show or hide the date input
function toggleDateFilter() {
  let el = document.getElementById("filterDate");
  if (el.style.display === "none") {
    el.style.display = "inline-block";
  } else {
    el.style.display = "none";
  }
}

// Show or hide the user filter dropdown
function toggleUserFilter() {
  let el = document.getElementById("filterUser");
  if (el.style.display === "none") {
    el.style.display = "inline-block";
  } else {
    el.style.display = "none";
  }
}

// Filter the events list based on selected date and/or user
function applyFilters() {
  let dateVal = document.getElementById("filterDate").value;
  let userVal = document.getElementById("filterUser").value;
  fetchEvents(dateVal, userVal);
}

// Fill the "Filter by User" dropdown with all users
function populateUserFilter() {
  let sel = document.getElementById("filterUser");
  sel.innerHTML = '<option value="">All Users</option>';

  for (let i = 0; i < allUsers.length; i++) {
    let u = allUsers[i];
    let opt = document.createElement("option");
    opt.value       = u.userId || u.username;
    opt.textContent = u.username + " - " + u.email;
    sel.appendChild(opt);
  }
}




// ============================================================
// INVITED USERS PANEL
// Show all invited users for a specific event
// ============================================================
function showInvited(id) {
  // Find the event with this id
  let ev = null;
  for (let i = 0; i < events.length; i++) {
    if ((events[i].eventId || events[i].id) === id) {
      ev = events[i];
      break;
    }
  }

  let list = document.getElementById("invitedPanelList");
  list.innerHTML = "";

  let invitedList = ev ? (ev.invitedUsers || ev.invited || []) : [];

  if (invitedList.length === 0) {
    list.innerHTML = "<p style='color:#888;padding:14px'>No invited users.</p>";
  } else {
    let grid = document.createElement("div");
    grid.className = "invited-grid";

    for (let i = 0; i < invitedList.length; i++) {
      let userObj = invitedList[i];
      
      // If the API returns objects { userId, username, email }
      // we use them directly. If it's the old array of strings, we map them.
      if (typeof userObj === "string") {
        let username = userObj;
        userObj = null;
        for (let j = 0; j < allUsers.length; j++) {
          if (allUsers[j].username === username) {
            userObj = allUsers[j];
            break;
          }
        }
      }

      if (userObj) {
        let card = document.createElement("div");
        card.className = "invited-card";
        card.innerHTML =
          '<div class="invited-username">' + (userObj.username || "Unknown") + '</div>' +
          '<div class="invited-email">'    + (userObj.email || "")    + '</div>';
        grid.appendChild(card);
      }
    }

    list.appendChild(grid);
  }

  document.getElementById("invitedPanel").style.display = "block";
}

function closeInvitedPanel() {
  document.getElementById("invitedPanel").style.display = "none";
}


// ============================================================
// CLOSE ON OUTSIDE CLICK
// ============================================================
document.addEventListener("click", function(e) {
  // Close overlays when clicking their dark background
  if (e.target === document.getElementById("invitedPanel"))  closeInvitedPanel();
});


// START — runs when the page first loads
// ============================================================
fetchAllUsers();           // fetch all users and fill the users filter dropdown
fetchEvents();             // fetch and show all events on the dashboard