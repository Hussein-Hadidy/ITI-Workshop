/* =========================

   API FUNCTIONS
========================= */
async function loginUser(data) {
  const response = await fetch(API_LOGIN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Login failed');
  }
  return result;
}

/* =========================
   LOGIN
========================= */
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    clearErrors(["loginUserError", "loginPassError"]);

    const user = document.getElementById("loginUser").value.trim();
    const pass = document.getElementById("loginPass").value.trim();

    let hasError = false;

    if (!user) {
      showError("loginUserError", "Username is required");
      hasError = true;
    }

    if (!pass) {
      showError("loginPassError", "Password is required");
      hasError = true;
    }

    if (hasError) return;

    try {
      const result = await loginUser({ username: user, password: pass });
      // Save session data (token and user info)
      if (result.token) {
        localStorage.setItem('token', result.token);
        localStorage.setItem('userId', result.userId);
        localStorage.setItem('userEmail', result.email);
        // Decode token to get the role
        const token = localStorage.getItem('token');
        const decodedToken = JSON.parse(atob(token.split('.')[1]));
        const role = decodedToken.role;
        if (role && role.toLowerCase() === 'admin') {
          window.location.replace("Admin_dashboard.html");
        } else {
          window.location.replace("standardUser_dashboard.html");
        }
      } else {
        showError("loginPassError", "Please enter valid Credentials");
      }
    } catch (error) {
      if (error instanceof TypeError) {
        showToast('error', "Network error: Cannot connect to server.");
      } else {
        showError("loginPassError", "Please enter valid Credentials");
      }
    }
  });
}
