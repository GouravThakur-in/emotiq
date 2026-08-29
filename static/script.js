(() => {
  "use strict";

  /* ============================================================
     Config
     ============================================================ */

  const MAX_LENGTH = 2000;
  const HEALTH_CHECK_INTERVAL_MS = 25000;
  const STORAGE_KEY = "emotionai_draft_text";

  const EMOTION_META = {
    sadness:  { label: "Sadness",  emoji: "😢", color: "var(--e-sadness)" },
    joy:      { label: "Joy",      emoji: "😂", color: "var(--e-joy)" },
    love:     { label: "Love",     emoji: "❤️", color: "var(--e-love)" },
    anger:    { label: "Anger",    emoji: "😡", color: "var(--e-anger)" },
    fear:     { label: "Fear",     emoji: "😨", color: "var(--e-fear)" },
    surprise: { label: "Surprise", emoji: "😲", color: "var(--e-surprise)" }
  };

  const EMOTION_ORDER = ["sadness", "joy", "love", "anger", "fear", "surprise"];

  /* ============================================================
     Elements
     ============================================================ */

  const statusIndicator = document.getElementById("statusIndicator");
  const statusDot = document.getElementById("statusDot");
  const statusLabel = document.getElementById("statusLabel");

  const textInput = document.getElementById("textInput");
  const charCounter = document.getElementById("charCounter");
  const textareaShell = document.getElementById("textareaShell");

  const analyzeBtn = document.getElementById("analyzeBtn");
  const clearBtn = document.getElementById("clearBtn");

  const emptyState = document.getElementById("emptyState");
  const resultContent = document.getElementById("resultContent");

  const gaugeFill = document.getElementById("gaugeFill");
  const primaryEmoji = document.getElementById("primaryEmoji");
  const primaryEmotion = document.getElementById("primaryEmotion");
  const confidenceValue = document.getElementById("confidenceValue");
  const breakdownList = document.getElementById("breakdownList");
  const analyzedText = document.getElementById("analyzedText");

  const toastStack = document.getElementById("toastStack");
  const promptChips = document.querySelectorAll(".prompt-chip");

  const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 52; // r=52

  let isSubmitting = false;
  let modelOnline = false;

  /* ============================================================
     Toasts
     ============================================================ */

  function showToast(message, type = "default") {
    const toast = document.createElement("div");
    toast.className = `toast${type === "error" ? " error" : ""}`;
    toast.setAttribute("role", "status");
    toast.textContent = message;
    toastStack.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("leaving");
      toast.addEventListener("animationend", () => toast.remove(), { once: true });
    }, 4200);
  }

  /* ============================================================
     Health check
     ============================================================ */

  function setStatus(state, label) {
    statusIndicator.classList.remove("online", "offline", "connecting");
    statusIndicator.classList.add(state);
    statusLabel.textContent = label;
    modelOnline = state === "online";
  }

  async function checkHealth() {
    try {
      const res = await fetch("/health", { method: "GET" });
      if (!res.ok) throw new Error("Health check failed");
      const data = await res.json();
      if (data.model_loaded) {
        setStatus("online", "AI Model Online");
      } else {
        setStatus("offline", "AI Model Offline");
      }
    } catch (err) {
      setStatus("offline", "AI Model Offline");
    }
    syncAnalyzeButtonState();
  }

  /* ============================================================
     Textarea + counter
     ============================================================ */

  function syncAnalyzeButtonState() {
    const length = textInput.value.trim().length;
    analyzeBtn.disabled = length === 0 || isSubmitting;
  }

  function updateCounter() {
    const length = textInput.value.length;
    charCounter.textContent = `${length} / ${MAX_LENGTH}`;
    charCounter.classList.toggle("near-limit", length >= MAX_LENGTH * 0.92);
    syncAnalyzeButtonState();
  }

  textInput.addEventListener("input", () => {
    if (textInput.value.length > MAX_LENGTH) {
      textInput.value = textInput.value.slice(0, MAX_LENGTH);
    }
    updateCounter();
    try {
      localStorage.setItem(STORAGE_KEY, textInput.value);
    } catch (_) {
      /* localStorage unavailable — silently skip persistence */
    }
  });

  textInput.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      requestAnalysis();
    }
  });

  clearBtn.addEventListener("click", () => {
    textInput.value = "";
    updateCounter();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    textInput.focus();
  });

  promptChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      textInput.value = chip.dataset.text;
      updateCounter();
      textInput.focus();
      try {
        localStorage.setItem(STORAGE_KEY, textInput.value);
      } catch (_) {}
    });
  });

  /* ============================================================
     Analyze flow
     ============================================================ */

  analyzeBtn.addEventListener("click", requestAnalysis);

  async function requestAnalysis() {
    const text = textInput.value.trim();
    if (!text || isSubmitting) return;

    if (text.length > MAX_LENGTH) {
      showToast("Your text is a little too long — trim it to 2000 characters.", "error");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });

      if (res.status === 503) {
        showToast("The emotion engine is warming up. Try again in a moment.", "error");
        return;
      }

      if (!res.ok) {
        showToast("Unable to analyze that text right now. Please try again.", "error");
        return;
      }

      const data = await res.json();
      renderResult(data);
    } catch (err) {
      showToast("Unable to reach the emotion engine. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  function setSubmitting(state) {
    isSubmitting = state;
    analyzeBtn.classList.toggle("loading", state);
    textInput.disabled = state;
    syncAnalyzeButtonState();
  }

  /* ============================================================
     Result rendering
     ============================================================ */

  function renderResult(data) {
    const emotionKey = data.prediction_emotion;
    const meta = EMOTION_META[emotionKey] || { label: emotionKey, emoji: "🙂", color: "var(--accent)" };
    const confidencePct = Math.round(data.confidence * 100);

    // Reveal result state
    emptyState.hidden = true;
    resultContent.hidden = false;
    resultContent.classList.remove("result-content");
    void resultContent.offsetWidth; // restart animation
    resultContent.classList.add("result-content");

    // Primary emotion
    primaryEmoji.textContent = meta.emoji;
    primaryEmotion.textContent = meta.label.toUpperCase();
    primaryEmotion.style.color = meta.color;
    gaugeFill.style.stroke = meta.color;

    animateConfidenceValue(confidencePct);

    const offset = GAUGE_CIRCUMFERENCE * (1 - data.confidence);
    gaugeFill.style.strokeDasharray = String(GAUGE_CIRCUMFERENCE);
    // Force a reflow before setting final offset so the transition runs
    gaugeFill.style.strokeDashoffset = String(GAUGE_CIRCUMFERENCE);
    requestAnimationFrame(() => {
      gaugeFill.style.strokeDashoffset = String(offset);
    });

    // Breakdown
    renderBreakdown(data.all_probabilities, emotionKey);

    // Analyzed text
    analyzedText.textContent = `“${data.text}”`;

    resultContent.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function animateConfidenceValue(target) {
    const duration = 900;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      confidenceValue.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function renderBreakdown(probabilities, topEmotion) {
    breakdownList.innerHTML = "";

    EMOTION_ORDER.forEach((key) => {
      const prob = probabilities[key] ?? 0;
      const pct = Math.round(prob * 100);
      const meta = EMOTION_META[key];

      const row = document.createElement("li");
      row.className = "breakdown-row" + (key === topEmotion ? " active" : "");

      row.innerHTML = `
        <span class="breakdown-label">${meta.emoji} ${meta.label}</span>
        <span class="breakdown-track">
          <span class="breakdown-fill" style="background:${meta.color}"></span>
        </span>
        <span class="breakdown-pct">${pct}%</span>
      `;

      breakdownList.appendChild(row);
      const fill = row.querySelector(".breakdown-fill");
      requestAnimationFrame(() => {
        fill.style.width = `${pct}%`;
      });
    });
  }

  /* ============================================================
     Init
     ============================================================ */

  function restoreDraft() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        textInput.value = saved;
      }
    } catch (_) {
      /* ignore */
    }
    updateCounter();
  }

  function init() {
    restoreDraft();
    setStatus("connecting", "Connecting…");
    checkHealth();
    setInterval(checkHealth, HEALTH_CHECK_INTERVAL_MS);
  }

  init();
})();
