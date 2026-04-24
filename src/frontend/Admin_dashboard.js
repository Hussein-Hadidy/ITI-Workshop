// ============================================================
// DATA
// ============================================================

// List of all users in the system
var allUsers = [
  { username: "marmigeder",      email: "maggiertoland@example.com", available: true  },
  { username: "fernandoohara20", email: "fernando@example.com",      available: true  },
  { username: "carrollrogahn",   email: "carroll@example.com",       available: true  },
  { username: "lorena33",        email: "lorena@example.com",        available: false },
  { username: "Sonja.Hagenes",   email: "Sonja.Hagenes6@hotmail.com",available: true  },
  { username: "Janet_Green44",   email: "Janet22@gmail.com",         available: false },
  { username: "freddiekohler87", email: "freddie@example.com",       available: true  },
];

// Load saved events from localStorage, or use default events if none saved
var events = JSON.parse(localStorage.getItem("adminEvents")) || [
  { id: 1, title: "Q2 Planning Meeting",   date: "2026-04-04", time: "09:00", emoji: "📋", invited: ["marmigeder", "fernandoohara20"] },
  { id: 2, title: "Product Demo Day",      date: "2026-04-10", time: "14:00", emoji: "🎉", invited: ["carrollrogahn", "Sonja.Hagenes"] },
  { id: 3, title: "Security Training",     date: "2026-04-15", time: "10:00", emoji: "🛡️", invited: ["marmigeder", "lorena33"] },
  { id: 4, title: "UX Review Session",     date: "2026-04-22", time: "13:00", emoji: "📋", invited: ["Janet_Green44"] },
  { id: 5, title: "Q2 Report Deadline",    date: "2026-04-30", time: "17:00", emoji: "🔴", invited: ["freddiekohler87", "marmigeder"] },
  { id: 6, title: "Retrospective Meeting", date: "2026-05-08", time: "12:00", emoji: "🔴", invited: ["lorena33", "carrollrogahn"] },
];

// Keeps track of which users are selected in the invite dropdown
var selectedInvited = [];

// Keeps track of which event we are commenting on
var currentEventId = null;

// Month names used when showing the date box
var MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];


// ============================================================
// SAVE EVENTS
// Save the events array to localStorage so it persists on refresh
// ============================================================
function saveEvents() {
  localStorage.setItem("adminEvents", JSON.stringify(events));
}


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
  var menuItems = document.querySelectorAll(".menu-item");
  for (var i = 0; i < menuItems.length; i++) {
    menuItems[i].classList.remove("active");
  }

  // Add "active" style to the correct menu item
  if (name === "dashboard")   menuItems[0].classList.add("active");
  if (name === "createEvent") menuItems[1].classList.add("active");

  // Re-render events when going to dashboard
  if (name === "dashboard") {
    renderEvents(events);
  }
}


// ============================================================
// RENDER EVENTS
// Build and display the list of events on the dashboard
// ============================================================
function renderEvents(list) {
  var container = document.getElementById("events-list");
  container.innerHTML = ""; // Clear old content

  // If no events, show a message
  if (list.length === 0) {
    container.innerHTML = "<p style='color:#888;padding:10px'>No events found.</p>";
    return;
  }

  // Loop through each event and create a card for it
  for (var i = 0; i < list.length; i++) {
    var e = list[i];

    // Split the date "2026-04-04" into parts
    var parts = e.date.split("-");
    var year  = parts[0];
    var month = MONTHS[parseInt(parts[1]) - 1]; // e.g. "APR"
    var day   = parts[2];                        // e.g. "04"

    // Create the event card element
    var div = document.createElement("div");
    div.className = "event";

    // Fill the card with HTML
    div.innerHTML =
      '<div class="event-left">' +
        '<div class="date-box">' +
          '<b class="date-day">'      + day   + '</b>' +
          '<span class="date-month">' + month + '</span>' +
          '<span class="date-year">'  + year  + '</span>' +
        '</div>' +
        '<div class="event-info">' +
          '<b>📋 ' + e.title + '</b>' +
          '<div class="event-time">🕐 ' + e.time + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn-action btn-comment"       onclick="openModal('    + e.id + ')">COMMENT</button>' +
        '<button class="btn-action btn-show-invited"  onclick="showInvited('  + e.id + ')">SHOW ALL INVITED USERS</button>' +
        '<button class="btn-action btn-show-comments" onclick="showComments(' + e.id + ')">SHOW ALL COMMENTS</button>' +
      '</div>';

    container.appendChild(div);
  }
}


// ============================================================
// FILTERS
// ============================================================

// Show or hide the date input
function toggleDateFilter() {
  var el = document.getElementById("filterDate");
  if (el.style.display === "none") {
    el.style.display = "inline-block";
  } else {
    el.style.display = "none";
  }
}

