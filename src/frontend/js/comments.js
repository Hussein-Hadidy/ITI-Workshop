/**
 * Shared comment logic for Admin and Standard User dashboards
 */

// Keeps track of which event we are commenting on
let currentEventId = null;

// Clear error message when the user starts typing
document.addEventListener("DOMContentLoaded", () => {
  const commentText = document.getElementById("commentText");
  if (commentText) {
    commentText.addEventListener("input", function() {
      const errorElement = document.getElementById("commentError");
      if (errorElement && this.value.trim().length > 0) {
        errorElement.style.display = "none";
      }
    });
  }
});

// Open the comment popup for a specific event
function openCommentModal(id) {
  currentEventId = id;
  const modal = document.getElementById("commentModal");
  if (modal) modal.style.display = "block";
}

// Close the comment popup
function closeCommentModal() {
  const modal = document.getElementById("commentModal");
  if (modal) {
    modal.style.display = "none";
    const textInput = document.getElementById("commentText");
    if (textInput) textInput.value = "";
    const errorElement = document.getElementById("commentError");
    if (errorElement) errorElement.style.display = "none";
  }
}

// Save the comment using POST API
async function submitComment() {
  const textInput = document.getElementById("commentText");
  const errorElement = document.getElementById("commentError");
  
  if (!textInput || !errorElement) return;

  const text = textInput.value.trim();

  if (!text) {
    errorElement.textContent = "comment can not be empty";
    errorElement.style.display = "block";
    return;
  }

  errorElement.style.display = "none";

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");

  if (!token || !userId) {
    alert("You must be logged in to comment.");
    return;
  }

  const payload = {
    eventId: currentEventId,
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
      showToast('success', 'Message created Sucessfully');
    } else {
      const result = await response.json().catch(() => ({}));
      errorElement.textContent = result.message || "Failed to submit comment";
      errorElement.style.display = "block";
      showToast('error', 'Failed to submit message');
    }
  } catch (e) {
    console.error("Error submitting comment:", e);
    errorElement.textContent = "Network error";
    errorElement.style.display = "block";
    showToast('error', 'Failed to submit message');
  }
}

// Show all comments for a specific event
async function showComments(id) {
  const token = localStorage.getItem("token");
  if (!token) return;

  const panel = document.getElementById("commentsPanel");
  const panelList = document.getElementById("commentsPanelList");
  const panelTitle = document.getElementById("commentsPanelTitle");

  if (!panel || !panelList) return;

  if (panelTitle) {
    panelTitle.textContent = "User Comments";
  }
  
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
  } catch (e) {
    console.error("Error loading comments:", e);
    panelList.innerHTML = `<p style="color:red; padding: 10px;">Network error loading comments.</p>`;
  }
}

function closeCommentsPanel() {
  const panel = document.getElementById("commentsPanel");
  if (panel) panel.style.display = "none";
}

// Close comment modal and comments panel when clicking outside of them
window.addEventListener("click", (event) => {
  const modal = document.getElementById("commentModal");
  const panel = document.getElementById("commentsPanel");
  if (event.target === modal) closeCommentModal();
  if (event.target === panel) closeCommentsPanel();
});
