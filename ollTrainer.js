// =========================
// CubeVerse OLL Timer (User-Based, No Average)
// =========================

let body = document.querySelector("body");
let time = document.querySelector(".time");
let record = document.querySelector(".history");
let currentTimeDisplay = document.querySelector("#currentTime");
let bestTimeDisplay = document.querySelector("#bestTime");
let algo = document.querySelector("#algo");
let solvesDisplay = document.querySelector("#solves");
let icon = document.querySelector("i");

// Stats
let number = 0;
let bestTime = Infinity;
let solveHistory = [];

// Timer
let startTime = null;
let interval = null;
let logTime = 0;

// User ID and Mode
const userId = localStorage.getItem("user_id");
const mode = "olltimer";

// Ensure user is logged in
if (!userId) {
  alert("⚠️ Please login first to use the OLL timer.");
  window.location.href = "login_page.html";
}

// ✅ Preserve Logs Header
if (!record.querySelector("h3")) {
  const h3 = document.createElement("h3");
  h3.textContent = "Logs";
  record.prepend(h3);
}

// --- Load OLL Cases (from localStorage) ---
let algorithms = ["U2 R' U2 L F' U2 L F R' D2 B2 U L2 U R2 B2 L2 D L2 D F2",
    "U' B L U2 L' F' L' B L' F' L2 D' F2 U R2 F2 D' L2 D2 F2",
    "U' B L2 F' L' U2 F L' B' U F2 U B2 D B2 R2 B2 D2 L2 D B2",
    "U2 R' F2 L F U2 L' F R U' L2 U' R2 D' R2 B2 R2 D2 F2 D' R2",
    "U L R' F' L' B' R2 B R' U2 R2 U F2 U2 R2 U' F2 R2 U F2",
    "U B' R B' R2 U' F R' F U' L2 D' L2 U B2 F2 U R2 B2 U' R2",
    "U F R B U B' U R' U2 F U F2 U L2 D2 B2 D B2 D L2",
    "U L R' F2 U2 F' L R U2 B2 D' B2 D R2 D' F2 U L2 U' R2",
    "B2 U L' R2 F' L2 F L U B2 R2 F2 U B2 U' B2 R2 U2 F2 L2 F2",
    "U L2 F' L U2 L' U2 L' F L2 R2 B2 U B2 U' B2 R2 U2 F2 L2 F2",
    "U' R' U' F' U F R F2 U2 R2 B2 L2 D' L2 B2 R2 U F2",
    "U' B2 L2 B2 F' R' F2 R F' R2 U' F2 R2 U' B2 D' B2 U' R2 U' R2",
    "U' B U' L' B' U2 F2 D R' D B2 L2 B2 L2 D L2 D B2 L2 B2 F2",
    "B L' B' U B2 L D L' D' B2 U2 L2 U' L2 U' L2 U2 L2",
    "U L B L2 B' L U D' R2 D L2 D' R2 U' D L2",
    "U2 B2 U L' D B D' B' L U L2 F2 U' B2 R2 B2 F2 U2 D' B2",
    "U' F B L F2 L F B D2 R2 U L2 U' F2 D B2 D R2 D' L2 F2",
    "U2 B R D L2 B D2 R U' F U F2 U L2 D B2 D' L2 F2 D B2",
    "U L' U' B2 L B2 L2 U L B2 U F2 D2 L2 U' R2 U' B2 L2 D' R2",
    "U' R2 F D' B' R2 B' D F D' R2 D F2 U' B2 R2 B2 D B2 D' L2",
    "U2 B R2 B' L2 B R2 B D2 R2 D2 B2 U B2 D' R2 D B2 U2 L2",
    "L2 U L D' R2 D L D' L2 R2 D F2 U' F2 L2",
    "U2 F2 U R U' L2 U R U' F2 R2 B2 U' F2 U' L2 U L2 U' R2 D'",
    "U R U R2 U' R2 U R B2 U2 B2 R2 B2 U F2 U B2 U' F2 U R2",
    "U' B U2 B' U' B U' B U' B2 D B2 D' R2 U R2 B2",
    "U2 L U2 L' B' U B' R' U' R U' L2 U B2 U B2 L2 D' B2 D",
    "U R' F' L F' L' F2 R F2 U L2 U' L2 F2 D' L2 D L2",
    "U F R' F' U2 L' B2 L U' F2 U' R2 U' L2 R2 D L2 U F2",
    "U' R' L U2 L' U' F' U F R B2 R2 U B2 U R2 B2 U2 R2 B2",
    "U L F' L' R2 F R F2 R F' U' F2 R2 D' L2 U L2 F2 D F2",
    "U2 L' U' B U L' D' B U' B' U' L2 F2 U' R2 F2 U2 L2 B2 U L2",
    "U B L' B L' U D2 R F2 R' D2 L2 U' L2 B2 U R2 D' F2 D R2",
    "U' R U R' U' B2 L2 D' B R' B F2 R2 U' B2 U L2 U' B2 F2 R2",
    "F' L2 D L' D' L' F U' B2 U B2 U B2 U B2 U' B2 U B2",
    "U' L F' L B L2 B D2 F U F2 D' F2 L2 F2 D2 R2 D F2",
    "R2 F D R U R' U' D' F U' F2 R2 U' B2 D' F2 D F2 B2",
    "U2 F R B' R B R2 F' U' F2 L2 R2 U R2 U' R2 D R2 D' L2 F2",
    "U2 B L R2 U L' U' R2 B U R2 U R2 U' R2 B2 R2 D B2 D' R2",
    "U R' U' R' U R B' R B U' B2 R2 F2 D B2 L2 B2 D' B2 F2",
    "U' B2 R D' B' D B R U F2 R2 U2 B2 U' R2 F2 D F2 R2 D L2",
    "U R2 F2 R' B U B' U' R B2 D B2 D' F2 D B2 D' B2 R2",
    "U' L D F R2 D2 L B2 D' B' D' R2 F2 U' R2 U R2 D' F2 L2",
    "U2 F U F R2 U D2 L B' L B2 L2 D' R2 D L2 D L2 F2 D F2",
    "U2 F D B2 D2 R' D R F D L2 U L2 U' F2 D F2 B2 D' F2",
    "U' R B2 R2 F R B2 R2 F L2 U' F2 R2 B2 D' B2",
    "U L2 B L F2 B' L' F2 L U2 R2 D' L2 D R2 U2 L2 U F2 U' L2",
    "U' L F2 R2 F L B2 L2 F L2 F2 U F2 U' B2 U L2 B2 D B2",
    "F2 R' F L F L' F2 R U' L2 R2 D L2 U' F2 L2 D' B2 D' L2",
    "U' L U' L2 U F' L2 F U' L U' F2 B2 D R2 D2 R2 D F2 B2",
    "B L2 B2 F R' F R' B U R2 U' L2 B2 F2 D L2 D' R2 B2",
    "U2 R B' L2 B U' L2 U B' R' U B2 D L2 D' B2 L2 U' B2",
    "U' R2 L F' R2 F R2 F' L D F2 D' B2 D F2 D' R2 B2 L2 F2",
    "U2 R2 F R' B' R' B R2 F U' R2 U' R2 U F2 U R2",
    "U2 R U B U' B' R U2 B2 U2 R2 U B2 U B2 L2 D F2 D' L2",
    "F R U R U R2 U2 F' U' F2 R2 D R2 D2 F2 U' F2 D F2",
    "U B2 U' R L2 F R2 F' R U B2 D' R2 U' B2 D' F2 D2 B2 R2",
    "U L U F U' F' L U B2 U' B2 L2 D' L2 F2 U L2 B2 R2 D2 B2"]
