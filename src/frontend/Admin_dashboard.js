// ============================================================
// DATA
// ============================================================

// List of all users in the system
let allUsers = [];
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
      buildInviteDropdown();
    } else {
      console.error("Failed to fetch users:", response.statusText);
    }
  } catch (error) {
    console.error("Error fetching users:", error);
  }
}


let events = [];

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

// Keeps track of which users are selected in the invite dropdown
let selectedInvited = [];

// Keeps track of which event we are commenting on
let currentEventId = null;

// ============================================================
// PAGE NAVIGATION
// Show the dashboard page or the create-event page
// ============================================================
function showPage(name) {
  // Hide both pages first
  document.getElementById("page-dashboard").style.display   = "none";
  document.getElementById("page-createEvent").style.display = "none";

  // Show only the page we want
  document.getElementById("page-" + name).style.display = "";

  // Remove "active" style from all menu items
  let menuItems = document.querySelectorAll(".menu-item");
  for (let i = 0; i < menuItems.length; i++) {
    menuItems[i].classList.remove("active");
  }

  // Add "active" style to the correct menu item
  if (name === "dashboard")   menuItems[0].classList.add("active");
  if (name === "createEvent") menuItems[1].classList.add("active");

  // Re-render events when going to dashboard
  if (name === "dashboard") {
    fetchEvents();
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
        '<button class="btn-action btn-show-invited"  onclick="showInvited(\''  + eventId + '\')">SHOW ALL INVITED USERS</button>' +
        '<button class="btn-action btn-show-comments" onclick="showComments(\'' + eventId + '\')">SHOW ALL COMMENTS</button>' +
      '</div>';

    container.appendChild(div);
  });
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
// COMMENT MODAL
// ============================================================

// Clear error message when the user starts typing
document.getElementById("commentText").addEventListener("input", function() {
  const errorElement = document.getElementById("commentError");
  if (errorElement && this.value.trim().length > 0) {
    errorElement.style.display = "none";
  }
});

// Open the comment popup for a specific event
function openCommentModal(id) {
  currentEventId = id;
  document.getElementById("commentModal").style.display = "block";
}

// Close the comment popup
function closeCommentModal() {
  document.getElementById("commentModal").style.display = "none";
  document.getElementById("commentText").value = "";
  const errorElement = document.getElementById("commentError");
  if (errorElement) errorElement.style.display = "none";
}

// Save the comment using POST API
async function submitComment() {
  let text = document.getElementById("commentText").value.trim();
  const errorElement = document.getElementById("commentError");

  if (!text) {
    errorElement.textContent = "comment can not be empty";
    errorElement.style.display = "block";
    return;
  }

  errorElement.style.display = "none";

  let token = localStorage.getItem("token");
  let userId = localStorage.getItem("userId");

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
    } else {
      const result = await response.json().catch(() => ({}));
      errorElement.textContent = result.message || "Failed to submit comment";
      errorElement.style.display = "block";
    }
  } catch (e) {
    console.error("Error submitting comment:", e);
    errorElement.textContent = "Network error";
    errorElement.style.display = "block";
  }
}

