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

/* =========================
   API FUNCTIONS
========================= */
async function registerUser(data) {
  const response = await fetch(API_REGISTER, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Registration failed');
  }
  return result;
}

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
          window.location.href = "admin_dashboard.html";
        } else {
          window.location.href = "standardUser_dashboard.html";
        }
      } else {
        showError("loginPassError", result.message || "Login failed");
      }
    } catch (error) {
      showError("loginPassError", error.message || "Network error");
    }
  });
}

/* =========================
   REGISTER
========================= */
const regForm = document.getElementById("registerForm");

if (regForm) {
  regForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    clearErrors([
      "firstNameError",
      "lastNameError",
      "usernameError",
      "emailError",
      "passwordError",
      "confirmError"
    ]);

    const first = document.getElementById("firstName").value.trim();
    const last = document.getElementById("lastName").value.trim();
    const user = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const pass = document.getElementById("password").value.trim();
    const confirm = document.getElementById("confirm").value.trim();

    let hasError = false;

    if (!first) {
      showError("firstNameError", "First name is required");
      hasError = true;
    } else if (!isValidName(first)) {
      showError("firstNameError", "First name contains invalid characters");
      hasError = true;
    }

    if (!last) {
      showError("lastNameError", "Last name is required");
      hasError = true;
    } else if (!isValidName(last)) {
      showError("lastNameError", "Last name contains invalid characters");
      hasError = true;
    }

    if (!user) {
      showError("usernameError", "Username is required");
      hasError = true;
    }
    else if (!isValidName(user)) {
      showError("usernameError", "Username contains invalid characters");
      hasError = true;
    }

    if (!email) {
      showError("emailError", "Email is required");
      hasError = true;
    } else if (!isValidEmail(email)) {
      showError("emailError", "Invalid email format");
      hasError = true;
    }

    if (!pass) {
      showError("passwordError", "Password is required");
      hasError = true;
    } else if (pass.length < 8 || pass.length > 15) {
      showError("passwordError", "Password must be 8-15 characters");
      hasError = true;
    }

    if (!confirm) {
      showError("confirmError", "Please confirm password");
      hasError = true;
    } else if (pass !== confirm) {
      showError("confirmError", "Passwords do not match");
      hasError = true;
    }

    if (hasError) return;

    try {
      const result = await registerUser({
        username: user,
        firstName: first,
        lastName: last,
        email,
        password: pass,
        confirmPassword: confirm
      });

      // Save session data (token and user info)
      if (result.token) localStorage.setItem('token', result.token);
      if (result.userId) localStorage.setItem('userId', result.userId);
      if (result.email) localStorage.setItem('userEmail', result.email);
      // Decode token to get the role
      const token = localStorage.getItem('token');
      const decodedToken = JSON.parse(atob(token.split('.')[1]));
      const role = decodedToken.role;
      if (role && role.toLowerCase() === 'admin') {
        window.location.href = "admin_dashboard.html";
      } else {
        window.location.href = "standardUser_dashboard.html";
      }

    } catch (error) {
      showError("emailError", error.message || "Network error");
    }
  });
  function logout() {
  window.location.href = "login.html";    // redirect to login page
}
}