const events = [
  { id: 1, title: "Q2 Planning Meeting", date: "2026-04-04", time: "09:00" },
  { id: 2, title: "Product Demo Day", date: "2026-04-10", time: "14:00" },
  { id: 3, title: "Security Training", date: "2026-04-15", time: "10:00" },
  { id: 4, title: "UX Review Session", date: "2026-04-22", time: "13:00" }
];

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
          <b>${e.title}</b><br>
          ${e.time}
        </div>
      </div>

      <div class="actions">
        <button onclick="openModal(${e.id})">COMMENT</button>
        <button onclick="showComments(${e.id})">SHOW ALL COMMENTS</button>
      </div>
    `;

    container.appendChild(div);
  });
}

render(events);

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

  const user = JSON.parse(localStorage.getItem("currentUser"));
  const comments = JSON.parse(localStorage.getItem("comments")) || [];

  comments.push({
    eventId: currentEvent,
    user: user ? user.username : "guest",
    text
  });

  localStorage.setItem("comments", JSON.stringify(comments));
  closeModal();
}

/* SHOW ALL COMMENTS PANEL */
function showComments(id) {
  const event = events.find(e => e.id === id);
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
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}
window.onclick = function(event) {
  const modal = document.getElementById("commentModal");
  const panel = document.getElementById("commentsPanel");
  if (event.target === modal) closeModal();
  if (event.target === panel) closeCommentsPanel();
};