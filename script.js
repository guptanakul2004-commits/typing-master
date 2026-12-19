/**
 * ==========================================================================
 * TYPEMASTER PRO - REAL-TIME TYPING SPEED & ACCURACY BENCHMARK
 * Features:
 * - Real-time Live WPM, CPM, Accuracy % & Keystroke tracking
 * - Flawless global typing focus & immediate visual letter feedback
 * - Dedicated Dark & Light Mode switch + theme palettes
 * - Full Tab & Enter shortcut handling (Test restart & Modal navigation)
 * - Live active word typing preview indicator
 * - Smooth Caret gliding animation & multi-line scroll
 * - Mechanical Switch Audio Synthesizer (Web Audio API)
 * - Canvas Performance Curve Graph (WPM over time + error markers)
 * - Interactive Virtual Keyboard visualizer with finger guides
 * - LocalStorage Personal Best & Test History
 * ==========================================================================
 */

// --- 1. WORD & QUOTE BANKS ---
const COMMON_WORDS = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with",
  "he", "as", "you", "do", "at", "this", "but", "his", "by", "from", "they", "we", "say", "her",
  "she", "or", "an", "will", "my", "one", "all", "would", "there", "their", "what", "so", "up",
  "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time",
  "no", "just", "him", "know", "take", "people", "into", "year", "your", "good", "some", "could",
  "them", "see", "other", "than", "then", "now", "look", "only", "come", "its", "over", "think",
  "also", "back", "after", "use", "two", "how", "our", "work", "first", "well", "way", "even",
  "new", "want", "because", "any", "these", "give", "day", "most", "us", "great", "between", "need",
  "large", "under", "system", "program", "code", "light", "focus", "speed", "power", "swift",
  "flow", "matrix", "energy", "logic", "digital", "future", "mind", "pulse", "stream", "skill",
  "practice", "accuracy", "master", "keyboard", "rapid", "smooth", "rhythm", "finger", "tempo",
  "dynamic", "build", "create", "drive", "strive", "climb", "vision", "vector", "zenith", "apex"
];

