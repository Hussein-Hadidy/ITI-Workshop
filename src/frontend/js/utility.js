/* =========================
   HELPERS
========================= */
function isValidName(name) {
  return /^[a-zA-Z0-9 ]+$/.test(name);
}

function isValidEmail(email) {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
}

function showError(id, msg) {
  const element = document.getElementById(id);
  if (element) element.textContent = msg;
}

function clearErrors(ids) {
  ids.forEach(id => {
    const element = document.getElementById(id);
    if (element) element.textContent = "";
  });
}
