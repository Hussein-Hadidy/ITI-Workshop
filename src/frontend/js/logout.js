/**
 * Shared logout logic for Admin and Standard User dashboards
 */

function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}