const FAMOUS_QUOTES = [
  { text: "Simplicity is prerequisite for reliability.", author: "Edsger W. Dijkstra" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
  { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { text: "Knowledge is power, but enthusiasm pulls the switch.", author: "Ivern Ball" },
  { text: "Consistency is what transforms average into excellence.", author: "Anonymous" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Make each day your masterpiece.", author: "John Wooden" }
];

// --- 2. GLOBAL STATE ---
const state = {
  mode: 'time', // 'time' | 'words' | 'quote'
  timeLimit: 30, // 15, 30, 60, 120
  wordsLimit: 25, // 10, 25, 50, 100
  includePunctuation: false,
  includeNumbers: false,
  
  // Active Test State
  wordsList: [],
  currentWordIndex: 0,
  currentLetterIndex: 0,
  currentTypedWord: "",
  
  hasStarted: false,
  isFinished: false,
  timerInterval: null,
  timeElapsed: 0,
  timeRemaining: 30,
  
  // Analytics
  totalKeystrokes: 0,
  correctKeystrokes: 0,
  incorrectKeystrokes: 0,
  wpmHistory: [],
  
  // Audio
  soundEnabled: true,
  audioCtx: null,

  // Theme
  isLightMode: false
};

// --- 3. DOM ELEMENTS ---
const elements = {
  wordsDisplayBox: document.getElementById('wordsDisplayBox'),
  wordsScrollContainer: document.getElementById('wordsScrollContainer'),
  caretCursor: document.getElementById('caretCursor'),
  hiddenTypeInput: document.getElementById('hiddenTypeInput'),
  focusClickOverlay: document.getElementById('focusClickOverlay'),
  typingArenaWrap: document.getElementById('typingArenaWrap'),
  
  // Active Word Preview Indicator
  previewTypedText: document.getElementById('previewTypedText'),
  previewTargetText: document.getElementById('previewTargetText'),
  
  // HUD
  liveTimerVal: document.getElementById('liveTimerVal'),
  liveTimerLabel: document.getElementById('liveTimerLabel'),
  liveWpmVal: document.getElementById('liveWpmVal'),
  liveAccVal: document.getElementById('liveAccVal'),
  liveCpmVal: document.getElementById('liveCpmVal'),
  
  // Controls
  restartTestBtn: document.getElementById('restartTestBtn'),
  soundToggleBtn: document.getElementById('soundToggleBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  themeToggleIcon: document.getElementById('themeToggleIcon'),
  themeToggleText: document.getElementById('themeToggleText'),
  themeDropdown: document.getElementById('themeDropdown'),
  keyboardToggleBtn: document.getElementById('keyboardToggleBtn'),
  virtualKeyboardSection: document.getElementById('virtualKeyboardSection'),
  
  // Config Toolbar
  modeBtns: document.querySelectorAll('.mode-btn'),
  subConfigGroup: document.getElementById('subConfigGroup'),
  punctToggleBtn: document.getElementById('punctToggleBtn'),
  numbersToggleBtn: document.getElementById('numbersToggleBtn'),
  
  // Results Modal
  resultsModal: document.getElementById('resultsModal'),
  modalCloseBtn: document.getElementById('modalCloseBtn'),
  modalRestartBtn: document.getElementById('modalRestartBtn'),
  modalNextTestBtn: document.getElementById('modalNextTestBtn'),
  copyCardBtn: document.getElementById('copyCardBtn'),
  
  // Results Scoreboard
  resWpm: document.getElementById('resWpm'),
  resAcc: document.getElementById('resAcc'),
  resRaw: document.getElementById('resRaw'),
  resConsistency: document.getElementById('resConsistency'),
  resKeystrokesBreakdown: document.getElementById('resKeystrokesBreakdown'),
  resTimeElapsed: document.getElementById('resTimeElapsed'),
  resTierBadge: document.getElementById('resTierBadge'),
  speedChartCanvas: document.getElementById('speedChartCanvas'),
  
  // History
  historyTableBody: document.getElementById('historyTableBody'),
  clearHistoryBtn: document.getElementById('clearHistoryBtn')
};

// --- 4. INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  initAudio();
  initTheme();
  setupEventListeners();
  renderConfigSubOptions();
  resetBenchmark();
  renderHistory();
  
  // Immediate auto-focus on load
  setTimeout(focusInput, 100);
});

// --- 5. AUDIO SYNTHESIZER (MECHANICAL SWITCH SOUNDS) ---
function initAudio() {
  function ensureContext() {
    if (!state.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) state.audioCtx = new AudioCtx();
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      state.audioCtx.resume();
    }
  }

  elements.soundToggleBtn.addEventListener('click', () => {
    ensureContext();
    state.soundEnabled = !state.soundEnabled;
    elements.soundToggleBtn.classList.toggle('active', state.soundEnabled);
    elements.soundToggleBtn.innerHTML = state.soundEnabled 
      ? '<span>🔊</span> Sound: ON' 
      : '<span>🔇</span> Sound: OFF';
    if (state.soundEnabled) playKeySound(false);
  });
}

function playKeySound(isError = false) {
  if (!state.soundEnabled || !state.audioCtx) return;
  try {
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();

    if (isError) {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.08);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800 + Math.random() * 200, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    }

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  } catch (e) {}
}

// --- 6. DARK & LIGHT MODE THEME ENGINE ---
function initTheme() {
  const savedTheme = localStorage.getItem('typemaster_theme') || 'carbon';
  applyTheme(savedTheme);

  // Dedicated One-Click Dark / Light Mode Toggle Button
  elements.themeToggleBtn.addEventListener('click', () => {
    state.isLightMode = !state.isLightMode;
    const newTheme = state.isLightMode ? 'light' : 'carbon';
    applyTheme(newTheme);
  });

  // Dropdown Theme Change
  elements.themeDropdown.addEventListener('change', () => {
    applyTheme(elements.themeDropdown.value);
  });
}