let items = [];
let data = localStorage.getItem("ollSelected");
if (data) items = JSON.parse(data);
let length = items.length;

function numGen() {
  if (length === 0) return Math.floor(Math.random() * algorithms.length);
  let randomNum = Math.floor(Math.random() * length);
  return items[randomNum] - 1;
}

function changeAlgo() {
  algo.innerText = algorithms[numGen()];
}
changeAlgo();

// ======================
// TIMER CONTROLS
// ======================
body.addEventListener("keydown", (e) => {
  if (e.key === " ") time.style.color = "#27ae60";
});

body.addEventListener("keyup", (e) => {
  if (e.key === " ") {
    if (!startTime) {
      // Start timer
      startTime = Date.now();
      interval = setInterval(() => {
        logTime = ((Date.now() - startTime) / 1000).toFixed(2);
        time.innerText = logTime;
      }, 100);
    } else {
      // Stop timer
      clearInterval(interval);
      time.style.color = "#000";

      const currentSolve = parseFloat(logTime);
      if (isNaN(currentSolve) || currentSolve <= 0) return;

      currentTimeDisplay.innerText = currentSolve.toFixed(2);

      // Add log
      const logEntry = document.createElement("p");
      logEntry.textContent = currentSolve.toFixed(2);
      record.appendChild(logEntry);

      // Update stats
      number++;
      solvesDisplay.innerText = `Solves : ${number}`;
      solveHistory.push(currentSolve);

      // Best
      if (currentSolve < bestTime) {
        bestTime = currentSolve;
        bestTimeDisplay.innerText = bestTime.toFixed(2);
      }

      // Save to DB (store ms)
      saveSolve(mode, currentSolve * 1000, "OK");

      startTime = null;
      changeAlgo();
    }
  }
});

