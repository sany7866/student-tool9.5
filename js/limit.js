// =====================
// limit.js (FINAL PRO LOGIC)
// =====================

// CONFIG
const MAX_USAGE = 5;
const RESET_TIME = 12 * 60 * 60 * 1000; // 12 hours
const COOLDOWN_TIME = 30 * 1000;        // 30 sec

// STATE
let smartUsage = 0;
let lastReset = 0;
let cooldown = false;
let cooldownTimer = null;

// =====================
// INIT
// =====================
function initLimit() {

  smartUsage = parseInt(localStorage.getItem("smartUsage"));
  if (isNaN(smartUsage)) smartUsage = 0;

  lastReset = parseInt(localStorage.getItem("lastReset"));
  if (isNaN(lastReset)) lastReset = Date.now();

  checkReset();
  updateCounter();
}

// =====================
// RESET AFTER 12 HOURS
// =====================
function checkReset() {

  const now = Date.now();

  if (now - lastReset >= RESET_TIME) {

    smartUsage = 0;
    lastReset = now;

    localStorage.setItem("smartUsage", smartUsage);
    localStorage.setItem("lastReset", lastReset);
  }
}

// =====================
// MAIN CHECK
// =====================
function checkLimit(type = "solver") {

  checkReset();

  if (type === "percentage") return true;

  // cooldown active (only visual timer, NOT blocking system permanently)
  if (cooldown) {
    showErrorSafe("⏳ Wait 30s before next solve...");
    return false;
  }

  // allow usage until 5
  if (smartUsage < MAX_USAGE) {

    smartUsage++;

    localStorage.setItem("smartUsage", smartUsage);
    updateCounter();

    return true;
  }

  // AFTER 5/5 → always show timer but KEEP 5/5 SAME
  startCooldown();
  return false;
}

// =====================
// 30s COOLDOWN (AFTER 5/5 ONLY)
// =====================
function startCooldown() {

  if (cooldown) return;

  cooldown = true;

  let timeLeft = COOLDOWN_TIME / 1000;

  updateCooldownUI(timeLeft);

  cooldownTimer = setInterval(() => {

    timeLeft--;

    updateCooldownUI(timeLeft);

    if (timeLeft <= 0) {

      clearInterval(cooldownTimer);

      cooldown = false;

      // IMPORTANT:
      // DO NOT CHANGE 5/5 AFTER LIMIT
      smartUsage = MAX_USAGE;

      localStorage.setItem("smartUsage", smartUsage);

      updateCounter();
    }

  }, 1000);
}

// =====================
// UI COUNTER (IMPORTANT FIX)
// =====================
function updateCounter() {

  const el = document.getElementById("usageCounter");
  if (!el) return;

  el.innerHTML = `Free Uses: ${smartUsage}/${MAX_USAGE}`;
}

// =====================
// COOLDOWN UI
// =====================
function updateCooldownUI(sec) {

  const el = document.getElementById("usageCounter");
  if (!el) return;

  el.innerHTML = `⏳ Wait ${sec}s... (5/5 active)`;
}

// =====================
// SAFE ERROR
// =====================
function showErrorSafe(msg) {

  if (typeof showError === "function") {
    showError(msg);
  } else {
    alert(msg);
  }
}

// =====================
// MANUAL RESET DEBUG
// =====================
function resetUsage() {

  localStorage.removeItem("smartUsage");
  localStorage.removeItem("lastReset");

  smartUsage = 0;
  cooldown = false;

  if (cooldownTimer) clearInterval(cooldownTimer);

  updateCounter();
}