function applyTheme(themeName) {
  document.body.className = '';
  if (themeName !== 'carbon') {
    document.body.classList.add(`theme-${themeName}`);
  }

  state.isLightMode = (themeName === 'light' || themeName === 'paper');

  // Update Toggle Button Display
  if (state.isLightMode) {
    elements.themeToggleIcon.textContent = '🌙';
    elements.themeToggleText.textContent = 'Dark Mode';
    elements.themeToggleBtn.classList.add('active');
  } else {
    elements.themeToggleIcon.textContent = '☀️';
    elements.themeToggleText.textContent = 'Light Mode';
    elements.themeToggleBtn.classList.remove('active');
  }

  elements.themeDropdown.value = themeName;
  localStorage.setItem('typemaster_theme', themeName);
}

// --- 7. BENCHMARK GENERATION & RESET ---
function generateWords() {
  state.wordsList = [];

  if (state.mode === 'quote') {
    const randomQuote = FAMOUS_QUOTES[Math.floor(Math.random() * FAMOUS_QUOTES.length)];
    state.wordsList = randomQuote.text.split(' ');
  } else {
    const count = state.mode === 'words' ? state.wordsLimit : Math.max(70, state.timeLimit * 2.5);
    for (let i = 0; i < count; i++) {
      let word = COMMON_WORDS[Math.floor(Math.random() * COMMON_WORDS.length)];
      if (state.includeNumbers && Math.random() < 0.15) {
        word = Math.floor(Math.random() * 999).toString();
      }
      if (state.includePunctuation && Math.random() < 0.2) {
        const puncs = [",", ".", "!", "?", ";", ":", "-"];
        const p = puncs[Math.floor(Math.random() * puncs.length)];
        word += p;
      }
      state.wordsList.push(word);
    }
  }
}

function resetBenchmark() {
  clearInterval(state.timerInterval);
  state.hasStarted = false;
  state.isFinished = false;
  state.currentWordIndex = 0;
  state.currentLetterIndex = 0;
  state.currentTypedWord = "";
  state.timeElapsed = 0;
  state.timeRemaining = state.timeLimit;
  state.totalKeystrokes = 0;
  state.correctKeystrokes = 0;
  state.incorrectKeystrokes = 0;
  state.wpmHistory = [];

  generateWords();
  renderWordsDOM();

  // Reset HUD
  if (state.mode === 'time') {
    elements.liveTimerVal.textContent = state.timeLimit;
    elements.liveTimerLabel.textContent = 'SEC';
  } else if (state.mode === 'words') {
    elements.liveTimerVal.textContent = `0 / ${state.wordsLimit}`;
    elements.liveTimerLabel.textContent = 'WORDS';
  } else {
    elements.liveTimerVal.textContent = '0';
    elements.liveTimerLabel.textContent = 'SEC';
  }

  elements.liveWpmVal.textContent = '0';
  elements.liveAccVal.textContent = '100%';
  elements.liveCpmVal.textContent = '0';

  elements.hiddenTypeInput.value = '';
  elements.wordsScrollContainer.style.transform = 'translateY(0px)';
  elements.resultsModal.classList.remove('open');

  updateActiveWordHighlight();
  updateLiveWordPreview();
  focusInput();
  setTimeout(updateCaretPosition, 50);
}

function renderWordsDOM() {
  elements.wordsScrollContainer.innerHTML = '';

  // Re-append caret inside container
  elements.wordsScrollContainer.appendChild(elements.caretCursor);

  state.wordsList.forEach((wordText, wordIdx) => {
    const wordEl = document.createElement('div');
    wordEl.className = 'word';
    wordEl.dataset.wordIndex = wordIdx;

    for (let i = 0; i < wordText.length; i++) {
      const letterSpan = document.createElement('span');
      letterSpan.className = 'letter';
      letterSpan.textContent = wordText[i];
      letterSpan.dataset.charIndex = i;
      wordEl.appendChild(letterSpan);
    }

    elements.wordsScrollContainer.appendChild(wordEl);
  });
}

function updateActiveWordHighlight() {
  const allWordEls = elements.wordsScrollContainer.querySelectorAll('.word');
  allWordEls.forEach((el, idx) => {
    if (idx === state.currentWordIndex) {
      el.classList.add('current-word');
    } else {
      el.classList.remove('current-word');
    }
  });
}

