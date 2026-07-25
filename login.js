
document.querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);

  const res = await fetch("login.php", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  console.log("Login response:", data);

  if (data.ok) {
    // Store user_id in localStorage for later use
    localStorage.setItem("user_id", data.user_id);
    localStorage.setItem("username", data.username);

    alert(`Welcome, ${data.username}!`);
    window.location.href = "home_page.html";
  } else {
    alert(data.error);
  }
});

