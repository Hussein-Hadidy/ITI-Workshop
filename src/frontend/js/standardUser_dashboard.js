let events = [];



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
      renderEvents(events, "events-list", false);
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