function updateLiveWordPreview() {
  const currentTarget = state.wordsList[state.currentWordIndex] || '';
  const typed = state.currentTypedWord;
  const remaining = currentTarget.slice(typed.length);

  elements.previewTypedText.textContent = typed;
  elements.previewTargetText.textContent = remaining;

  // Error highlight in preview
  const isErr = typed.length > 0 && !currentTarget.startsWith(typed);
  elements.previewTypedText.classList.toggle('has-error', isErr);
}

function focusInput() {
  elements.hiddenTypeInput.focus();
  elements.wordsDisplayBox.classList.add('focused');
  elements.focusClickOverlay.classList.add('hidden');
  elements.caretCursor.style.display = 'block';
  elements.caretCursor.classList.add('blinking');
}

function blurInput() {
  elements.wordsDisplayBox.classList.remove('focused');
  elements.focusClickOverlay.classList.remove('hidden');
  elements.caretCursor.style.display = 'none';
}

// --- 8. PRECISE CARET TRACKING ---
function updateCaretPosition() {
  const currentWordEl = elements.wordsScrollContainer.querySelector(`.word[data-word-index="${state.currentWordIndex}"]`);
  if (!currentWordEl) return;

  const containerRect = elements.wordsScrollContainer.getBoundingClientRect();
  let targetX = 0;
  let targetY = 0;

  if (state.currentLetterIndex < currentWordEl.children.length) {
    const currentLetterEl = currentWordEl.children[state.currentLetterIndex];
    const letterRect = currentLetterEl.getBoundingClientRect();
    targetX = letterRect.left - containerRect.left;
    targetY = letterRect.top - containerRect.top;
  } else {
    // Caret at end of word
    const lastLetterEl = currentWordEl.children[currentWordEl.children.length - 1];
    if (lastLetterEl) {
      const lastRect = lastLetterEl.getBoundingClientRect();
      targetX = lastRect.right - containerRect.left;
      targetY = lastRect.top - containerRect.top;
    }
  }

  elements.caretCursor.style.left = `${targetX}px`;
  elements.caretCursor.style.top = `${targetY}px`;
  elements.caretCursor.style.display = 'block';

  // Multi-line auto scroll tracking
  const lineHeight = 46;
  if (targetY > lineHeight * 1.5) {
    const scrollLines = Math.floor(targetY / lineHeight);
    elements.wordsScrollContainer.style.transform = `translateY(-${(scrollLines - 1) * lineHeight}px)`;
  }
}

// --- 9. TIMER & LIVE CALCULATIONS ---
function startBenchmarkTimer() {
  state.hasStarted = true;
  state.timeElapsed = 0;
  state.startedAt = performance.now();
  state.wpmHistory = [];

  state.timerInterval = setInterval(() => {
    state.timeElapsed = Math.floor((performance.now() - state.startedAt) / 1000);

    if (state.mode === 'time') {
      state.timeRemaining = Math.max(0, state.timeLimit - state.timeElapsed);
      elements.liveTimerVal.textContent = state.timeRemaining;

      if (state.timeRemaining <= 0) {
        finishBenchmark();
        return;
      }
    } else {
      elements.liveTimerVal.textContent = state.timeElapsed;
    }

    calculateLiveStats();
  }, 1000);
}

function calculateLiveStats() {
  const minutes = Math.max(state.timeElapsed / 60, 0.016);
  
  const netWpm = Math.round((state.correctKeystrokes / 5) / minutes);
  const rawWpm = Math.round((state.totalKeystrokes / 5) / minutes);
  const cpm = Math.round(state.correctKeystrokes / minutes);

  const accuracy = state.totalKeystrokes > 0 
    ? Math.round((state.correctKeystrokes / state.totalKeystrokes) * 100) 
    : 100;

  elements.liveWpmVal.textContent = Math.max(0, netWpm);
  elements.liveAccVal.textContent = `${Math.min(100, Math.max(0, accuracy))}%`;
  elements.liveCpmVal.textContent = Math.max(0, cpm);

  state.wpmHistory.push({
    second: state.timeElapsed,
    wpm: Math.max(0, netWpm),
    raw: Math.max(0, rawWpm),
    errors: state.incorrectKeystrokes
  });
}

