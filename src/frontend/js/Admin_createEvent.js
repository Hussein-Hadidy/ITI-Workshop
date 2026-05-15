// Users available for the currently selected slot
let currentSlotUsers = [];
// Keeps track of which users are selected in the invite dropdown
let selectedInvited = [];

function getUserById(id) {
  for (let i = 0; i < currentSlotUsers.length; i++) {
    if ((currentSlotUsers[i].userId || currentSlotUsers[i].id) === id) {
      return currentSlotUsers[i];
    }
  }
  return null;
}


function toggleInviteDropdown() {
  let dd = document.getElementById("inviteDropdown");
  if (dd.style.display === "none") {
    dd.style.display = "block";
  } else {
    dd.style.display = "none";
  }
}

function buildInviteDropdown() {
  let dd = document.getElementById("inviteDropdown");
  if (!dd) return;
  dd.innerHTML = "";

  for (let i = 0; i < currentSlotUsers.length; i++) {
    let user = currentSlotUsers[i];
    let item = document.createElement("div");

    let userIdentifier = user.userId || user.id || user.username;

    item.className = user.isAvailable !== false ? "dropdown-item" : "dropdown-item unavailable";
    item.dataset.userId = userIdentifier; 

    item.innerHTML =
      '<div>' +
        '<div class="di-username" style="' + (user.isAvailable !== false ? 'color: black;' : '') + '">' + 
          (user.username || "Unknown") + ' - ' + (user.email || "") + 
        '</div>' +
      '</div>' +
      (user.isAvailable !== false ? "" : '<span class="not-available-tag">Not Available at this time</span>');

    if (user.isAvailable !== false) {
      (function(uid) {
        item.onclick = function() {
          toggleUserSelection(uid);
        };
      })(userIdentifier);
    }

    dd.appendChild(item);
  }
}

function toggleUserSelection(userId) {
  let index = selectedInvited.indexOf(userId);
  // check if the user is already selected
  if (index !== -1) {
    // remove the user from the selected list
    selectedInvited.splice(index, 1);
  } else {
    // add the user to the selected list
    selectedInvited.push(userId);
  }

  updateInviteLabel();
  updateSelectedPreview();
  highlightSelected();
  clearErrors(['error-invitedUsers']);
}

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


function updateInviteLabel() {
  let lbl = document.getElementById("inviteLabel");
  if (selectedInvited.length > 0) {
    let emails = [];
    for (let i = 0; i < selectedInvited.length; i++) {
      let user = getUserById(selectedInvited[i]);
      emails.push(user && user.email ? user.email : selectedInvited[i]);
    }
    lbl.textContent = emails.join(", ");
  } else {
    lbl.textContent = "Select User";
  }
}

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

function toggleInviteAll() {
  let checked = document.getElementById("inviteAllCheck").checked;

  if (checked) {
    selectedInvited = [];
    for (let i = 0; i < currentSlotUsers.length; i++) {
      if (currentSlotUsers[i].isAvailable === true) {
        selectedInvited.push(currentSlotUsers[i].userId);
      }
    }
  } else {
    selectedInvited = [];
  }

  updateInviteLabel();
  updateSelectedPreview();
  highlightSelected();
  clearErrors(['error-invitedUsers']);
}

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
      
      const availableIds = currentSlotUsers
        .filter(user => user.isAvailable !== false)
        .map(user => user.userId || user.id || user.username);

      selectedInvited = selectedInvited.filter(userId => availableIds.includes(userId));

      buildInviteDropdown();
      updateInviteLabel();
      updateSelectedPreview();
    } else {
      showToast('error', "Failed to fetch user availability");
    }
  } catch (error) {
    showToast('error', "Unsucessful operation");
  }
}

// ============================================================
// FORM SUBMISSION
// ============================================================

