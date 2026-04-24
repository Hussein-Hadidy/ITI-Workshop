let events = [];

const container = document.getElementById("events");

function render(list) {
  container.innerHTML = "";

  list.forEach(e => {
    const div = document.createElement("div");
    div.className = "event";

    div.innerHTML = `
      <div class="event-left">
        <div class="date-box">
          <b>${e.date.split("-")[2]}</b><br>
          ${e.date.split("-")[1]}
        </div>
        <div>
          <b>${e.description}</b><br>
          ${e.time}
        </div>
      </div>

      <div class="actions">
        <button onclick="openModal('${e.eventId}')">COMMENT</button>
        <button onclick="showComments('${e.eventId}')">SHOW ALL COMMENTS</button>
      </div>
    `;

    container.appendChild(div);
  });
}

async function fetchEvents() {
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
    const response = await fetch(API_EVENTS, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (response.ok) {
      events = await response.json();
      render(events);
    } else {
      console.error("Failed to fetch events:", response.statusText);
    }
  } catch (error) {
    console.error("Error fetching events:", error);
  }
}

fetchEvents();

/* FILTER */
document.getElementById("filterDate").addEventListener("change", function () {
  const val = this.value;
  const filtered = events.filter(e => e.date === val);
  render(filtered);
});

/* COMMENTS MODAL */
let currentEvent = null;

function openModal(id) {
  currentEvent = id;
  document.getElementById("commentModal").style.display = "block";
}

function closeModal() {
  document.getElementById("commentModal").style.display = "none";
  document.getElementById("commentText").value = "";
}

function submitComment() {
  const text = document.getElementById("commentText").value.trim();
  if (!text) {
    alert("Empty comment");
    return;
  }

  const userEmail = localStorage.getItem("email") || "guest";
  const comments = JSON.parse(localStorage.getItem("comments")) || [];

  comments.push({
    eventId: currentEvent,
    user: userEmail,
    text
  });

  localStorage.setItem("comments", JSON.stringify(comments));
  closeModal();
}

/* SHOW ALL COMMENTS PANEL */
function showComments(id) {
  const event = events.find(e => e.eventId === id);
  const comments = JSON.parse(localStorage.getItem("comments")) || [];
  const list = comments.filter(c => c.eventId === id);

  const panel = document.getElementById("commentsPanel");
  const panelTitle = document.getElementById("commentsPanelTitle");
  const panelList = document.getElementById("commentsPanelList");

  panelTitle.textContent = `CommentsForAllUsers`;
  panelList.innerHTML = "";

  if (list.length === 0) {
    panelList.innerHTML = `<p style="color:#888; padding: 10px;">No comments yet.</p>`;
  } else {
    list.forEach(c => {
      const card = document.createElement("div");
      card.className = "comment-card";
      card.innerHTML = `
        <div class="comment-username">${c.user} <span class="comment-label">(username)</span></div>
        <div class="comment-text">${c.text} <span class="comment-label">(comment)</span></div>
      `;
      panelList.appendChild(card);
    });
  }

  panel.style.display = "block";
}

function closeCommentsPanel() {
  document.getElementById("commentsPanel").style.display = "none";
}

/* LOGOUT */
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}

window.onclick = function(event) {
  const modal = document.getElementById("commentModal");
  const panel = document.getElementById("commentsPanel");
  if (event.target === modal) closeModal();
  if (event.target === panel) closeCommentsPanel();
};