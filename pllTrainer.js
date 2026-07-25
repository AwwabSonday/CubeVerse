// =========================
// CubeVerse PLL Timer (User-Based, No Average)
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
const mode = "plltimer";

// Ensure login
if (!userId) {
  alert("⚠️ Please login first to use the PLL timer.");
  window.location.href = "login_page.html";
}

// ✅ Preserve Logs Header
if (!record.querySelector("h3")) {
  const h3 = document.createElement("h3");
  h3.textContent = "Logs";
  record.prepend(h3);
}

// --- Load PLL Algs ---
let algorithms = [
  "U2 F B D2 F B D2 F2 R2 D2 R2 B2 L2 U2 F2 L2",
  "U2 L2 D' L2 B2 L2 D L R' B2 D2 F2 U2 L' R' F2 D2",
  "U L2 U' B2 L2 B2 U L2 B2 U2 B2 L2 B2 U2 L2 B2 U2 L2",
  "U' L R U2 L R' U' L2 U' L2 U' L2 U' L2 U' L2 F2 L2 F2",
  "U' B F R2 B F' U' F2 D2 R2 U' L2 U' B2 R2 D2 L2 U' B2",
  "F B' U2 F' B U2 L2 B2 U' B2 U2 L2 U B2 U2 B2 L2",
  "F B' U2 F' B U2 L2 F2 U F2 U2 L2 U' F2 U2 F2 L2",
  "U R L U2 R L U B2 U2 L2 D' L2 F2 D2 F2 U R2 U2 F2",
  "U' F B U2 F' B U' R2 U L2 D' L2 U' F2 D L2 D' R2",
  "B F U2 B F' U R2 U2 B2 R2 B2 U' L2 U' R2 U B2 L2",
  "R L U2 R L U' D' F2 D F2 L2 U R2 U' L2 F2 U' L2",
  "U2 F B D2 F B' D' L2 B2 D' L2 B2 U' F2 L2 R2 U L2 D'",
  "U2 F B U2 F B' L2 R2 U' R2 U F2 U' R2 D F2 B2 R2 D'",
  "U2 L R U2 L R F2 U L2 U' R2 U B2 R2 D B2 R2",
  "F B U2 F B' U L2 B2 R2 B2 L2 D' F2 D R2 U' F2",
  "U F B U2 F B' D' L2 U L2 B2 D F2 D' B2 D R2 F2 R2",
  "U F B U2 F' B U L2 F2 D F2 D' R2 U B2 L2 F2 L2 D",
  "R L U2 R L U D' F2 U' F2 D R2 D' F2 D L2",
  "U L R U2 L R U B2 U' F2 U R2 U' F2 D L2 D' L2 R2",
  "U R L U2 R L' U R2 F2 R2 L2 D F2 D' B2 D L2 B2",
  "U L R B2 L R U L2 U' R2 B2 U' B2 U B2 L2 U' L2 B2"
];

const caseMap = {
  "H": 0,
  "Ua": 1,
  "Ub": 2,
  "Z": 3,
  "E": 4,
  "Na": 5,
  "Nb": 6,
  "V": 7,
  "Y": 8,
  "Aa": 9,
  "Ab": 10,
  "F": 11,
  "Ga": 12,
  "Gb": 13,
  "Gc": 14,
  "Gd": 15,
  "Ja": 16,
  "Jb": 17,
  "Ra": 18,
  "Rb": 19,
  "T": 20
};



let length;
let items = [];
let data = localStorage.getItem("pllSelected");

if (data) {
  items = JSON.parse(data);
}
length = items.length;

let numGen = () => {
  if (length == 0) {
    return Math.floor(Math.random() * algorithms.length);
  }

  let randomNum = Math.floor(Math.random() * length);
  let caseName = items[randomNum];  // <-- correct

  return caseMap[caseName];         // returns correct index now
};




let changeAlgo = () => {
  return algo.innerText = algorithms[numGen()];
}

changeAlgo();


body.addEventListener("keydown", (e) => {
  if (e.key === " ") time.style.color = "#27ae60";
});

body.addEventListener("keyup", (e) => {
  if (e.key === " ") {
    if (!startTime) {
      startTime = Date.now();
      interval = setInterval(() => {
        logTime = ((Date.now() - startTime) / 1000).toFixed(2);
        time.innerText = logTime;
      }, 100);
    } else {
      clearInterval(interval);
      time.style.color = "#000";

      const currentSolve = parseFloat(logTime);
      if (isNaN(currentSolve) || currentSolve <= 0) return;

      currentTimeDisplay.innerText = currentSolve.toFixed(2);

      const logEntry = document.createElement("p");
      logEntry.textContent = currentSolve.toFixed(2);
      record.appendChild(logEntry);

      number++;
      solvesDisplay.innerText = `Solves : ${number}`;
      solveHistory.push(currentSolve);

      if (currentSolve < bestTime) {
        bestTime = currentSolve;
        bestTimeDisplay.innerText = bestTime.toFixed(2);
      }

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
  if (!confirm("⚠️ Reset all PLL stats and logs?")) return;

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
    if (!data.ok) console.warn("Save failed:", data);
    else console.log(" Solve saved:", data);
  } catch (err) {
    console.error("❌ Save error:", err);
  }
}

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
    console.error(" Failed to load stats or logs:", err);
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
    if (data.ok) console.log("All PLL logs deleted successfully.");
    else console.warn("Failed to delete logs:", data);
  } catch (err) {
    console.error("Error deleting logs:", err);
  }
}