// Show or hide the user filter dropdown
function toggleUserFilter() {
  var el = document.getElementById("filterUser");
  if (el.style.display === "none") {
    el.style.display = "inline-block";
  } else {
    el.style.display = "none";
  }
}

// Filter the events list based on selected date and/or user
function applyFilters() {
  var dateVal = document.getElementById("filterDate").value;
  var userVal = document.getElementById("filterUser").value;

  var filtered = [];

  // Loop through all events and keep only matching ones
  for (var i = 0; i < events.length; i++) {
    var e = events[i];
    var dateMatch = (dateVal === "" || e.date === dateVal);
    var userMatch = (userVal === "" || e.invited.indexOf(userVal) !== -1);
    if (dateMatch && userMatch) {
      filtered.push(e);
    }
  }

  renderEvents(filtered);
}

// Fill the "Filter by User" dropdown with all users
function populateUserFilter() {
  var sel = document.getElementById("filterUser");
  sel.innerHTML = '<option value="">All Users</option>';

  for (var i = 0; i < allUsers.length; i++) {
    var u = allUsers[i];
    var opt = document.createElement("option");
    opt.value       = u.username;
    opt.textContent = u.username + " - " + u.email;
    sel.appendChild(opt);
  }
}


// ============================================================
// COMMENT MODAL
// ============================================================

// Open the comment popup for a specific event
function openModal(id) {
  currentEventId = id;
  document.getElementById("commentModal").style.display = "block";
}

// Close the comment popup
function closeModal() {
  document.getElementById("commentModal").style.display = "none";
  document.getElementById("commentText").value = "";
}

// Save the comment to localStorage
function submitComment() {
  var text = document.getElementById("commentText").value.trim();

  if (text === "") {
    alert("Empty comment");
    return;
  }

  // Get the logged-in user from localStorage
  var user     = JSON.parse(localStorage.getItem("currentUser"));
  var username = user ? user.username : "admin";

  // Load existing comments (or empty array if none)
  var comments = JSON.parse(localStorage.getItem("comments")) || [];

  // Add the new comment
  comments.push({ eventId: currentEventId, user: username, text: text });

  // Save back to localStorage
  localStorage.setItem("comments", JSON.stringify(comments));

  closeModal();
}


