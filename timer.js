// =========================
// CubeVerse Timer Script (Fixed Zero-Log Issue)
// =========================

let body = document.querySelector("body");
let time = document.querySelector(".time");
let record = document.querySelector(".history");
let currentTime = document.querySelector("#currentTime");
let bestTimeDisplay = document.querySelector("#bestTime");
let solves = document.querySelector("#solves");
let avg = document.querySelector("#average");
let algo = document.querySelector("#algo");
let icon = document.querySelector("i");

// Stats
let number = 0;
let bestTime = Infinity;
let avgTime = 0;
let solveHistory = [];

// Timer
let logTime;
let startTime = null;
let interval = null;

// Scramble move sets
let fMove = ["F ", "F' ", "F2 "];
let dMove = ["D ", "D' ", "D2 "];
let uMove = ["U ", "U' ", "U2 "];
let lMove = ["L ", "L' ", "L2 "];
let rMove = ["R ", "R' ", "R2 "];
let bMove = ["B ", "B' ", "B2 "];

function randomNum() {
  return Math.floor(Math.random() * 3);
}

function changeAlgo() {
  let scramble = "";
  for (let i = 0; i < 4; i++) {
    scramble += rMove[randomNum()];
    scramble += uMove[randomNum()];
    scramble += fMove[randomNum()];
    scramble += dMove[randomNum()];
    scramble += lMove[randomNum()];
    scramble += bMove[randomNum()];
  }
  algo.innerText = scramble;
}
changeAlgo();



// ✅ Load stats from database
const userId = localStorage.getItem("user_id");
const mode = "timer";

async function loadStats() {
  try {
    const res = await fetch(`get_stats.php?user_id=${userId}&mode=${mode}`);
    const data = await res.json();

    if (data.ok && data.stats) {
      if (data.stats.best) {
        bestTime = parseFloat(data.stats.best);
        bestTimeDisplay.innerText = bestTime.toFixed(2);
      }

      if (data.stats.avg) {
        avgTime = parseFloat(data.stats.avg);
        avg.innerText = `Average : ${avgTime.toFixed(2)}`;
      }

      if (data.stats.solves) {
        number = parseInt(data.stats.solves);
        solves.innerText = `Solves : ${number}`;
      }
    }

    const logsRes = await fetch(`get_solve_logs.php?user_id=${userId}&mode=${mode}`);
    const logsData = await logsRes.json();

    if (logsData.ok && logsData.solves.length > 0) {
      logsData.solves.forEach((entry) => {
        const timeVal = parseFloat(entry.time);
        if (!isNaN(timeVal) && timeVal > 0) {
          const p = document.createElement("p");
          p.innerText = timeVal.toFixed(2);
          record.appendChild(p);
        }
      });
    }
  } catch (err) {
    console.error("⚠️ Failed to load stats:", err);
  }
}
loadStats();

// ✅ Timer control
body.addEventListener("keydown", (event) => {
  if (event.key === " ") time.style.color = "#27ae60";
});

body.addEventListener("keyup", (event) => {
  if (event.key === " ") {
    if (!startTime) {
      // Start
      startTime = Date.now();
      interval = setInterval(() => {
        logTime = ((Date.now() - startTime) / 1000).toFixed(2);
        time.innerText = logTime;
      }, 100);
    } else {
      // Stop
      clearInterval(interval);
      time.style.color = "#000";

      const currentSolveTime = parseFloat(logTime);

      // ✅ Ignore invalid 0 or NaN results
      if (isNaN(currentSolveTime) || currentSolveTime <= 0) return;

      // Add log to UI
      let p = document.createElement("p");
      p.innerText = currentSolveTime.toFixed(2);
      record.appendChild(p);

      // Track solve
      solveHistory.push(currentSolveTime);
      localStorage.setItem(
        "sessionLogs",
        JSON.stringify(solveHistory.filter((t) => typeof t === "number" && t > 0))
      );

      // Update UI
      currentTime.innerText = currentSolveTime.toFixed(2);
      number++;
      solves.innerText = `Solves : ${number}`;

      // Best time
      if (currentSolveTime < bestTime) {
        bestTime = currentSolveTime;
        bestTimeDisplay.innerText = bestTime.toFixed(2);
      }

      // Average
      avgTime = solveHistory.reduce((a, b) => a + b, 0) / solveHistory.length;
      avg.innerText = `Average : ${avgTime.toFixed(2)}`;

      // Save to DB
      saveSolve("timer", currentSolveTime * 1000, "OK");

      startTime = null;
      changeAlgo();
    }
  }
});

// ✅ Reset Button
icon.addEventListener("click", async () => {
  if (!confirm("⚠️ Are you sure you want to reset all Timer stats, logs, and averages?")) return;

  const heading = record.querySelector("h3") || null;
  record.innerHTML = "";
  if (heading) record.appendChild(heading);

  solveHistory = [];
  number = 0;
  bestTime = Infinity;
  avgTime = 0;

  currentTime.innerText = "-";
  bestTimeDisplay.innerText = "-";
  avg.innerText = "Average : 0.00";
  solves.innerText = "Solves : 0";
  time.innerText = "0.00";

  icon.classList.toggle("animation");
  changeAlgo();

  localStorage.removeItem("sessionLogs");

  await deleteAllLogs();
  console.log("✅ Timer fully reset (logs, best, average, and DB cleared).");
});

// ✅ Database Save Function
async function saveSolve(mode, timeMs, penalty = "OK") {
  const res = await fetch("save_times.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, mode, time_ms: timeMs, penalty }),
  });

  try {
    console.log(await res.json());
  } catch {
    console.log("Save returned non-JSON");
  }
}

// ✅ Delete logs from DB
async function deleteAllLogs() {
  try {
    const res = await fetch("delete_logs.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, mode: "timer" }),
    });
    const data = await res.json();
    if (data.ok) console.log("🗑️ All timer logs deleted from database.");
    else console.warn("❌ Failed to delete logs:", data);
  } catch (err) {
    console.error("Error deleting logs:", err);
  }
}

const heading = record.querySelector("h3");
record.innerHTML = "";
if (heading) record.appendChild(heading);