// Show all comments for a specific event
async function showComments(id) {
  const token = localStorage.getItem("token");
  if (!token) return;

  const panelList = document.getElementById("commentsPanelList");
  panelList.innerHTML = `<p style="color:#888; padding: 10px;">Loading comments...</p>`;
  document.getElementById("commentsPanel").style.display = "block";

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
          let card = document.createElement("div");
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
  document.getElementById("commentsPanel").style.display = "none";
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
// CREATE EVENT — INVITE DROPDOWN
// ============================================================

// Show or hide the invite dropdown
function toggleInviteDropdown() {
  let dd = document.getElementById("inviteDropdown");
  if (dd.style.display === "none") {
    dd.style.display = "block";
  } else {
    dd.style.display = "none";
  }
}

// Build the list of users inside the invite dropdown
function buildInviteDropdown() {
  let dd = document.getElementById("inviteDropdown");
  dd.innerHTML = "";

  for (let i = 0; i < currentSlotUsers.length; i++) {
    let u    = currentSlotUsers[i];
    let item = document.createElement("div");

    let userIdentifier = u.userId || u.id || u.username;
    let isAvail = (u.isAvailable !== false);

    // Unavailable users get a different style class
    item.className = isAvail ? "dropdown-item" : "dropdown-item unavailable";
    item.dataset.userId = userIdentifier;

    item.innerHTML =
      '<div>' +
        '<div class="di-username" style="' + (isAvail ? 'color: black;' : '') + '">' + 
          (u.username || "Unknown") + ' - ' + (u.email || "") + 
        '</div>' +
      '</div>' +
      (isAvail ? "" : '<span class="not-available-tag">Not Available</span>');

    // Only allow clicking on available users
    if (isAvail) {
      (function(uid) {
        item.onclick = function() {
          toggleUserSelection(uid);
        };
      })(userIdentifier);
    }

    dd.appendChild(item);
  }
}

// Add or remove a user from the selectedInvited list when clicked
function toggleUserSelection(username) {
  let index = selectedInvited.indexOf(username);

  if (index !== -1) {
    // Already in list — remove them
    selectedInvited.splice(index, 1);
  } else {
    // Not in list — add them
    selectedInvited.push(username);
  }

  updateInviteLabel();
  updateSelectedPreview();
  highlightSelected();
}

// Highlight which users are currently selected inside the dropdown
function highlightSelected() {
  let items = document.querySelectorAll(".dropdown-item:not(.unavailable)");
  for (let i = 0; i < items.length; i++) {
    let uid = items[i].dataset.userId;
    if (selectedInvited.indexOf(uid) !== -1) {
      items[i].classList.add("selected");
    } else {
      items[i].classList.remove("selected");
    }
  }
}

// Helper to get user object by ID
function getUserById(id) {
  for (let i = 0; i < allUsers.length; i++) {
    if ((allUsers[i].userId || allUsers[i].id || allUsers[i].username) === id) {
      return allUsers[i];
    }
  }
  return null;
}

// Update the text shown on the dropdown trigger button
function updateInviteLabel() {
  let lbl = document.getElementById("inviteLabel");
  if (selectedInvited.length > 0) {
    let emails = [];
    for (let i = 0; i < selectedInvited.length; i++) {
      let u = getUserById(selectedInvited[i]);
      emails.push(u && u.email ? u.email : selectedInvited[i]);
    }
    lbl.textContent = emails.join(", ");
  } else {
    lbl.textContent = "Select User";
  }
}

// Show selected users as removable tags below the dropdown
function updateSelectedPreview() {
  let preview = document.getElementById("selectedUsersPreview");
  preview.innerHTML = "";

  for (let i = 0; i < selectedInvited.length; i++) {
    let uid = selectedInvited[i];
    let uObj = getUserById(uid);
    let displayEmail = uObj && uObj.email ? uObj.email : uid;

    preview.innerHTML +=
      '<span class="tag-chip">' + displayEmail +
        ' <span onclick="toggleUserSelection(\'' + uid + '\')" style="cursor:pointer">×</span>' +
      '</span>';
  }
}

// "Invite All Available Users" checkbox handler
function toggleInviteAll() {
  let checked = document.getElementById("inviteAllCheck").checked;

  if (checked) {
    // Add all available users to the selection
    selectedInvited = [];
    for (let i = 0; i < currentSlotUsers.length; i++) {
      if (currentSlotUsers[i].isAvailable !== false) {
        selectedInvited.push(currentSlotUsers[i].userId);
      }
    }
  } else {
    // Clear the selection
    selectedInvited = [];
  }

  updateInviteLabel();
  updateSelectedPreview();
  highlightSelected();
}


// ============================================================
// CREATE EVENT — FORM SUBMIT
// ============================================================

async function updateInviteDropdown() {
  let date = document.getElementById("newDate").value;
  let time = document.getElementById("newTime").value;

  if (!date || !time) return;

  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const url = `${API_USERS_AVAILABLITY}?date=${date}&time=${time}`;
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (response.ok) {
      currentSlotUsers = await response.json();
      
      // Remove unavailable users from selection
      selectedInvited = selectedInvited.filter(uid => {
        let u = currentSlotUsers.find(cu => (cu.userId || cu.id || cu.username) === uid);
        return u && u.isAvailable !== false;
      });

      buildInviteDropdown();
      updateInviteLabel();
      updateSelectedPreview();
    } else {
      console.error("Failed to fetch user availability");
    }
  } catch (error) {
    console.error("Error fetching user availability:", error);
  }
}


