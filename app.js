(function () {
  const form = document.getElementById("calculator-form");
  const itemInput = document.getElementById("item-name");
  const costInput = document.getElementById("item-cost");
  const savedInput = document.getElementById("money-saved");
  const weeklyInput = document.getElementById("weekly-save");
  const errorBanner = document.getElementById("error-banner");
  const resetBtn = document.getElementById("reset-btn");

  const resultPanel = document.getElementById("result-panel");
  const resultEmoji = document.getElementById("result-emoji");
  const resultHeadline = document.getElementById("result-headline");
  const resultDetail = document.getElementById("result-detail");
  const progressWrap = document.getElementById("progress-wrap");
  const progressSavedLabel = document.getElementById("progress-saved-label");
  const progressPercentLabel = document.getElementById("progress-percent-label");
  const progressBarRole = document.getElementById("progress-bar-role");
  const progressFill = document.getElementById("progress-fill");
  const weekPills = document.getElementById("week-pills");
  const whatifBox = document.getElementById("whatif-box");
  const whatifExtraLabel = document.getElementById("whatif-extra-label");
  const whatifSlider = document.getElementById("whatif-slider");
  const whatifQuickRow = document.getElementById("whatif-quick-row");
  const whatifAdvice = document.getElementById("whatif-advice");
  const applyBoostBtn = document.getElementById("apply-boost-btn");
  const applyBoostAmount = document.getElementById("apply-boost-amount");
  const nextTipBtn = document.getElementById("next-tip-btn");
  const toggleAllTipsBtn = document.getElementById("toggle-all-tips-btn");
  const featuredTipEmoji = document.getElementById("featured-tip-emoji");
  const featuredTipTitle = document.getElementById("featured-tip-title");
  const featuredTipText = document.getElementById("featured-tip-text");
  const allTipsList = document.getElementById("all-tips-list");

  const emojiPickerBtn = document.getElementById("emoji-picker-btn");
  const selectedEmojiEl = document.getElementById("selected-emoji");
  const itemFieldIcon = document.getElementById("item-field-icon");
  const emojiPickerTray = document.getElementById("emoji-picker-tray");
  const emojiGrid = document.getElementById("emoji-grid");
  const customEmojiInput = document.getElementById("custom-emoji-input");
  const customEmojiBtn = document.getElementById("custom-emoji-btn");
  const currencySelect = document.getElementById("currency-select");
  const currencyPrefixes = document.querySelectorAll(".currency-prefix");
  const themeSwatches = document.getElementById("theme-swatches");
  const goalTabsList = document.getElementById("goal-tabs-list");
  const addGoalBtn = document.getElementById("add-goal-btn");
  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;

  const CONFETTI_COLORS = [
    "#ff6b6b",
    "#ffd166",
    "#2ec4b6",
    "#00bbf9",
    "#9b5de5",
    "#f15bb5",
    "#72efdd",
    "#ff9f1c",
  ];
  let confettiPieces = [];
  let confettiFrameId = null;
  let confettiWaveTimeout = null;
  let latestCalc = null;

  const CURRENCY_STORAGE_KEY = "pocketCalcCurrency";
  const THEME_STORAGE_KEY = "pocketCalcTheme";
  const EMOJI_STORAGE_KEY = "pocketCalcEmoji";
  const GOALS_STORAGE_KEY = "pocketCalcGoals";
  let currentCurrency = "$";
  let currentEmoji = "🐷";
  let goals = [];
  let activeGoalId = null;

  function applyCurrency(symbol) {
    currentCurrency = symbol || "$";
    currencyPrefixes.forEach((el) => {
      el.textContent = currentCurrency;
    });
    if (whatifQuickRow) {
      whatifQuickRow.querySelectorAll(".whatif-chip").forEach((chip) => {
        chip.textContent = `+${currentCurrency}${chip.dataset.boost}`;
      });
    }
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currentCurrency);
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function resizeConfettiCanvas() {
    if (!confettiCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas.width = Math.floor(window.innerWidth * dpr);
    confettiCanvas.height = Math.floor(window.innerHeight * dpr);
    if (confettiCtx) {
      confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function stopConfetti() {
    if (confettiFrameId !== null) {
      cancelAnimationFrame(confettiFrameId);
      confettiFrameId = null;
    }
    if (confettiWaveTimeout !== null) {
      clearTimeout(confettiWaveTimeout);
      confettiWaveTimeout = null;
    }
    confettiPieces = [];
    if (confettiCtx && confettiCanvas) {
      confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function spawnConfettiBurst(originX, originY, count, spreadRad, baseAngle, speedRange) {
    const shapes = ["rect", "circle", "ribbon"];
    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spreadRad;
      const speed = speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);
      confettiPieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 7 + Math.random() * 8,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        tiltAngle: Math.random() * Math.PI * 2,
        tiltSpeed: 0.08 + Math.random() * 0.14,
        spin: (Math.random() - 0.5) * 0.16,
        rotation: Math.random() * Math.PI * 2,
        gravity: 0.28 + Math.random() * 0.14,
        drag: 0.988,
        alpha: 1,
      });
    }
  }

  function animateConfetti() {
    if (!confettiCtx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    confettiCtx.clearRect(0, 0, w, h);

    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const p = confettiPieces[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx + Math.sin(p.tiltAngle) * 0.8;
      p.y += p.vy;
      p.tiltAngle += p.tiltSpeed;
      p.rotation += p.spin;

      if (p.y > h * 0.82) {
        p.alpha -= 0.035;
      }

      if (p.y > h + 40 || p.alpha <= 0) {
        confettiPieces.splice(i, 1);
        continue;
      }

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.alpha);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rotation);
      confettiCtx.scale(1, Math.cos(p.tiltAngle));
      confettiCtx.fillStyle = p.color;

      if (p.shape === "circle") {
        confettiCtx.beginPath();
        confettiCtx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        confettiCtx.fill();
      } else if (p.shape === "ribbon") {
        confettiCtx.fillRect(-p.size * 0.75, -p.size * 0.22, p.size * 1.5, p.size * 0.44);
      } else {
        confettiCtx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
      }
      confettiCtx.restore();
    }

    if (confettiPieces.length > 0) {
      confettiFrameId = requestAnimationFrame(animateConfetti);
    } else {
      confettiFrameId = null;
      confettiCtx.clearRect(0, 0, w, h);
    }
  }

  function launchConfettiCelebration() {
    if (!confettiCtx || !confettiCanvas) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    stopConfetti();
    resizeConfettiCanvas();

    const w = window.innerWidth;
    const h = window.innerHeight;

    spawnConfettiBurst(w * 0.12, h * 0.72, 65, 0.9, -Math.PI * 0.35, [10, 19]);
    spawnConfettiBurst(w * 0.88, h * 0.72, 65, 0.9, -Math.PI * 0.65, [10, 19]);
    spawnConfettiBurst(w * 0.5, h * 0.35, 70, Math.PI * 1.35, -Math.PI * 0.5, [6, 15]);

    confettiFrameId = requestAnimationFrame(animateConfetti);

    confettiWaveTimeout = setTimeout(() => {
      spawnConfettiBurst(w * 0.28, h * 0.12, 45, Math.PI * 0.85, Math.PI * 0.5, [4, 10]);
      spawnConfettiBurst(w * 0.72, h * 0.12, 45, Math.PI * 0.85, Math.PI * 0.5, [4, 10]);
      if (confettiFrameId === null) {
        confettiFrameId = requestAnimationFrame(animateConfetti);
      }
      confettiWaveTimeout = null;
    }, 260);
  }

  window.addEventListener("resize", resizeConfettiCanvas);

  function roundCents(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function formatMoney(amount) {
    const rounded = roundCents(amount);
    if (Number.isInteger(rounded)) {
      return currentCurrency + rounded.toLocaleString("en-US");
    }
    return currentCurrency + rounded.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function setFieldEmpty(inputEl, message) {
    const group = inputEl ? inputEl.closest(".field-group") : null;
    if (!group) return;
    group.classList.add("is-empty");
    let msgEl = group.querySelector(".field-empty-msg");
    if (!msgEl) {
      msgEl = document.createElement("p");
      msgEl.className = "field-empty-msg";
      group.appendChild(msgEl);
    }
    msgEl.textContent = message;
  }

  function clearFieldEmpty(inputEl) {
    const group = inputEl ? inputEl.closest(".field-group") : null;
    if (!group) return;
    group.classList.remove("is-empty");
    const msgEl = group.querySelector(".field-empty-msg");
    if (msgEl) {
      msgEl.remove();
    }
  }

  function clearAllFieldEmptyStates() {
    [itemInput, costInput, savedInput, weeklyInput].forEach(clearFieldEmpty);
  }

  function showError(message) {
    errorBanner.textContent = message;
    errorBanner.hidden = false;
    resultPanel.hidden = true;
    if (whatifBox) whatifBox.hidden = true;
    latestCalc = null;
  }

  function clearError() {
    errorBanner.textContent = "";
    errorBanner.hidden = true;
    clearAllFieldEmptyStates();
  }

  function renderProgress(saved, cost) {
    const pct = Math.min(100, Math.max(0, Math.round((saved / cost) * 100)));
    progressWrap.hidden = false;
    progressSavedLabel.textContent = `${formatMoney(saved)} of ${formatMoney(cost)} saved`;
    progressPercentLabel.textContent = `${pct}% there`;
    progressBarRole.setAttribute("aria-valuenow", String(pct));
    progressFill.style.width = `${pct}%`;
  }

  function renderWeekPills(saved, weekly, cost, weeks) {
    weekPills.innerHTML = "";
    if (weeks <= 0 || weeks > 12) {
      weekPills.hidden = true;
      return;
    }

    weekPills.hidden = false;
    for (let week = 1; week <= weeks; week++) {
      const totalAtWeek = Math.min(cost, roundCents(saved + week * weekly));
      const pill = document.createElement("span");
      const isGoal = week === weeks;
      pill.className = isGoal ? "week-pill goal-pill" : "week-pill";
      pill.textContent = isGoal
        ? `Week ${week}: ${formatMoney(totalAtWeek)} 🎉`
        : `Week ${week}: ${formatMoney(totalAtWeek)}`;
      weekPills.appendChild(pill);
    }
  }

  function renderWhatIf() {
    if (!latestCalc || !whatifBox || !whatifSlider || !whatifAdvice) return;

    const { itemName, costCents, savedCents, weeklyCents, remainingCents, baseWeeks } = latestCalc;
    const boostDollars = Number(whatifSlider.value) || 0;
    const boostCents = Math.round(boostDollars * 100);

    if (whatifExtraLabel) {
      whatifExtraLabel.textContent = formatMoney(boostDollars);
    }

    if (whatifQuickRow) {
      whatifQuickRow.querySelectorAll(".whatif-chip").forEach((chip) => {
        chip.classList.toggle("is-active", Number(chip.dataset.boost) === boostDollars);
      });
    }

    if (boostCents === 0) {
      if (applyBoostBtn) applyBoostBtn.hidden = true;

      if (weeklyCents === 0) {
        const sampleWeekly = 5;
        const sampleWeeks = Math.ceil(remainingCents / (sampleWeekly * 100));
        whatifAdvice.textContent = `Tip: Slide right or tap a button! Saving ${formatMoney(sampleWeekly)} a week gets you there in ${sampleWeeks} ${sampleWeeks === 1 ? "week" : "weeks"}.`;
        return;
      }

      const maxBoost = Number(whatifSlider.max) || 20;
      let suggestedBoost = null;
      let fasterWeeks = null;
      for (let d = 1; d <= maxBoost; d++) {
        const candidateWeeks = Math.ceil(remainingCents / (weeklyCents + d * 100));
        if (candidateWeeks < baseWeeks) {
          suggestedBoost = d;
          fasterWeeks = candidateWeeks;
          break;
        }
      }

      if (suggestedBoost !== null) {
        const cutWeeks = baseWeeks - fasterWeeks;
        whatifAdvice.textContent = `Tip: Saving just ${formatMoney(suggestedBoost)} more a week cuts ${cutWeeks} ${cutWeeks === 1 ? "week" : "weeks"} off your wait (${fasterWeeks} ${fasterWeeks === 1 ? "week" : "weeks"} total)!`;
      } else if (baseWeeks === 1) {
        whatifAdvice.textContent = "You're already just 1 week away! Slide right to see how much extra spending money you'll have.";
      } else {
        whatifAdvice.textContent = `Slide right or tap a +${currentCurrency} button to see how saving a bit extra changes your timeline!`;
      }
      return;
    }

    const newWeeklyCents = weeklyCents + boostCents;
    const newWeeklyDollars = newWeeklyCents / 100;
    const newWeeks = Math.ceil(remainingCents / newWeeklyCents);
    const weekWord = newWeeks === 1 ? "week" : "weeks";

    if (applyBoostBtn && applyBoostAmount) {
      applyBoostAmount.textContent = formatMoney(newWeeklyDollars);
      applyBoostBtn.hidden = false;
    }

    if (weeklyCents === 0) {
      whatifAdvice.textContent = `Saving ${formatMoney(newWeeklyDollars)}/week gets you "${itemName}" in ${newWeeks} ${weekWord}!`;
      return;
    }

    if (newWeeks < baseWeeks) {
      const savedWeeks = baseWeeks - newWeeks;
      whatifAdvice.textContent = `With ${formatMoney(newWeeklyDollars)}/week, you'd get it in ${newWeeks} ${weekWord} — ${savedWeeks} ${savedWeeks === 1 ? "week" : "weeks"} sooner! ⚡`;
    } else {
      const extraChange = (savedCents + newWeeks * newWeeklyCents - costCents) / 100;
      whatifAdvice.textContent = `With ${formatMoney(newWeeklyDollars)}/week, it still takes ${newWeeks} ${weekWord}, with ${formatMoney(extraChange)} extra left over!`;
    }
  }

  function setupWhatIfBox(calc) {
    latestCalc = calc;
    if (!whatifBox || !whatifSlider) return;

    if (!calc || calc.remainingCents === 0) {
      whatifBox.hidden = true;
      if (applyBoostBtn) applyBoostBtn.hidden = true;
      return;
    }

    const maxBoost = Math.max(
      10,
      Math.min(100, Math.ceil(Math.max(calc.remainingCents / 100, calc.weeklyCents / 50) / 5) * 5)
    );
    whatifSlider.max = String(maxBoost);
    whatifSlider.value = "0";
    whatifBox.hidden = false;
    renderWhatIf();
  }

  function runCalculation(options) {
    const celebrate = !options || options.celebrate !== false;
    clearError();

    const fieldChecks = [
      { input: itemInput, label: "What do you want to buy?", emptyMsg: "This box is empty!" },
      { input: costInput, label: "How much does it cost?", emptyMsg: "This box is empty!" },
      { input: savedInput, label: "Money you already have", emptyMsg: "This box is empty! (Type 0 if none)" },
      { input: weeklyInput, label: "Saved every week", emptyMsg: "This box is empty! (Type 0 if none)" },
    ];
    const emptyFields = fieldChecks.filter((f) => f.input.value.trim() === "");

    if (emptyFields.length > 0) {
      emptyFields.forEach((f) => setFieldEmpty(f.input, f.emptyMsg));
      const summaryMsg =
        emptyFields.length === 1
          ? `The "${emptyFields[0].label}" box is empty!`
          : `${emptyFields.length} boxes are empty — fill in the highlighted boxes first!`;
      showError(summaryMsg);
      emptyFields[0].input.focus();
      return;
    }

    const itemName = itemInput.value.trim();
    const cost = Number(costInput.value);
    const saved = Number(savedInput.value);
    const weekly = Number(weeklyInput.value);

    if (Number.isNaN(cost) || cost <= 0) {
      setFieldEmpty(costInput, `Must be more than ${currentCurrency}0!`);
      showError(`Enter how much it costs (more than ${currentCurrency}0).`);
      costInput.focus();
      return;
    }

    if (Number.isNaN(saved) || saved < 0) {
      setFieldEmpty(savedInput, `Cannot be less than ${currentCurrency}0!`);
      showError(`Money you already have cannot be less than ${currentCurrency}0.`);
      savedInput.focus();
      return;
    }

    if (Number.isNaN(weekly) || weekly < 0) {
      setFieldEmpty(weeklyInput, `Cannot be less than ${currentCurrency}0!`);
      showError(`Weekly savings cannot be less than ${currentCurrency}0.`);
      weeklyInput.focus();
      return;
    }

    const costCents = Math.round(cost * 100);
    const savedCents = Math.round(saved * 100);
    const weeklyCents = Math.round(weekly * 100);

    if (costCents <= 0) {
      showError(`Enter how much it costs (at least ${currentCurrency}0.01).`);
      costInput.focus();
      return;
    }

    const remainingCents = Math.max(0, costCents - savedCents);

    resultPanel.classList.remove("is-ready", "is-stalled");
    resultPanel.hidden = false;
    resetBtn.hidden = false;

    resultPanel.style.animation = "none";
    void resultPanel.offsetWidth;
    resultPanel.style.animation = "";

    renderProgress(saved, cost);

    if (remainingCents === 0) {
      const extra = (savedCents - costCents) / 100;
      resultPanel.classList.add("is-ready");
      resultEmoji.textContent = "🥳";
      resultHeadline.textContent = `Hooray! You can buy "${itemName}" right now!`;
      resultDetail.textContent =
        extra > 0
          ? `You already have enough money — with ${formatMoney(extra)} left over!`
          : `You have the exact amount (${formatMoney(cost)}) saved up!`;
      weekPills.innerHTML = "";
      weekPills.hidden = true;
      setupWhatIfBox(null);
      if (celebrate) {
        launchConfettiCelebration();
      }
      return;
    }

    stopConfetti();

    if (weeklyCents === 0) {
      resultPanel.classList.add("is-stalled");
      resultEmoji.textContent = "🪙";
      resultHeadline.textContent = `You still need ${formatMoney(remainingCents / 100)}`;
      resultDetail.textContent = `Add how much you save each week to see how many weeks until you can buy "${itemName}".`;
      weekPills.innerHTML = "";
      weekPills.hidden = true;
      setupWhatIfBox({
        itemName,
        costCents,
        savedCents,
        weeklyCents,
        remainingCents,
        baseWeeks: Infinity,
      });
      return;
    }

    const weeks = Math.ceil(remainingCents / weeklyCents);
    const weekWord = weeks === 1 ? "week" : "weeks";
    const totalAfterWeeks = (savedCents + weeks * weeklyCents) / 100;
    const leftover = (savedCents + weeks * weeklyCents - costCents) / 100;

    resultEmoji.textContent = weeks <= 4 ? "🚀" : "🌈";
    resultHeadline.innerHTML = "";
    resultHeadline.append(
      document.createTextNode("It will take "),
      Object.assign(document.createElement("span"), {
        className: "highlight-weeks",
        textContent: `${weeks} ${weekWord}`,
      }),
      document.createTextNode(` to buy "${itemName}"!`)
    );

    const remainingDollars = remainingCents / 100;
    let detail = `You need ${formatMoney(remainingDollars)} more. Saving ${formatMoney(weekly)} a week gets you to ${formatMoney(totalAfterWeeks)}`;
    if (leftover > 0) {
      detail += ` (with ${formatMoney(leftover)} extra left over!)`;
    } else {
      detail += " — right on target!";
    }
    resultDetail.textContent = detail;

    renderWeekPills(saved, weekly, cost, weeks);
    setupWhatIfBox({
      itemName,
      costCents,
      savedCents,
      weeklyCents,
      remainingCents,
      baseWeeks: weeks,
    });
  }

  function calculateAndDisplay(event) {
    event.preventDefault();
    const activeGoal = getActiveGoal();
    if (activeGoal) {
      syncActiveGoalFromInputs();
      activeGoal.hasCalculated = true;
      saveGoalsToStorage();
    }
    runCalculation({ celebrate: true });
  }

  function resetCalculator() {
    stopConfetti();
    latestCalc = null;
    form.reset();
    clearError();
    resultPanel.hidden = true;
    resetBtn.hidden = true;
    if (whatifBox) whatifBox.hidden = true;
    weekPills.innerHTML = "";
    const activeGoal = getActiveGoal();
    if (activeGoal) {
      activeGoal.itemName = "";
      activeGoal.cost = "";
      activeGoal.saved = "";
      activeGoal.weekly = "";
      activeGoal.hasCalculated = false;
      saveGoalsToStorage();
      renderGoalTabs();
    }
    itemInput.focus();
  }

  const EMOJI_CHOICES = [
    { emoji: "🐷", label: "Piggy bank" },
    { emoji: "🎁", label: "Gift" },
    { emoji: "🎮", label: "Video game" },
    { emoji: "🧸", label: "Toy" },
    { emoji: "🧱", label: "Building blocks" },
    { emoji: "🚲", label: "Bike" },
    { emoji: "🛹", label: "Skateboard" },
    { emoji: "📚", label: "Books" },
    { emoji: "🎨", label: "Art supplies" },
    { emoji: "🎧", label: "Headphones" },
    { emoji: "⚽", label: "Sports" },
    { emoji: "🎸", label: "Music" },
    { emoji: "👗", label: "Clothes" },
    { emoji: "👟", label: "Shoes" },
    { emoji: "🍦", label: "Treat" },
    { emoji: "🐶", label: "Pet" },
    { emoji: "📱", label: "Phone or tablet" },
    { emoji: "✨", label: "Something special" },
  ];

  function createGoal(overrides) {
    return Object.assign(
      {
        id: "goal-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
        emoji: "🐷",
        itemName: "",
        cost: "",
        saved: "",
        weekly: "",
        hasCalculated: false,
      },
      overrides || {}
    );
  }

  function getActiveGoal() {
    return goals.find((g) => g.id === activeGoalId) || goals[0] || null;
  }

  function saveGoalsToStorage() {
    try {
      localStorage.setItem(
        GOALS_STORAGE_KEY,
        JSON.stringify({ activeGoalId, goals })
      );
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function syncActiveGoalFromInputs() {
    const activeGoal = getActiveGoal();
    if (!activeGoal) return;
    activeGoal.itemName = itemInput.value;
    activeGoal.cost = costInput.value;
    activeGoal.saved = savedInput.value;
    activeGoal.weekly = weeklyInput.value;
    saveGoalsToStorage();
    renderGoalTabs();
  }

  function renderGoalTabs() {
    if (!goalTabsList) return;
    goalTabsList.innerHTML = "";

    goals.forEach((goal, index) => {
      const isActive = goal.id === activeGoalId;
      const tabWrap = document.createElement("div");
      tabWrap.className = isActive ? "goal-tab is-active" : "goal-tab";

      const tabBtn = document.createElement("button");
      tabBtn.type = "button";
      tabBtn.className = "goal-tab-main";
      tabBtn.setAttribute("role", "tab");
      tabBtn.setAttribute("aria-selected", String(isActive));

      const emojiSpan = document.createElement("span");
      emojiSpan.className = "goal-tab-emoji";
      emojiSpan.setAttribute("aria-hidden", "true");
      emojiSpan.textContent = goal.emoji || "🐷";

      const labelText = (goal.itemName || "").trim() || `Goal ${index + 1}`;
      const nameSpan = document.createElement("span");
      nameSpan.className = "goal-tab-name";
      nameSpan.textContent = labelText;

      tabBtn.append(emojiSpan, nameSpan);
      tabBtn.addEventListener("click", () => {
        if (goal.id !== activeGoalId) {
          switchGoalTab(goal.id);
        }
      });

      tabWrap.appendChild(tabBtn);

      if (goals.length > 1) {
        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "goal-tab-close";
        closeBtn.setAttribute("aria-label", `Remove ${labelText}`);
        closeBtn.textContent = "×";
        closeBtn.addEventListener("click", () => {
          removeGoalTab(goal.id);
        });
        tabWrap.appendChild(closeBtn);
      }

      goalTabsList.appendChild(tabWrap);
    });
  }

  function loadActiveGoalIntoUI() {
    const goal = getActiveGoal();
    if (!goal) return;

    stopConfetti();
    clearError();
    applySelectedEmoji(goal.emoji || "🐷", { skipSaveGoal: true });

    itemInput.value = goal.itemName || "";
    costInput.value = goal.cost || "";
    savedInput.value = goal.saved || "";
    weeklyInput.value = goal.weekly || "";

    if (goal.hasCalculated && (goal.itemName || "").trim() && (goal.cost || "").trim()) {
      runCalculation({ celebrate: false });
    } else {
      latestCalc = null;
      resultPanel.hidden = true;
      resetBtn.hidden = true;
      if (whatifBox) whatifBox.hidden = true;
      weekPills.innerHTML = "";
    }

    renderGoalTabs();
  }

  function switchGoalTab(goalId) {
    activeGoalId = goalId;
    saveGoalsToStorage();
    loadActiveGoalIntoUI();
  }

  function addGoalTab() {
    const newGoal = createGoal({ emoji: "🎁" });
    goals.push(newGoal);
    activeGoalId = newGoal.id;
    saveGoalsToStorage();
    loadActiveGoalIntoUI();
    itemInput.focus();
  }

  function removeGoalTab(goalId) {
    if (goals.length <= 1) return;
    const idx = goals.findIndex((g) => g.id === goalId);
    if (idx === -1) return;

    goals.splice(idx, 1);
    if (activeGoalId === goalId) {
      const nextGoal = goals[Math.min(idx, goals.length - 1)];
      activeGoalId = nextGoal.id;
    }
    saveGoalsToStorage();
    loadActiveGoalIntoUI();
  }

  function initGoalTabs() {
    try {
      const raw = localStorage.getItem(GOALS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.goals) && parsed.goals.length > 0) {
          goals = parsed.goals.map((g) => createGoal(g));
          activeGoalId = goals.some((g) => g.id === parsed.activeGoalId)
            ? parsed.activeGoalId
            : goals[0].id;
        }
      }
    } catch (_) {
      // Ignore storage or JSON errors
    }

    if (goals.length === 0) {
      let initialEmoji = "🐷";
      try {
        initialEmoji = localStorage.getItem(EMOJI_STORAGE_KEY) || "🐷";
      } catch (_) {
        // Ignore storage errors
      }
      const firstGoal = createGoal({ emoji: initialEmoji });
      goals = [firstGoal];
      activeGoalId = firstGoal.id;
      saveGoalsToStorage();
    }

    if (addGoalBtn) {
      addGoalBtn.addEventListener("click", addGoalTab);
    }

    [itemInput, costInput, savedInput, weeklyInput].forEach((inputEl) => {
      if (!inputEl) return;
      inputEl.addEventListener("input", () => {
        clearFieldEmpty(inputEl);
        const activeGoal = getActiveGoal();
        if (activeGoal) {
          activeGoal.hasCalculated = false;
        }
        syncActiveGoalFromInputs();
      });
    });

    loadActiveGoalIntoUI();
  }

  function applySelectedEmoji(emoji, options) {
    const clean = (emoji || "").trim();
    if (!clean) return;
    currentEmoji = clean;
    if (selectedEmojiEl) {
      selectedEmojiEl.textContent = clean;
    }
    if (itemFieldIcon) {
      itemFieldIcon.textContent = clean === "🐷" ? "🎁" : clean;
    }
    if (emojiGrid) {
      emojiGrid.querySelectorAll(".emoji-option").forEach((btn) => {
        btn.classList.toggle("is-selected", btn.dataset.emoji === clean);
      });
    }
    if (!options || !options.skipSaveGoal) {
      const activeGoal = getActiveGoal();
      if (activeGoal) {
        activeGoal.emoji = clean;
        saveGoalsToStorage();
        renderGoalTabs();
      }
    }
    try {
      localStorage.setItem(EMOJI_STORAGE_KEY, clean);
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function setEmojiTrayOpen(isOpen) {
    if (!emojiPickerTray || !emojiPickerBtn) return;
    emojiPickerTray.hidden = !isOpen;
    emojiPickerBtn.setAttribute("aria-expanded", String(isOpen));
  }

  function initEmojiPicker() {
    if (!emojiGrid || !emojiPickerBtn || !emojiPickerTray) return;

    EMOJI_CHOICES.forEach(({ emoji, label }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "emoji-option";
      btn.dataset.emoji = emoji;
      btn.textContent = emoji;
      btn.setAttribute("aria-label", label);
      btn.title = label;
      btn.addEventListener("click", () => {
        applySelectedEmoji(emoji);
        setEmojiTrayOpen(false);
      });
      emojiGrid.appendChild(btn);
    });

    try {
      const saved = localStorage.getItem(EMOJI_STORAGE_KEY);
      if (saved) {
        applySelectedEmoji(saved);
      } else {
        applySelectedEmoji(currentEmoji);
      }
    } catch (_) {
      applySelectedEmoji(currentEmoji);
    }

    emojiPickerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setEmojiTrayOpen(emojiPickerTray.hidden);
    });

    emojiPickerTray.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    document.addEventListener("click", () => {
      if (!emojiPickerTray.hidden) {
        setEmojiTrayOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !emojiPickerTray.hidden) {
        setEmojiTrayOpen(false);
        emojiPickerBtn.focus();
      }
    });

    function submitCustomEmoji() {
      if (!customEmojiInput) return;
      const val = customEmojiInput.value.trim();
      if (!val) return;
      let firstSymbol = val;
      if (typeof Intl !== "undefined" && Intl.Segmenter) {
        const segments = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(val));
        if (segments.length > 0) {
          firstSymbol = segments[0].segment;
        }
      }
      applySelectedEmoji(firstSymbol);
      customEmojiInput.value = "";
      setEmojiTrayOpen(false);
    }

    if (customEmojiBtn) {
      customEmojiBtn.addEventListener("click", submitCustomEmoji);
    }
    if (customEmojiInput) {
      customEmojiInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submitCustomEmoji();
        }
      });
    }
  }

  function initCurrencySelect() {
    if (!currencySelect) return;

    try {
      const savedCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (
        savedCurrency &&
        Array.from(currencySelect.options).some((opt) => opt.value === savedCurrency)
      ) {
        currencySelect.value = savedCurrency;
      }
    } catch (_) {
      // Ignore storage restrictions
    }

    applyCurrency(currencySelect.value);

    currencySelect.addEventListener("change", () => {
      const prevBoost = whatifSlider ? whatifSlider.value : "0";
      applyCurrency(currencySelect.value);
      if (!resultPanel.hidden) {
        runCalculation({ celebrate: false });
        if (whatifSlider && !whatifBox.hidden && Number(prevBoost) > 0) {
          whatifSlider.value = prevBoost;
          renderWhatIf();
        }
      }
    });
  }

  const SAVING_TIPS = [
    {
      emoji: "🐷",
      title: "Save right when you get paid",
      text: "Put your savings aside first before spending any pocket money on snacks or small toys.",
    },
    {
      emoji: "🪙",
      title: "Drop spare coins in a jar",
      text: "Leftover change adds up faster than you think—check your jar every few weeks!",
    },
    {
      emoji: "🧹",
      title: "Earn a weekly bonus",
      text: "Ask if there is an extra chore you can do—like tidying up or helping outside—to boost your savings.",
    },
    {
      emoji: "⏳",
      title: "Try the 24-hour wait rule",
      text: "Before buying a sudden treat, wait one day. Often you will realize you want your big goal more!",
    },
    {
      emoji: "🏷️",
      title: "Look for a better price",
      text: "Compare two shops or wait for a sale so your item costs less and you reach your goal sooner.",
    },
    {
      emoji: "🧸",
      title: "Sell or swap outgrown stuff",
      text: "Have old games, books, or toys you no longer use? Ask a grown-up if you can sell them toward your goal.",
    },
    {
      emoji: "🎂",
      title: "Save half of gift money",
      text: "Putting even half of birthday or holiday money into savings can cut weeks off your wait!",
    },
    {
      emoji: "📈",
      title: "Watch your progress bar grow",
      text: "Check how close you are each week—seeing your percentage climb keeps saving fun!",
    },
  ];
  let currentTipIndex = 0;

  function renderFeaturedTip() {
    const tip = SAVING_TIPS[currentTipIndex];
    if (!tip) return;
    if (featuredTipEmoji) featuredTipEmoji.textContent = tip.emoji;
    if (featuredTipTitle) featuredTipTitle.textContent = tip.title;
    if (featuredTipText) featuredTipText.textContent = tip.text;
  }

  function initSavingTips() {
    renderFeaturedTip();

    if (allTipsList) {
      allTipsList.innerHTML = "";
      SAVING_TIPS.forEach((tip) => {
        const li = document.createElement("li");
        li.className = "all-tip-item";

        const icon = document.createElement("span");
        icon.className = "all-tip-emoji";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = tip.emoji;

        const body = document.createElement("span");
        const strong = document.createElement("strong");
        strong.textContent = tip.title + ": ";
        body.append(strong, document.createTextNode(tip.text));

        li.append(icon, body);
        allTipsList.appendChild(li);
      });
    }

    if (nextTipBtn) {
      nextTipBtn.addEventListener("click", () => {
        currentTipIndex = (currentTipIndex + 1) % SAVING_TIPS.length;
        renderFeaturedTip();
      });
    }

    if (toggleAllTipsBtn && allTipsList) {
      toggleAllTipsBtn.addEventListener("click", () => {
        const isHidden = allTipsList.hidden;
        allTipsList.hidden = !isHidden;
        toggleAllTipsBtn.setAttribute("aria-expanded", String(isHidden));
        toggleAllTipsBtn.textContent = isHidden ? "Hide all" : "See all";
      });
    }
  }

  function applyTheme(themeName) {
    const validThemes = ["candy", "ocean", "sunny", "mint", "galaxy"];
    const chosen = validThemes.includes(themeName) ? themeName : "candy";
    document.body.setAttribute("data-theme", chosen);

    if (themeSwatches) {
      themeSwatches.querySelectorAll(".theme-swatch").forEach((btn) => {
        const isMatch = btn.dataset.theme === chosen;
        btn.classList.toggle("is-selected", isMatch);
        btn.setAttribute("aria-pressed", String(isMatch));
      });
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, chosen);
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function initThemePicker() {
    if (!themeSwatches) return;

    let savedTheme = "candy";
    try {
      savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "candy";
    } catch (_) {
      // Ignore storage restrictions
    }
    applyTheme(savedTheme);

    themeSwatches.addEventListener("click", (e) => {
      const btn = e.target.closest(".theme-swatch");
      if (!btn) return;
      applyTheme(btn.dataset.theme);
    });
  }

  initEmojiPicker();
  initCurrencySelect();
  initThemePicker();
  initGoalTabs();
  initSavingTips();

  if (whatifSlider) {
    whatifSlider.addEventListener("input", renderWhatIf);
  }

  if (whatifQuickRow) {
    whatifQuickRow.addEventListener("click", (e) => {
      const chip = e.target.closest(".whatif-chip");
      if (!chip || !whatifSlider) return;
      const boost = Number(chip.dataset.boost) || 0;
      const current = Number(whatifSlider.value) || 0;
      whatifSlider.value = String(current === boost ? 0 : boost);
      renderWhatIf();
    });
  }

  if (applyBoostBtn) {
    applyBoostBtn.addEventListener("click", () => {
      if (!latestCalc || !whatifSlider) return;
      const boostCents = Math.round((Number(whatifSlider.value) || 0) * 100);
      if (boostCents <= 0) return;
      weeklyInput.value = String(roundCents((latestCalc.weeklyCents + boostCents) / 100));
      const activeGoal = getActiveGoal();
      if (activeGoal) {
        activeGoal.weekly = weeklyInput.value;
        activeGoal.hasCalculated = true;
        saveGoalsToStorage();
      }
      runCalculation({ celebrate: true });
    });
  }

  form.addEventListener("submit", calculateAndDisplay);
  resetBtn.addEventListener("click", resetCalculator);
})();