// --- 10. FLAWLESS GLOBAL KEYSTROKE ENGINE ---
window.addEventListener('keydown', (e) => {
  // If Results Modal is open, handle Tab, Enter, Escape shortcuts
  if (elements.resultsModal.classList.contains('open')) {
    if (e.key === 'Tab') {
      e.preventDefault();
      elements.resultsModal.classList.remove('open');
      resetBenchmark();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      elements.resultsModal.classList.remove('open');
      resetBenchmark();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      elements.resultsModal.classList.remove('open');
      resetBenchmark();
      return;
    }
    return;
  }

  // Handle Tab and Escape during active typing arena
  if (e.key === 'Tab') {
    e.preventDefault();
    resetBenchmark();
    return;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    resetBenchmark();
    return;
  }

  // If user is interacting with dropdown, allow normal behavior
  if (e.target && (e.target.tagName === 'SELECT' || e.target.tagName === 'BUTTON')) {
    return;
  }

  // Virtual Keyboard Lighting
  highlightVirtualKey(e.key, e.code, true);

  // Auto-focus hidden input on any key
  elements.hiddenTypeInput.focus();

  // Ignore navigation & modifier keys alone
  if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    return;
  }

  // Start timer on first keystroke
  if (!state.hasStarted && !state.isFinished) {
    startBenchmarkTimer();
  }

  const currentWordText = state.wordsList[state.currentWordIndex];
  const currentWordEl = elements.wordsScrollContainer.querySelector(`.word[data-word-index="${state.currentWordIndex}"]`);
  if (!currentWordEl) return;

  // Handle Backspace
  if (e.key === 'Backspace') {
    e.preventDefault();
    handleBackspace(e.ctrlKey, currentWordEl, currentWordText);
    updateLiveWordPreview();
    updateCaretPosition();
    return;
  }

  // Handle Space or Enter to complete word
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    handleWordAdvance(currentWordEl, currentWordText);
    updateActiveWordHighlight();
    updateLiveWordPreview();
    updateCaretPosition();
    return;
  }

  // Handle printable character keystrokes
  if (e.key.length === 1) {
    state.totalKeystrokes++;
    state.currentTypedWord += e.key;

    if (state.currentLetterIndex < currentWordText.length) {
      const letterEl = currentWordEl.children[state.currentLetterIndex];
      const targetChar = currentWordText[state.currentLetterIndex];

      if (e.key === targetChar) {
        letterEl.className = 'letter correct';
        state.correctKeystrokes++;
        playKeySound(false);
      } else {
        letterEl.className = 'letter incorrect';
        state.incorrectKeystrokes++;
        playKeySound(true);
        currentWordEl.classList.add('error-shake');
        setTimeout(() => currentWordEl.classList.remove('error-shake'), 250);
      }
      state.currentLetterIndex++;
    } else {
      // Extra characters beyond target word
      const extraSpan = document.createElement('span');
      extraSpan.className = 'letter extra';
      extraSpan.textContent = e.key;
      currentWordEl.appendChild(extraSpan);
      state.currentLetterIndex++;
      state.incorrectKeystrokes++;
      playKeySound(true);
    }

    updateLiveWordPreview();
    updateCaretPosition();
  }
});

window.addEventListener('keyup', (e) => {
  highlightVirtualKey(e.key, e.code, false);
});

function handleBackspace(isCtrl, currentWordEl, currentWordText) {
  if (state.currentLetterIndex > 0) {
    if (isCtrl) {
      while (state.currentLetterIndex > 0) {
        stepBackLetter(currentWordEl);
      }
      state.currentTypedWord = "";
    } else {
      stepBackLetter(currentWordEl);
      state.currentTypedWord = state.currentTypedWord.slice(0, -1);
    }
  } else if (state.currentWordIndex > 0) {
    // Navigate back to previous word if it was wrong
    const prevWordEl = elements.wordsScrollContainer.querySelector(`.word[data-word-index="${state.currentWordIndex - 1}"]`);
    if (prevWordEl && prevWordEl.classList.contains('has-error')) {
      state.currentWordIndex--;
      state.currentLetterIndex = prevWordEl.children.length;
      state.currentTypedWord = state.wordsList[state.currentWordIndex] || "";
      updateActiveWordHighlight();
    }
  }
}