// ============================================================
// COMMENTS PANEL
// Show all comments for a specific event
// ============================================================
function showComments(id) {
  var comments  = JSON.parse(localStorage.getItem("comments")) || [];
  var panelList = document.getElementById("commentsPanelList");
  panelList.innerHTML = "";

  // Filter comments that belong to this event
  var list = [];
  for (var i = 0; i < comments.length; i++) {
    if (comments[i].eventId === id) {
      list.push(comments[i]);
    }
  }

  if (list.length === 0) {
    panelList.innerHTML = "<p style='color:#888;padding:10px'>No comments yet.</p>";
  } else {
    for (var i = 0; i < list.length; i++) {
      var c    = list[i];
      var card = document.createElement("div");
      card.className = "comment-card";
      card.innerHTML =
        '<div class="comment-username">' + c.user + ' <span class="comment-label">(username)</span></div>' +
        '<div class="comment-text">'     + c.text + ' <span class="comment-label">(comment)</span></div>';
      panelList.appendChild(card);
    }
  }

  document.getElementById("commentsPanel").style.display = "block";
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
  var ev = null;
  for (var i = 0; i < events.length; i++) {
    if (events[i].id === id) {
      ev = events[i];
      break;
    }
  }

  var list = document.getElementById("invitedPanelList");
  list.innerHTML = "";

  if (!ev || ev.invited.length === 0) {
    list.innerHTML = "<p style='color:#888;padding:14px'>No invited users.</p>";
  } else {
    var grid = document.createElement("div");
    grid.className = "invited-grid";

    for (var i = 0; i < ev.invited.length; i++) {
      var username = ev.invited[i];

      // Find the matching user object from allUsers
      var userObj = null;
      for (var j = 0; j < allUsers.length; j++) {
        if (allUsers[j].username === username) {
          userObj = allUsers[j];
          break;
        }
      }

      if (userObj) {
        var card = document.createElement("div");
        card.className = "invited-card";
        card.innerHTML =
          '<div class="invited-username">' + userObj.username + '</div>' +
          '<div class="invited-email">'    + userObj.email    + '</div>';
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
  var dd = document.getElementById("inviteDropdown");
  if (dd.style.display === "none") {
    dd.style.display = "block";
  } else {
    dd.style.display = "none";
  }
}

// Build the list of users inside the invite dropdown
function buildInviteDropdown() {
  var dd = document.getElementById("inviteDropdown");
  dd.innerHTML = "";

  for (var i = 0; i < allUsers.length; i++) {
    var u    = allUsers[i];
    var item = document.createElement("div");

    // Unavailable users get a different style class
    item.className = u.available ? "dropdown-item" : "dropdown-item unavailable";

    item.innerHTML =
      '<div>' +
        '<div class="di-username">' + u.username + '</div>' +
        '<div class="di-email">'    + u.email    + '</div>' +
      '</div>' +
      (u.available ? "" : '<span class="not-available-tag">Not Available at this time</span>');

    // Only allow clicking on available users
    // We wrap in a function to correctly capture "u.username" inside the loop
    if (u.available) {
      (function(username) {
        item.onclick = function() {
          toggleUserSelection(username);
        };
      })(u.username);
    }

    dd.appendChild(item);
  }
}

// Add or remove a user from the selectedInvited list when clicked
function toggleUserSelection(username) {
  var index = selectedInvited.indexOf(username);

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
  var items = document.querySelectorAll(".dropdown-item:not(.unavailable)");
  for (var i = 0; i < items.length; i++) {
    var un = items[i].querySelector(".di-username").textContent;
    if (selectedInvited.indexOf(un) !== -1) {
      items[i].classList.add("selected");
    } else {
      items[i].classList.remove("selected");
    }
  }
}

// Update the text shown on the dropdown trigger button
function updateInviteLabel() {
  var lbl = document.getElementById("inviteLabel");
  lbl.textContent = selectedInvited.length > 0 ? selectedInvited.join(", ") : "Select User";
}

// Show selected users as removable tags below the dropdown
function updateSelectedPreview() {
  var preview = document.getElementById("selectedUsersPreview");
  preview.innerHTML = "";

  for (var i = 0; i < selectedInvited.length; i++) {
    var u = selectedInvited[i];
    preview.innerHTML +=
      '<span class="tag-chip">' + u +
        ' <span onclick="toggleUserSelection(\'' + u + '\')" style="cursor:pointer">×</span>' +
      '</span>';
  }
}

// "Invite All Available Users" checkbox handler
function toggleInviteAll() {
  var checked = document.getElementById("inviteAllCheck").checked;

  if (checked) {
    // Add all available users to the selection
    selectedInvited = [];
    for (var i = 0; i < allUsers.length; i++) {
      if (allUsers[i].available) {
        selectedInvited.push(allUsers[i].username);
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
function createEvent() {
  var desc = document.getElementById("newDesc").value.trim();
  var date = document.getElementById("newDate").value;
  var time = document.getElementById("newTime").value;

  // Check that all fields are filled
  if (desc === "" || date === "" || time === "") {
    alert("Please fill in Description, Date and Time.");
    return;
  }

  // Check that the chosen date is not in the past
  var today  = new Date();
  today.setHours(0, 0, 0, 0);
  var chosen = new Date(date);
  if (chosen < today) {
    alert("Cannot create event on a past date.");
    return;
  }

  // Check that at least one user is invited
  if (selectedInvited.length === 0) {
    alert("Please invite at least one user.");
    return;
  }

  // Build the new event object
  var newEvent = {
    id:      Date.now(),          // unique number based on current time
    title:   desc,
    date:    date,
    time:    time,
    emoji:   "📋",
    invited: selectedInvited.slice() // .slice() makes a copy of the array
  };

  // Add to the top of the events list
  events.unshift(newEvent);
  saveEvents();

  // Clear the form and go back to the dashboard
  clearForm();
  showPage("dashboard");
}

// Clear / reset all form fields
function clearForm() {
  document.getElementById("newDesc").value          = "";
  document.getElementById("newDate").value          = "";
  document.getElementById("newTime").value          = "09:00";
  document.getElementById("inviteAllCheck").checked = false;
  selectedInvited = [];
  updateInviteLabel();
  updateSelectedPreview();
  document.getElementById("inviteDropdown").style.display = "none";
}

// Prevent selecting past dates in the date picker
function setMinDate() {
  var today = new Date().toISOString().split("T")[0]; // "2026-04-24"
  document.getElementById("newDate").setAttribute("min", today);
}


// ============================================================
// CLOSE ON OUTSIDE CLICK
// ============================================================
document.addEventListener("click", function(e) {
  // Close invite dropdown when clicking outside of it
  var wrapper = document.getElementById("inviteDropdownWrapper");
  if (wrapper && !wrapper.contains(e.target)) {
    document.getElementById("inviteDropdown").style.display = "none";
  }

  // Close overlays when clicking their dark background
  if (e.target === document.getElementById("commentModal"))  closeModal();
  if (e.target === document.getElementById("commentsPanel")) closeCommentsPanel();
  if (e.target === document.getElementById("invitedPanel"))  closeInvitedPanel();
});


// ============================================================
// LOGOUT
// ============================================================
function logout() {
  localStorage.removeItem("currentUser"); // remove the logged-in user
  window.location.href = "login.html";    // redirect to login page
}


// ============================================================
// START — runs when the page first loads
// ============================================================
populateUserFilter();   // fill the "filter by user" dropdown
buildInviteDropdown();  // fill the invite dropdown in the form
setMinDate();           // disable past dates in the date picker
renderEvents(events);   // show all events on the dashboard