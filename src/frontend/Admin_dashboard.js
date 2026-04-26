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

// Keeps track of which event we are interacting with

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
    let user    = currentSlotUsers[i];
    let item = document.createElement("div");

    let userIdentifier = user.userId || user.username;

    // Unavailable users get a different style class
    item.className = user.isAvailable ? "dropdown-item" : "dropdown-item unavailable";
    // Store the User's ID directly on the HTML element to use it later
    item.dataset.userId = userIdentifier; 

    item.innerHTML =
      '<div>' +
        '<div class="di-username" style="' + (user.isAvailable ? 'color: black;' : '') + '">' + 
          (user.username || "Unknown") + ' - ' + (user.email || "") + 
        '</div>' +
      '</div>' +
      (user.isAvailable ? "" : '<span class="not-available-tag">Not Available</span>');

    // Only allow clicking on available users
    if (user.isAvailable) {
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
      
      // Get IDs of all users who are currently available
      const availableIds = currentSlotUsers
        .filter(user => user.isAvailable !== false)
        .map(user => user.userId || user.id || user.username);

      // Only keep users who are in the available list
      selectedInvited = selectedInvited.filter(userId => availableIds.includes(userId));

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
document.getElementById("newDate").addEventListener("change", function() {
  buildTimeSlots(); // Re-build slots based on new date (Today vs Future)
  updateInviteDropdown();
});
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

  // Keep track of time&date
  const timeVal = document.getElementById("newTime").value;
  const now = new Date();
  const chosenDateTime = new Date(`${date}T${timeVal}`);

  if (chosenDateTime < now) {
    console.error(`Validation failed: Selected time ${date} ${timeVal} is in the past.`);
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
  document.getElementById("timeLabel").textContent  = "09:00 AM";
  buildTimeSlots(); 
  document.getElementById("inviteAllCheck").checked = false;
  selectedInvited = [];
  currentSlotUsers = [...allUsers];
  buildInviteDropdown();
  updateInviteLabel();
  updateSelectedPreview();
  highlightSelected();
  document.getElementById("inviteDropdown").style.display = "none";
}

// ============================================================
// DATE & TIME LOGIC
// ============================================================

// Prevent selecting past dates in the date picker
function updateMinDate() {
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  document.getElementById("newDate").setAttribute("min", todayStr);
}

function toggleTimeDropdown() {
  const dd = document.getElementById("timeDropdown");
  if (dd.style.display === "none") {
    dd.style.display = "block";
  } else {
    dd.style.display = "none";
  }
}

function selectTimeSlot(val, display) {
  document.getElementById("newTime").value = val;
  document.getElementById("timeLabel").textContent = display;
  document.getElementById("timeDropdown").style.display = "none";
  updateInviteDropdown();
  updateMinTime();
}

function formatAMPM(time24) {
  let [h, m] = time24.split(":");
  let hh = parseInt(h);
  let ampm = hh >= 12 ? "PM" : "AM";
  hh = hh % 12;
  hh = hh ? hh : 12; 
  return `${String(hh).padStart(2, '0')}:${m} ${ampm}`;
}

// Generate 30-minute slots for the custom dropdown
function buildTimeSlots() {
  const sel = document.getElementById("timeDropdown");
  const dateInput = document.getElementById("newDate");
  const timeInput = document.getElementById("newTime");
  const timeLabel = document.getElementById("timeLabel");
  if (!sel) return;
  
  sel.innerHTML = "";
  
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayStr = `${year}-${month}-${day}`;

  let minTime = "00:00";
  if (dateInput.value === todayStr) {
    let hh = now.getHours();
    let mm = now.getMinutes();

    // Round up to the next 30-min slot
    if (mm >= 0 && mm < 30) mm = 30;
    else { mm = 0; hh++; }
    
    if (hh >= 24) minTime = "23:59";
    else minTime = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  }

  let firstVal = null;
  let firstDisplay = null;

  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hh = String(h).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      const val = `${hh}:${mm}`;
      
      if (val < minTime) continue;

      const display = formatAMPM(val);
      if (!firstVal) {
        firstVal = val;
        firstDisplay = display;
      }

      const item = document.createElement("div");
      item.className = "dropdown-item";
      item.textContent = display;
      item.onclick = () => selectTimeSlot(val, display);
      sel.appendChild(item);
    }
  }

  // If current value is now invalid (or empty), pick the first available
  if (timeInput.value < minTime || !timeInput.value) {
    if (firstVal) {
      timeInput.value = firstVal;
      timeLabel.textContent = firstDisplay;
    } else {
      timeInput.value = "";
      timeLabel.textContent = "No Slots Today";
    }
  }
}

// Ensure selected time is still valid
function updateMinTime() {
  const dateInput = document.getElementById("newDate");
  const timeInput = document.getElementById("newTime");
  if (!dateInput || !timeInput) return;

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  if (dateInput.value === todayStr) {
    let hh = now.getHours();
    let mm = now.getMinutes();
    
    if (mm >= 0 && mm < 30) mm = 30;
    else { mm = 0; hh++; }
    
    const minTime = hh >= 24 ? "23:59" : `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;

    if (timeInput.value < minTime) {
      buildTimeSlots(); // This will auto-select the first available slot
    }
  }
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
  if (e.target === document.getElementById("invitedPanel"))  closeInvitedPanel();

  // Close time dropdown when clicking outside
  let timeWrapper = document.getElementById("timeDropdownWrapper");
  if (timeWrapper && !timeWrapper.contains(e.target)) {
    document.getElementById("timeDropdown").style.display = "none";
  }
});


// START — runs when the page first loads
// ============================================================
fetchAllUsers();           // fetch all users and fill the users filter dropdown
updateMinDate();           // set min attribute on date picker
buildTimeSlots();          // populate initial time intervals (and auto-select first)
fetchEvents();             // fetch and show all events on the dashboard