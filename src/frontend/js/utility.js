/* =========================
   HELPERS
========================= */
function isValidName(name) {
  return /^[a-zA-Z0-9 ]+$/.test(name);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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