async function submitNewEvent() {
  let desc = document.getElementById("newDesc").value.trim();
  let date = document.getElementById("newDate").value;
  let time = document.getElementById("newTime").value;
  let inviteAll = document.getElementById("inviteAllCheck").checked;

  // Validate fields
  let isValid = true;
  const errorIds = ['error-newDesc', 'error-newDate', 'error-newTime', 'error-invitedUsers'];
  clearErrors(errorIds);

  if (desc === "") {
    showError("error-newDesc", "Description is required");
    isValid = false;
  }
  if (date === "") {
    showError("error-newDate", "Date is required");
    isValid = false;
  }
  if (time === "") {
    showError("error-newTime", "Time is required");
    isValid = false;
  }

  if (selectedInvited.length === 0 && !inviteAll) {
    showError("error-invitedUsers", "Invited Users is required");
    isValid = false;
  }

  if (!isValid) return;

  const now = new Date();
  const chosenDateTime = new Date(`${date}T${time}`);

  if (chosenDateTime < now) {
    console.error(`Validation failed: Selected time ${date} ${time} is in the past.`);
  }


  // TODO: make the validation more user-friendly
  const token = localStorage.getItem("token");
  if (!token) {
    alert("You must be logged in to create an event.");
    return;
  }

  const payload = {
    description: desc,
    date: date,
    time: time,
    invitedUserIDs: selectedInvited.slice(),
    allAvailableUsers: inviteAll
  };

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
      clearForm();
      showToast('success', 'Event Created Successfully');
      setTimeout(() => {
        window.location.href = "Admin_dashboard.html";
      }, 2000);
    } else {
      const errorData = await response.json().catch(() => null);
      showToast('error', 'Failed To Create Event');
    }
  } catch (error) {
    showToast('error', "Unsucessful operation");
  }
}

function clearForm() {
  document.getElementById("newDesc").value = "";
  
  const dateInput = document.getElementById("newDate");
  if (dateInput) dateInput.value = "";
  updateMinDate();

  const timeInput = document.getElementById("newTime");
  const timeLabel = document.getElementById("timeLabel");
  if (timeInput) timeInput.value = "";
  if (timeLabel) timeLabel.textContent = "Select Time";

  buildTimeSlots(); 
  updateInviteDropdown();

  document.getElementById("inviteAllCheck").checked = false;
  selectedInvited = [];
  updateInviteLabel();
  updateSelectedPreview();
  highlightSelected();
  document.getElementById("inviteDropdown").style.display = "none";
  clearErrors(['error-newDesc', 'error-newDate', 'error-newTime', 'error-invitedUsers']);
}

// ============================================================
// DATE & TIME LOGIC
// ============================================================

function updateMinDate() {
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const dateInput = document.getElementById("newDate");
  if (dateInput) {
    dateInput.setAttribute("min", todayStr);
    if (!dateInput.value) {
      dateInput.value = todayStr;
    }
  }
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
  clearErrors(['error-newTime']);
}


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
      buildTimeSlots();
    }
  }
}

// ============================================================
// EVENT LISTENERS
// ============================================================

document.getElementById("newDate").addEventListener("keydown", function(e) {
  e.preventDefault();
});

document.getElementById("newDate").addEventListener("paste", function(e) {
  e.preventDefault();
});

document.getElementById("newDate").addEventListener("change", function() {
  buildTimeSlots();
  updateInviteDropdown();
  clearErrors(['error-newDate']);
});

document.getElementById("newTime").addEventListener("change", function() {
  updateInviteDropdown();
  clearErrors(['error-newTime']);
});

document.getElementById("newDesc").addEventListener("input", function() {
  if (this.value.trim() !== "") {
    clearErrors(['error-newDesc']);
  }
});

document.addEventListener("click", function(e) {
  let wrapper = document.getElementById("inviteDropdownWrapper");
  if (wrapper && !wrapper.contains(e.target)) {
    document.getElementById("inviteDropdown").style.display = "none";
  }

  let timeWrapper = document.getElementById("timeDropdownWrapper");
  if (timeWrapper && !timeWrapper.contains(e.target)) {
    document.getElementById("timeDropdown").style.display = "none";
  }
});

// START
updateMinDate();
buildTimeSlots();
updateInviteDropdown();