function stepBackLetter(currentWordEl) {
  state.currentLetterIndex--;
  const letterEl = currentWordEl.children[state.currentLetterIndex];
  if (letterEl) {
    if (letterEl.classList.contains('extra')) {
      letterEl.remove();
    } else {
      letterEl.className = 'letter';
    }
  }
}

function handleWordAdvance(currentWordEl, currentWordText) {
  if (state.currentLetterIndex === 0) return; // Prevent skipping empty

  let wordHasError = false;
  if (state.currentLetterIndex < currentWordText.length) {
    wordHasError = true;
    for (let i = state.currentLetterIndex; i < currentWordEl.children.length; i++) {
      currentWordEl.children[i].className = 'letter incorrect';
      state.incorrectKeystrokes++;
    }
  }

  for (let i = 0; i < currentWordEl.children.length; i++) {
    if (currentWordEl.children[i].classList.contains('incorrect') || currentWordEl.children[i].classList.contains('extra')) {
      wordHasError = true;
      break;
    }
  }

  if (wordHasError) {
    currentWordEl.classList.add('has-error');
  }

  state.currentWordIndex++;
  state.currentLetterIndex = 0;
  state.currentTypedWord = "";

  // Progress check for words mode
  if (state.mode === 'words') {
    elements.liveTimerVal.textContent = `${state.currentWordIndex} / ${state.wordsLimit}`;
    if (state.currentWordIndex >= state.wordsLimit) {
      finishBenchmark();
      return;
    }
  }

  // Quote mode complete check
  if (state.mode === 'quote' && state.currentWordIndex >= state.wordsList.length) {
    finishBenchmark();
  }
}

// --- 11. BENCHMARK FINISH & RESULTS DASHBOARD ---
function finishBenchmark() {
  clearInterval(state.timerInterval);
  state.isFinished = true;

  const durationSeconds = Math.max(0.1, (performance.now() - state.startedAt) / 1000);
  const durationMin = Math.max((state.mode === 'time' ? Math.min(durationSeconds, state.timeLimit) : durationSeconds) / 60, 0.0017);
  const netWpm = Math.max(0, Math.round((state.correctKeystrokes / 5) / durationMin));
  const rawWpm = Math.max(0, Math.round((state.totalKeystrokes / 5) / durationMin));
  const accuracy = state.totalKeystrokes > 0 
    ? Math.round((state.correctKeystrokes / state.totalKeystrokes) * 100) 
    : 100;

  let consistency = 95;
  if (state.wpmHistory.length > 2) {
    const wpms = state.wpmHistory.map(h => h.wpm);
    const avg = wpms.reduce((a, b) => a + b, 0) / wpms.length;
    const variance = wpms.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / wpms.length;
    const stdDev = Math.sqrt(variance);
    consistency = Math.max(0, Math.round(100 - (stdDev / (avg || 1)) * 100));
  }

  let tier = 'Novice Typist 🐢';
  if (netWpm >= 110) tier = 'Godspeed Grandmaster ⚡👑';
  else if (netWpm >= 80) tier = 'Speed Demon 🏎️';
  else if (netWpm >= 50) tier = 'Fast Typist 🚀';
  else if (netWpm >= 30) tier = 'Proficient Typist ⚡';

  elements.resWpm.textContent = netWpm;
  elements.resAcc.textContent = `${accuracy}%`;
  elements.resRaw.textContent = rawWpm;
  elements.resConsistency.textContent = `${consistency}%`;
  elements.resTierBadge.textContent = tier;
  elements.resTimeElapsed.textContent = `${state.timeElapsed}s`;
  elements.resKeystrokesBreakdown.textContent = `${state.correctKeystrokes} / ${state.incorrectKeystrokes} / ${state.totalKeystrokes}`;

  renderSpeedChart();

  saveTestResult({
    date: new Date().toLocaleDateString(),
    mode: state.mode === 'time' ? `${state.timeLimit}s` : `${state.wordsLimit} words`,
    wpm: netWpm,
    acc: accuracy,
    raw: rawWpm,
    tier: tier.split(' ')[0]
  });

  elements.resultsModal.classList.add('open');
}

