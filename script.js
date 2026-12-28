(() => {
  "use strict";

  const passwordInput = document.getElementById("password");
  const toggleButton = document.getElementById("toggle-visibility");
  const meter = document.getElementById("strength-meter");
  const meterFill = document.getElementById("meter-fill");
  const strengthLabel = document.getElementById("strength-label");
  const scoreText = document.getElementById("score-text");
  const scoreValue = document.getElementById("score-value");
  const checksCount = document.getElementById("checks-count");
  const feedback = document.querySelector("#feedback p");
  const generateButton = document.getElementById("generate-button");
  const copyButton = document.getElementById("copy-button");

  const criteria = {
    length: value => value.length >= 12,
    long: value => value.length >= 16,
    lower: value => /[a-z]/.test(value),
    upper: value => /[A-Z]/.test(value),
    number: value => /\d/.test(value),
    symbol: value => /[^A-Za-z0-9]/.test(value)
  };

  // Undo common character swaps, so "P@ssw0rd" is read as "password".
  const swaps = { "@": "a", "4": "a", "0": "o", "3": "e", "1": "i", "!": "i", "5": "s", "$": "s" };
  const sequences = ["0123456789", "9876543210", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

  function hasSequence(value) {
    for (let i = 0; i + 4 <= value.length; i++) {
      const part = value.slice(i, i + 4);
      if (sequences.some(sequence => sequence.includes(part))) return true;
    }
    return false;
  }

  function hasCommonPattern(value) {
    const lower = value.toLowerCase();
    const normalized = lower.replace(/[@4031!5$]/g, char => swaps[char]);
    const common = ["password", "qwerty", "letmein", "admin", "welcome", "iloveyou"];
    if (common.some(word => lower.includes(word) || normalized.includes(word))) return true;
    if (/(.)\1{2,}/.test(value)) return true; // aaa
    if (/(.{4,}).*\1/.test(lower)) return true; // the same part twice
    if (/(19|20)\d{2}/.test(value)) return true; // years
    return hasSequence(lower);
  }

  function calculateStrength(value) {
    if (!value) return { score: 0, label: "Not tested", level: "", tips: "Use a long, unique passphrase. Avoid personal details and passwords you have used before.", passed: 0 };

    const results = Object.entries(criteria).map(([key, test]) => [key, test(value)]);
    const passed = results.filter(([, ok]) => ok).length;
    const variety = [/[a-z]/.test(value), /[A-Z]/.test(value), /\d/.test(value), /[^A-Za-z0-9]/.test(value)].filter(Boolean).length;
    const uniqueRatio = new Set(value).size / value.length;
    const commonPattern = hasCommonPattern(value);

    // A transparent heuristic score, not a cryptographic measurement.
    let score = Math.min(value.length * 3.2, 48) + variety * 8 + Math.round(uniqueRatio * 12);
    if (value.length >= 20) score += 8;
    if (commonPattern) score -= 25;
    if (value.length < 8) score = Math.min(score, 25);
    if (commonPattern && value.length < 16) score = Math.min(score, 30);
    score = Math.max(0, Math.min(100, Math.round(score)));

    let label, level, tips;
    if (score < 35) {
      label = "Weak"; level = "weak";
      tips = commonPattern ? "Avoid common words, predictable sequences, and repeated characters. Choose a longer, unique password." : "Add more length and variety. Aim for at least 12–16 characters.";
    } else if (score < 70) {
      label = "Fair"; level = "medium";
      tips = "Good start. Make it longer, include more character types, and avoid predictable words or patterns.";
    } else if (score < 88) {
      label = "Strong"; level = "strong";
      tips = "This looks strong by the checks here. Make sure it is unique to one account and not reused elsewhere.";
    } else {
      label = "Very strong"; level = "strong";
      tips = "Excellent result. Keep it unique, store it in a trusted password manager, and enable multi-factor authentication.";
    }
    if (commonPattern && score >= 35) {
      score = Math.max(0, score - 12);
      label = score < 35 ? "Weak" : "Fair";
      level = score < 35 ? "weak" : "medium";
      tips = "A common or predictable pattern was detected. Replace it with a less predictable passphrase.";
    }
    return { score, label, level, tips, passed };
  }

  function update() {
    const value = passwordInput.value;
    const result = calculateStrength(value);
    strengthLabel.textContent = result.label;
    strengthLabel.className = `strength-label ${result.level}`;
    meterFill.style.width = `${result.score}%`;
    meterFill.style.background = result.level === "strong" ? "var(--green)" : result.level === "medium" ? "var(--gold)" : "var(--red)";
    meter.setAttribute("aria-valuenow", String(result.score));
    scoreValue.textContent = `${result.score} / 100`;
    scoreText.textContent = value ? "Estimated strength score" : "Enter a password to begin";
    checksCount.textContent = `${result.passed || 0} / 6`;
    feedback.textContent = result.tips;

    for (const [key, test] of Object.entries(criteria)) {
      const item = document.querySelector(`[data-check="${key}"]`);
      const passed = Boolean(value) && test(value);
      item.classList.toggle("passed", passed);
      item.querySelector(".check-icon").textContent = passed ? "✓" : "○";
    }
    copyButton.disabled = !value;
  }

  passwordInput.addEventListener("input", update);

  toggleButton.addEventListener("click", () => {
    const showing = passwordInput.type === "text";
    passwordInput.type = showing ? "password" : "text";
    toggleButton.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    toggleButton.title = showing ? "Show password" : "Hide password";
  });

  function secureRandomIndex(max) {
    const values = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    let value;
    do {
      crypto.getRandomValues(values);
      value = values[0];
    } while (value >= limit);
    return value % max;
  }

  function generatePassword(length = 20) {
    const groups = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "!@#$%&*+-=?_"];
    const all = groups.join("");
    const chars = groups.map(group => group[secureRandomIndex(group.length)]);
    while (chars.length < length) chars.push(all[secureRandomIndex(all.length)]);
    // Fisher-Yates shuffle using the Web Crypto API.
    for (let i = chars.length - 1; i > 0; i--) {
      const j = secureRandomIndex(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join("");
  }

  generateButton.addEventListener("click", () => {
    let password;
    do {
      password = generatePassword();
    } while (hasCommonPattern(password)); // skip rare unlucky results
    passwordInput.value = password;
    passwordInput.type = "text";
    toggleButton.setAttribute("aria-label", "Hide password");
    toggleButton.title = "Hide password";
    update();
  });

  copyButton.addEventListener("click", async () => {
    if (!passwordInput.value) return;
    const original = copyButton.textContent;
    try {
      await navigator.clipboard.writeText(passwordInput.value);
      copyButton.textContent = "Copied!";
    } catch {
      passwordInput.focus();
      passwordInput.select();
      const copied = document.execCommand("copy");
      copyButton.textContent = copied ? "Copied!" : "Select and copy";
    }
    window.setTimeout(() => { copyButton.textContent = original; }, 1600);
  });

  update();
})();