// ======================
// RESET BUTTON
// ======================
icon.addEventListener("click", async () => {
  if (!confirm("⚠️ Are you sure you want to reset all OLL stats and logs?")) return;

  const heading = record.querySelector("h3");
  record.innerHTML = "";
  if (heading) record.appendChild(heading);

  solveHistory = [];
  number = 0;
  bestTime = Infinity;

  currentTimeDisplay.innerText = "-";
  bestTimeDisplay.innerText = "-";
  solvesDisplay.innerText = "Solves : 0";
  time.innerText = "0.00";

  icon.classList.toggle("animation");
  changeAlgo();

  await deleteAllLogs();
});

// ======================
// DATABASE CONNECTIVITY
// ======================
async function saveSolve(mode, timeMs, penalty = "OK") {
  try {
    const res = await fetch("save_times.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, mode, time_ms: timeMs, penalty }),
    });
    const data = await res.json();
    if (!data.ok) console.warn("⚠️ Save failed:", data);
    else console.log("✅ Solve saved:", data);
  } catch (err) {
    console.error("❌ Save error:", err);
  }
}

// ✅ Load stats from DB
document.addEventListener("DOMContentLoaded", () => loadStats());

async function loadStats() {
  try {
    const res = await fetch(`get_stats.php?user_id=${userId}&mode=${mode}`);
    const data = await res.json();

    const heading = record.querySelector("h3");
    record.innerHTML = "";
    if (heading) record.appendChild(heading);

    if (data.ok && data.stats) {
      if (data.stats.best) {
        bestTime = parseFloat(data.stats.best);
        bestTimeDisplay.innerText = bestTime.toFixed(2);
      }
      if (data.stats.solves) {
        number = parseInt(data.stats.solves);
        solvesDisplay.innerText = `Solves : ${number}`;
      }
    }

    // ✅ Load logs
    const logsRes = await fetch(`get_solve_logs.php?user_id=${userId}&mode=${mode}`);
    const logsData = await logsRes.json();

    if (logsData.ok && logsData.solves.length > 0) {
      logsData.solves.forEach((entry) => {
        const logItem = document.createElement("p");
        const seconds = parseFloat(entry.time).toFixed(2);
        logItem.textContent = seconds;
        record.appendChild(logItem);
      });
    }
  } catch (err) {
    console.error("❌ Failed to load stats or logs:", err);
  }
}

async function deleteAllLogs() {
  try {
    const res = await fetch("delete_logs.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, mode }),
    });
    const data = await res.json();
    if (data.ok) console.log("🗑️ All OLL logs deleted successfully.");
    else console.warn("⚠️ Failed to delete logs:", data);
  } catch (err) {
    console.error("❌ Error deleting logs:", err);
  }
}
