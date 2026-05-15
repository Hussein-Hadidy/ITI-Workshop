/* =========================
   API FUNCTIONS
========================= */
async function registerUser(data) {
  const response = await fetch(API_REGISTER, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const error = new Error();
    error.status = response.status;
    try {
      const result = await response.json();
      error.message = result.message || 'Registration failed';
    } catch (e) {
      error.message = 'Registration failed';
    }
    throw error;
  }
  return await response.json();
}

/* =========================
   REGISTER
========================= */
const regForm = document.getElementById("registerForm");

if (regForm) {
  regForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const errorIds = [
      "firstNameError",
      "lastNameError",
      "usernameError",
      "emailError",
      "passwordError",
      "confirmError"
    ];
    clearErrors(errorIds);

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
      showError("confirmError", "Confirm Password is required");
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

      showToast('success', 'Registration Successful!');

      // Save session data (token and user info)
      if (result.token) localStorage.setItem('token', result.token);
      if (result.userId) localStorage.setItem('userId', result.userId);
      if (result.email) localStorage.setItem('userEmail', result.email);
      // Decode token to get the role
      const token = localStorage.getItem('token');
      const decodedToken = JSON.parse(atob(token.split('.')[1]));
      const role = decodedToken.role;

      setTimeout(() => {
        if (role && role.toLowerCase() === 'admin') {
          window.location.replace("Admin_dashboard.html");
        } else {
          window.location.replace("standardUser_dashboard.html");
        }
      }, 2000);

    } catch (error) {
      if (error.status === 409) {
        showError("emailError", "This email is already registered");
      } else {
        showToast('error', "Unsucessful operation");
      }
    }
  });

  // Real-time error clearing
  const inputMap = {
    "firstName": "firstNameError",
    "lastName": "lastNameError",
    "username": "usernameError",
    "email": "emailError",
    "password": "passwordError",
    "confirm": "confirmError"
  };

  Object.keys(inputMap).forEach(inputId => {
    const inputEl = document.getElementById(inputId);
    if (inputEl) {
      inputEl.addEventListener("input", function() {
        if (this.value.trim() !== "") {
          clearErrors([inputMap[inputId]]);
        }
      });
    }
  });

  // Clear errors on reset
  regForm.addEventListener("reset", function() {
    clearErrors([
      "firstNameError",
      "lastNameError",
      "usernameError",
      "emailError",
      "passwordError",
      "confirmError"
    ]);
  });
}
