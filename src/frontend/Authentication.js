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
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function clearErrors(ids) {
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
}

/* =========================
   STORAGE
========================= */
function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

/* =========================
   LOGIN
========================= */
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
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

    const users = getUsers();
    const found = users.find(u => u.username === user && u.password === pass);

    if (!found && !(user === "admin" && pass === "1234")) {
      showError("loginPassError", "Invalid username or password");
      return;
    }

    alert("Login successful!");
  });
}

/* =========================
   REGISTER
========================= */
const regForm = document.getElementById("registerForm");

if (regForm) {
  regForm.addEventListener("submit", function (e) {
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

    const users = getUsers();

    if (users.find(u => u.email === email)) {
      showError("emailError", "Email already exists");
      return;
    }

    users.push({ username: user, email, password: pass });
    saveUsers(users);

    alert("Account created successfully!");
    regForm.reset();
  });
}