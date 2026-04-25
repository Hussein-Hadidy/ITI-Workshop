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

/* COMMENTS MODAL */
let currentEvent = null;

// Clear empty comment error automatically when the user starts typing
document.getElementById("commentText").addEventListener("input", function() {
  const errorElement = document.getElementById("commentError");
  if (errorElement && this.value.trim().length > 0) {
    errorElement.style.display = "none";
  }
});

function openCommentModal(id) {
  currentEvent = id;
  document.getElementById("commentModal").style.display = "block";
}

function closeCommentModal() {
  document.getElementById("commentModal").style.display = "none";
  document.getElementById("commentText").value = "";
  const errorElement = document.getElementById("commentError");
  if (errorElement) errorElement.style.display = "none";
}

async function submitComment() {
  const text = document.getElementById("commentText").value.trim();
  const errorElement = document.getElementById("commentError");
  
  if (!text) {
    errorElement.textContent = "comment can not be empty";
    errorElement.style.display = "block";
    return;
  }
  
  errorElement.style.display = "none";

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  if (!userId || !token) {
    alert("You must be logged in to comment.");
    return;
  }

  const payload = {
    eventId: currentEvent,
    userId: userId,
    text: text
  };

  try {
    const response = await fetch(API_COMMENT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      closeCommentModal();
    } else {
      const result = await response.json();
      errorElement.textContent = result.message || "Failed to submit comment";
      errorElement.style.display = "block";
    }
  } catch (e) {
    console.error("Error submitting comment:", e);
    errorElement.textContent = "Network error";
    errorElement.style.display = "block";
  }
}

/* SHOW ALL COMMENTS PANEL */
async function showComments(id) {
  const token = localStorage.getItem("token");
  if (!token) return;

  const panel = document.getElementById("commentsPanel");
  const panelTitle = document.getElementById("commentsPanelTitle");
  const panelList = document.getElementById("commentsPanelList");

  panelTitle.textContent = `User Comments`;
  panelList.innerHTML = `<p style="color:#888; padding: 10px;">Loading comments...</p>`;
  panel.style.display = "block";

  try {
    const response = await fetch(`${API_COMMENT}?eventId=${id}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (response.ok) {
      const list = await response.json();
      panelList.innerHTML = "";

      if (list.length === 0) {
        panelList.innerHTML = `<p style="color:#888; padding: 10px;">No comments yet.</p>`;
      } else {
        list.forEach(c => {
          const card = document.createElement("div");
          card.className = "comment-card";
          card.innerHTML = `
            <div class="comment-username">${c.createdBy} <span class="comment-label">(username)</span></div>
            <div class="comment-text">${c.text} <span class="comment-label">(comment)</span></div>
          `;
          panelList.appendChild(card);
        });
      }
    } else {
      panelList.innerHTML = `<p style="color:red; padding: 10px;">Failed to load comments.</p>`;
    }
  } catch (error) {
    console.error("Error fetching comments:", error);
    panelList.innerHTML = `<p style="color:red; padding: 10px;">Network error.</p>`;
  }
}

function closeCommentsPanel() {
  document.getElementById("commentsPanel").style.display = "none";
}

/* LOGOUT */
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}

// Close comment modal and comments panel when clicking outside of them For better UX
window.onclick = function(event) {
  const modal = document.getElementById("commentModal");
  const panel = document.getElementById("commentsPanel");
  if (event.target === modal) closeCommentModal();
  if (event.target === panel) closeCommentsPanel();
};