// --- 12. CANVAS PERFORMANCE GRAPH RENDERING ---
function renderSpeedChart() {
  const canvas = elements.speedChartCanvas;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, rect.width, rect.height);

  const data = state.wpmHistory;
  if (!data || data.length < 2) return;

  const maxWpm = Math.max(...data.map(d => Math.max(d.wpm, d.raw, 40))) + 10;
  const padding = 20;
  const graphWidth = rect.width - padding * 2;
  const graphHeight = rect.height - padding * 2;

  function getX(i) {
    return padding + (i / (data.length - 1)) * graphWidth;
  }
  function getY(val) {
    return rect.height - padding - (val / maxWpm) * graphHeight;
  }

  const gradient = ctx.createLinearGradient(0, getY(maxWpm), 0, rect.height - padding);
  gradient.addColorStop(0, state.isLightMode ? 'rgba(2, 132, 199, 0.25)' : 'rgba(56, 189, 248, 0.35)');
  gradient.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

  ctx.beginPath();
  ctx.moveTo(getX(0), getY(data[0].wpm));
  for (let i = 1; i < data.length; i++) {
    ctx.lineTo(getX(i), getY(data[i].wpm));
  }
  ctx.lineTo(getX(data.length - 1), rect.height - padding);
  ctx.lineTo(getX(0), rect.height - padding);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(getX(0), getY(data[0].wpm));
  for (let i = 1; i < data.length; i++) {
    ctx.lineTo(getX(i), getY(data[i].wpm));
  }
  ctx.strokeStyle = state.isLightMode ? '#0284c7' : '#38bdf8';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.stroke();

  data.forEach((d, i) => {
    if (d.errors > 0) {
      ctx.beginPath();
      ctx.arc(getX(i), getY(d.wpm), 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f43f5e';
      ctx.fill();
    }
  });
}

// --- 13. VIRTUAL KEYBOARD VISUALIZER ---
function highlightVirtualKey(key, code, isPressed) {
  let query = `.kb-key[data-key="${code}"]`;
  let keyEl = document.querySelector(query);

  if (!keyEl) {
    query = `.kb-key[data-key="${key.toLowerCase()}"]`;
    keyEl = document.querySelector(query);
  }

  if (keyEl) {
    if (isPressed) {
      keyEl.classList.add('pressed');
    } else {
      keyEl.classList.remove('pressed');
    }
  }
}

// --- 14. LOCAL STORAGE HISTORY & RECORDS ---
function readHistory() {
  try {
    const value = JSON.parse(localStorage.getItem('typemaster_history') || '[]');
    return Array.isArray(value) ? value.filter(item => item && Number.isFinite(item.wpm) && Number.isFinite(item.raw) && Number.isFinite(item.acc)).slice(0,20) : [];
  } catch { return []; }
}
function saveTestResult(result) {
  let history = readHistory();
  history.unshift(result);
  if (history.length > 20) history = history.slice(0, 20);
  localStorage.setItem('typemaster_history', JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const history = readHistory();
  if (!elements.historyTableBody) return;

  if (history.length === 0) {
    elements.historyTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-dim); padding: 20px;">No benchmark runs completed yet. Take your first typing test above!</td></tr>`;
    return;
  }

  elements.historyTableBody.replaceChildren(...history.map(item => {
    const row = document.createElement('tr');
    for (const value of [item.date,item.mode,item.wpm+' WPM',item.acc+'%',item.raw,item.tier]) {
      const cell = document.createElement('td'); cell.textContent=String(value ?? ''); row.append(cell);
    }
    return row;
  }));
}

