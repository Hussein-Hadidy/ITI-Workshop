/**
 * Shared logic for rendering events across different dashboards.
 */

/**
 * Formats a 24-hour time string (HH:MM) to 12-hour format with AM/PM (HH:MM AM/PM).
 */
function formatAMPM(time24) {
  if (!time24) return "";
  let [h, m] = time24.split(":");
  let hh = parseInt(h);
  let ampm = hh >= 12 ? "PM" : "AM";
  hh = hh % 12;
  hh = hh ? hh : 12; 
  return `${String(hh).padStart(2, '0')}:${m} ${ampm}`;
}

/**
 * Renders a list of events into a specified container.
 * @param {Array} list - The list of event objects from the API.
 * @param {string} containerId - The ID of the HTML element to render into.
 * @param {boolean} isAdmin - Whether to show admin-specific buttons (like "Show All Invited Users").
 */
function renderEvents(list, containerId, isAdmin = false) {
  const container = document.getElementById(containerId);
  if (!container) {
    console.error(`Container with ID "${containerId}" not found.`);
    return;
  }
  
  container.innerHTML = ""; // Clear old content

  if (list.length === 0) {
    container.innerHTML = "<p style='color:#888;padding:10px'>No events found.</p>";
    return;
  }

  list.forEach(event => {
    const div = document.createElement("div");
    div.className = "event";

    // Extract date parts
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

    // Admin-only button for showing invited users
    let adminButtons = isAdmin 
      ? `<button class="btn-action btn-show-invited" onclick="showInvited('${eventId}')">SHOW ALL INVITED USERS</button>` 
      : "";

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
        ${adminButtons}
        <button class="btn-action btn-show-comments" onclick="showComments('${eventId}')">SHOW ALL COMMENTS</button>
      </div>`;

    container.appendChild(div);
  });
}
