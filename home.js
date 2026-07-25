window.addEventListener("DOMContentLoaded", () => {
  const authBtn = document.getElementById("authButton");

  // Check if a user is logged in (from localStorage)
  const userId = localStorage.getItem("user_id");

  if (userId) {
    // If logged in → show Logout button
    authBtn.textContent = "Logout";
    authBtn.removeAttribute("href"); // disable link
    authBtn.style.cursor = "pointer";

    // Logout functionality
    authBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to log out?")) {
        localStorage.removeItem("user_id"); // clear user session

        // Optional: also clear PHP session if used
        fetch("logout.php", { method: "POST" }).finally(() => {
          // Redirect back to login page
          window.location.href = "login_page.html";
        });
      }
    });
  } else {
    // If not logged in → show Login link
    authBtn.textContent = "Login";
    authBtn.href = "login_page.html";
  }
});