// --- 15. CONFIG TOOLBAR & EVENT LISTENERS ---
function setupEventListeners() {
  // Arena Focus Clicks
  elements.wordsDisplayBox.addEventListener('click', focusInput);
  elements.focusClickOverlay.addEventListener('click', focusInput);
  elements.typingArenaWrap.addEventListener('click', focusInput);

  // Restart Button
  elements.restartTestBtn.addEventListener('click', resetBenchmark);

  // Virtual Keyboard Visibility Toggle
  elements.keyboardToggleBtn.addEventListener('click', () => {
    const isHidden = elements.virtualKeyboardSection.style.display === 'none';
    elements.virtualKeyboardSection.style.display = isHidden ? 'flex' : 'none';
    elements.keyboardToggleBtn.classList.toggle('active', isHidden);
  });

  // Modal Actions
  elements.modalCloseBtn.addEventListener('click', () => {
    elements.resultsModal.classList.remove('open');
    resetBenchmark();
  });
  elements.modalRestartBtn.addEventListener('click', () => {
    elements.resultsModal.classList.remove('open');
    resetBenchmark();
  });
  elements.modalNextTestBtn.addEventListener('click', () => {
    elements.resultsModal.classList.remove('open');
    resetBenchmark();
  });

  // Copy Result Certificate Card
  elements.copyCardBtn.addEventListener('click', () => {
    const text = `⌨️ TypeMaster Pro Benchmark Result:\nSpeed: ${elements.resWpm.textContent} WPM | Accuracy: ${elements.resAcc.textContent}\nConsistency: ${elements.resConsistency.textContent} | Rank: ${elements.resTierBadge.textContent}`;
    navigator.clipboard.writeText(text).then(() => {
      elements.copyCardBtn.innerHTML = '<span>✓</span> Copied!';
      setTimeout(() => {
        elements.copyCardBtn.innerHTML = '<span>📋</span> Copy Result Card';
      }, 2000);
    });
  });

  // Clear History
  elements.clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Clear your typing test benchmark history?')) {
      localStorage.removeItem('typemaster_history');
      renderHistory();
    }
  });

  // Mode Selection
  elements.modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.mode = btn.dataset.mode;
      renderConfigSubOptions();
      resetBenchmark();
    });
  });

  // Punctuation & Numbers Toggles
  elements.punctToggleBtn.addEventListener('click', () => {
    state.includePunctuation = !state.includePunctuation;
    elements.punctToggleBtn.classList.toggle('active', state.includePunctuation);
    resetBenchmark();
  });

  elements.numbersToggleBtn.addEventListener('click', () => {
    state.includeNumbers = !state.includeNumbers;
    elements.numbersToggleBtn.classList.toggle('active', state.includeNumbers);
    resetBenchmark();
  });
}

function renderConfigSubOptions() {
  elements.subConfigGroup.innerHTML = '';

  if (state.mode === 'time') {
    const options = [15, 30, 60, 120];
    options.forEach(sec => {
      const btn = document.createElement('button');
      btn.className = `toolbar-btn ${state.timeLimit === sec ? 'active' : ''}`;
      btn.textContent = `${sec}s`;
      btn.addEventListener('click', () => {
        state.timeLimit = sec;
        renderConfigSubOptions();
        resetBenchmark();
      });
      elements.subConfigGroup.appendChild(btn);
    });
  } else if (state.mode === 'words') {
    const options = [10, 25, 50, 100];
    options.forEach(wordsCount => {
      const btn = document.createElement('button');
      btn.className = `toolbar-btn ${state.wordsLimit === wordsCount ? 'active' : ''}`;
      btn.textContent = wordsCount;
      btn.addEventListener('click', () => {
        state.wordsLimit = wordsCount;
        renderConfigSubOptions();
        resetBenchmark();
      });
      elements.subConfigGroup.appendChild(btn);
    });
  } else if (state.mode === 'quote') {
    const span = document.createElement('span');
    span.style.color = 'var(--text-dim)';
    span.style.fontSize = '0.85rem';
    span.style.fontWeight = '700';
    span.textContent = 'Famous Quotations';
    elements.subConfigGroup.appendChild(span);
  }
}
