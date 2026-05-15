/* =========================
   API FUNCTIONS
========================= */
async function loginUser(data) {
  const response = await fetch(API_LOGIN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const error = new Error();
    error.status = response.status;
    try {
      const result = await response.json();
      error.message = result.message || 'Login failed';
    } catch (e) {
      error.message = 'Login failed';
    }
    throw error;
  }
  return await response.json();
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
      }
    } catch (error) {
      if (error.status === 401) {
        showError("loginPassError", "Please enter valid Credentials");
      } else {
        showToast('error', "Unsucessful operation");
      }
    }
  });
}