// Update the user availability list whenever the event date is changed
document.getElementById("newDate").addEventListener("change", updateInviteDropdown);
// Update the user availability list whenever the event time is changed
document.getElementById("newTime").addEventListener("change", updateInviteDropdown);

async function submitNewEvent() {
  let desc = document.getElementById("newDesc").value.trim();
  let date = document.getElementById("newDate").value;
  let time = document.getElementById("newTime").value;
  let inviteAll = document.getElementById("inviteAllCheck").checked;

  // Check that all fields are filled
  if (desc === "" || date === "" || time === "") {
    console.error("Validation failed: Missing fields");
    alert("Please fill in Description, Date and Time.");
    return;
  }

  // Check that the chosen date is not in the past
  let today  = new Date();
  today.setHours(0, 0, 0, 0);
  let chosen = new Date(date);
  // Add a timezone offset fix for strict comparisons
  chosen.setMinutes(chosen.getMinutes() + chosen.getTimezoneOffset());
  
  if (chosen < today) {
    console.error(`Validation failed: Date ${date} is in the past (Today is ${today})`);
    alert("Cannot create event on a past date.");
    return;
  }

  // Check that at least one user is invited
  if (selectedInvited.length === 0 && !inviteAll) {
    console.error("Validation failed: No users invited");
    alert("Please invite at least one user.");
    return;
  }

  const token = localStorage.getItem("token");
  if (!token) {
    console.error("Validation failed: No token found");
    alert("You must be logged in to create an event.");
    return;
  }

  // Build the new event payload mapping to the API structure
  const payload = {
    description: desc,
    date: date,
    time: time,
    invitedUserIDs: selectedInvited.slice(),
    allAvailableUsers: inviteAll
  };

  console.log("Validation passed. Sending payload to API:", payload);

  try {
    const response = await fetch(API_EVENTS, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      // Clear the form and go back to the dashboard
      clearForm();
      showPage("dashboard");
    } else {
      const errorData = await response.json().catch(() => null);
      alert("Failed to create event: " + (errorData && errorData.message ? errorData.message : response.statusText));
    }
  } catch (error) {
    console.error("Error creating event:", error);
    alert("Network error occurred while creating event.");
  }
}

// Clear / reset all form fields
function clearForm() {
  document.getElementById("newDesc").value          = "";
  document.getElementById("newDate").value          = "";
  document.getElementById("newTime").value          = "09:00";
  document.getElementById("inviteAllCheck").checked = false;
  selectedInvited = [];
  currentSlotUsers = [...allUsers];
  buildInviteDropdown();
  updateInviteLabel();
  updateSelectedPreview();
  highlightSelected();
  document.getElementById("inviteDropdown").style.display = "none";
}

// Prevent selecting past dates in the date picker
function setMinDate() {
  let today = new Date().toISOString().split("T")[0]; // "2026-04-24"
  document.getElementById("newDate").setAttribute("min", today);
}


// ============================================================
// CLOSE ON OUTSIDE CLICK
// ============================================================
document.addEventListener("click", function(e) {
  // Close invite dropdown when clicking outside of it
  let wrapper = document.getElementById("inviteDropdownWrapper");
  if (wrapper && !wrapper.contains(e.target)) {
    document.getElementById("inviteDropdown").style.display = "none";
  }

  // Close overlays when clicking their dark background
  if (e.target === document.getElementById("commentModal"))  closeModal();
  if (e.target === document.getElementById("commentsPanel")) closeCommentsPanel();
  if (e.target === document.getElementById("invitedPanel"))  closeInvitedPanel();
});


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


// ============================================================
// START — runs when the page first loads
// ============================================================
fetchAllUsers();           // fetch all users and fill the users filter dropdown
setMinDate();           // disable past dates in the date picker
fetchEvents();          // fetch and show all events on the dashboard