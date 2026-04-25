let events = [];

const container = document.getElementById("events");

// ============================================================
// RENDER EVENTS
// Build and display the list of events on the dashboard
// ============================================================
function renderEvents(list) {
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

    div.innerHTML =
      '<div class="event-left">' +
        '<div class="date-box">' +
          '<b class="date-day">'      + day   + '</b>' +
          '<span class="date-month">' + month + '</span>' +
          '<span class="date-year">'  + year  + '</span>' +
        '</div>' +
        '<div class="event-info">' +
          '<b> ' + title + '</b>' +
          '<div class="event-time"> ' + event.time + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn-action btn-comment"       onclick="openCommentModal(\''    + eventId + '\')">COMMENT</button>' +
        '<button class="btn-action btn-show-comments" onclick="showComments(\'' + eventId + '\')">SHOW ALL COMMENTS</button>' +
      '</div>';

    container.appendChild(div);
  });
}

async function fetchEvents(dateFilter = "") {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  // Decode token to get username and update the UI
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.username) {
      const usernameElement = document.getElementById("username");
      if (usernameElement) usernameElement.textContent = payload.username;
      
      // Also update the avatar initial
      const avatarElement = document.getElementById("avatar");
      if (avatarElement) avatarElement.textContent = payload.username.charAt(0).toUpperCase();
    }
    if(localStorage.getItem("userEmail")){
      const emailElement = document.getElementById("email");
      if(emailElement) emailElement.textContent = localStorage.getItem("userEmail");
    }
  } catch (e) {
    console.error("Error decoding token for user data:", e);
  }

  try {
    const url = dateFilter ? `${API_EVENTS}?date=${dateFilter}` : API_EVENTS;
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

fetchEvents();

/* FILTER USER EVENTS BY DATE */
document.getElementById("filterDate").addEventListener("change", function () {
  const selectedDate = this.value;
  // Let the backend handle the filtering
  fetchEvents(selectedDate);
});


/* LOGOUT */
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}