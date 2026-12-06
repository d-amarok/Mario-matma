// Super Mario – Matematyka: App Controller, Screens, Progress, Controls & Gemini AI Integration

import { LEVELS } from './levels.js';
import { MarioMathGame } from './game.js';
import { generateMathPuzzle } from './math.js';
import { audio } from './audio.js';
import {
  DEFAULT_GEMINI_MODEL,
  getGeminiSettings,
  saveGeminiSettings,
  hasGeminiKey,
  testGeminiConnection,
  getAiMathHint,
  generateAiStoryPuzzle,
  getAiLevelPraise
} from './gemini.js';

const STORAGE_PROGRESS_KEY = 'mario_math_progress_v1';

// ============================================================================
// Progress Persistence
// ============================================================================
function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, Math.min(LEVELS.length, Number(parsed.unlockedLevel) || 1)),
        stars: parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {},
        bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
        unlockAll: Boolean(parsed.unlockAll)
      };
    }
  } catch {
    // Ignore malformed storage
  }
  return { unlockedLevel: 1, stars: {}, bestScores: {}, unlockAll: false };
}

function saveProgress(prog) {
  localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(prog));
}

// ============================================================================
// DOM Elements
// ============================================================================
const screens = {
  start: document.getElementById('screen-start'),
  map: document.getElementById('screen-map'),
  game: document.getElementById('screen-game')
};

const el = {
  // Start screen
  btnPlayNow: document.getElementById('btn-play-now'),
  startContinueTag: document.getElementById('start-continue-tag'),
  btnOpenMap: document.getElementById('btn-open-map'),
  btnOpenAi: document.getElementById('btn-open-ai'),
  btnStartMute: document.getElementById('btn-start-mute'),
  btnStartSettings: document.getElementById('btn-start-settings'),
  btnInstallPwa: document.getElementById('btn-install-pwa'),
  summaryStars: document.getElementById('summary-stars'),
  summaryAiStatus: document.getElementById('summary-ai-status'),

  // Map screen
  btnMapBack: document.getElementById('btn-map-back'),
  btnMapSettings: document.getElementById('btn-map-settings'),
  levelsGrid: document.getElementById('levels-grid'),

  // Game screen & HUD
  canvas: document.getElementById('game-canvas'),
  gameBanner: document.getElementById('game-banner'),
  btnGameMap: document.getElementById('btn-game-map'),
  btnGameMute: document.getElementById('btn-game-mute'),
  btnGameRestart: document.getElementById('btn-game-restart'),
  hudChannel: document.getElementById('hud-channel'),
  hudMathBadge: document.getElementById('hud-math-badge'),
  hudHearts: document.getElementById('hud-hearts'),
  hudPuzzles: document.getElementById('hud-puzzles'),
  hudScore: document.getElementById('hud-score'),

  // Touch controls
  ctrlLeft: document.getElementById('ctrl-left'),
  ctrlRight: document.getElementById('ctrl-right'),
  ctrlPipe: document.getElementById('ctrl-pipe'),
  ctrlJump: document.getElementById('ctrl-jump'),

  // Math Modal
  modalMath: document.getElementById('modal-math'),
  mathModalTitle: document.getElementById('math-modal-title'),
  mathStreakPill: document.getElementById('math-streak-pill'),
  mathLoading: document.getElementById('math-loading'),
  mathBody: document.getElementById('math-body'),
  mathStory: document.getElementById('math-story'),
  mathEquation: document.getElementById('math-equation'),
  mathVisual: document.getElementById('math-visual'),
  mathFeedback: document.getElementById('math-feedback'),
  mathOptions: document.getElementById('math-options'),
  btnMathHint: document.getElementById('btn-math-hint'),
  mathSourceTag: document.getElementById('math-source-tag'),
  mathHintBox: document.getElementById('math-hint-box'),

  // Level Complete Modal
  modalComplete: document.getElementById('modal-complete'),
  completeChannel: document.getElementById('complete-channel'),
  completeStars: document.getElementById('complete-stars'),
  completeScore: document.getElementById('complete-score'),
  completePuzzles: document.getElementById('complete-puzzles'),
  completeCoins: document.getElementById('complete-coins'),
  completeAiPraise: document.getElementById('complete-ai-praise'),
  btnCompleteMap: document.getElementById('btn-complete-map'),
  btnCompleteReplay: document.getElementById('btn-complete-replay'),
  btnCompleteNext: document.getElementById('btn-complete-next'),

  // Settings / Gemini Modal
  modalSettings: document.getElementById('modal-settings'),
  btnSettingsClose: document.getElementById('btn-settings-close'),
  inputGeminiKey: document.getElementById('input-gemini-key'),
  btnToggleKey: document.getElementById('btn-toggle-key'),
  inputGeminiModel: document.getElementById('input-gemini-model'),
  btnSaveGemini: document.getElementById('btn-save-gemini'),
  btnTestGemini: document.getElementById('btn-test-gemini'),
  geminiTestResult: document.getElementById('gemini-test-result'),
  toggleAiStories: document.getElementById('toggle-ai-stories'),
  toggleUnlockAll: document.getElementById('toggle-unlock-all'),
  btnResetProgress: document.getElementById('btn-reset-progress')
};

// ============================================================================
// App State
// ============================================================================
let progress = loadProgress();
let currentLevelIndex = 0;
let activeScreen = 'start';
let bannerTimer = null;
let deferredInstallPrompt = null;

let activeMathSession = null; // { puzzle, sourceRef, firstTry, locked }

// ============================================================================
// Game Engine Instance
// ============================================================================
const game = new MarioMathGame(el.canvas, {
  onHudUpdate(hud) {
    el.hudChannel.textContent = hud.channelTag;
    el.hudMathBadge.textContent = hud.mathBadge;
    el.hudHearts.textContent = '❤️'.repeat(Math.max(0, hud.hearts)) + '🤍'.repeat(Math.max(0, hud.maxHearts - hud.hearts));
    el.hudPuzzles.textContent = `⭐ ${hud.puzzlesSolved}/${hud.totalMathSpots}`;
    el.hudScore.textContent = `🪙 ${hud.score}`;
  },
  onPipePrompt(promptText) {
    if (promptText) {
      el.ctrlPipe.classList.add('is-ready');
    } else {
      el.ctrlPipe.classList.remove('is-ready');
    }
  },
  onBanner(text) {
    showGameBanner(text);
  },
  onMathTrigger(sourceRef) {
    openMathPuzzle(sourceRef);
  },
  onLevelComplete(summary) {
    handleLevelComplete(summary);
  }
});

// ============================================================================
// Screen Navigation & UI Refresh
// ============================================================================
function showScreen(name) {
  activeScreen = name;
  Object.entries(screens).forEach(([key, node]) => {
    node.classList.toggle('screen--active', key === name);
  });

  if (name === 'game') {
    requestAnimationFrame(() => {
      game.resize();
      game.start();
    });
  } else {
    game.stop();
  }

  if (name === 'start') refreshStartScreen();
  if (name === 'map') renderLevelMap();
}

function refreshMuteButtons() {
  const icon = audio.muted ? '🔇' : '🔊';
  el.btnStartMute.textContent = icon;
  el.btnGameMute.textContent = icon;
}

function refreshStartScreen() {
  const totalStars = Object.values(progress.stars).reduce((acc, s) => acc + (Number(s) || 0), 0);
  const maxStars = LEVELS.length * 3;
  el.summaryStars.textContent = `⭐ ${totalStars} / ${maxStars} gwiazdek`;

  const nextLevelNum = Math.min(LEVELS.length, progress.unlockedLevel);
  const nextLvl = LEVELS[nextLevelNum - 1];
  el.startContinueTag.textContent = `Poziom ${nextLvl.number}: ${nextLvl.mathOps}`;

  if (hasGeminiKey()) {
    const { model } = getGeminiSettings();
    el.summaryAiStatus.textContent = `🤖 ${model}`;
    el.summaryAiStatus.className = 'status-pill status-pill--online';
  } else {
    el.summaryAiStatus.textContent = 'Offline OK';
    el.summaryAiStatus.className = 'status-pill status-pill--offline';
  }
  refreshMuteButtons();
}

function renderLevelMap() {
  el.levelsGrid.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const unlocked = progress.unlockAll || lvl.number <= progress.unlockedLevel;
    const earned = Number(progress.stars[lvl.number] || 0);
    const completed = earned > 0;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `level-card ${
      completed ? 'level-card--completed' : unlocked ? 'level-card--unlocked' : 'level-card--locked'
    }`;
    card.disabled = !unlocked;

    const starStr = unlocked
      ? '⭐'.repeat(earned) + '☆'.repeat(3 - earned)
      : '🔒';

    card.innerHTML = `
      <div class="level-card-header">
        <span class="level-tag">${lvl.channelTag}</span>
        <span class="level-stars">${starStr}</span>
      </div>
      <h3 class="level-name">${lvl.number}. ${lvl.name}</h3>
      <div class="level-card-footer">
        <span class="level-math-pill">${lvl.mathBadge}</span>
        <span class="level-play-label">${unlocked ? 'Graj ▶' : 'Zablokowany'}</span>
      </div>
    `;

    if (unlocked) {
      card.addEventListener('click', () => {
        audio.click();
        startLevel(idx);
      });
    }

    el.levelsGrid.appendChild(card);
  });
}

function startLevel(index) {
  currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  el.modalComplete.classList.add('hidden');
  el.modalMath.classList.add('hidden');
  showScreen('game');
  requestAnimationFrame(() => {
    game.resize();
    game.loadLevel(LEVELS[currentLevelIndex]);
    game.setPaused(false);
    game.start();
  });
}

function showGameBanner(text) {
  el.gameBanner.textContent = text;
  el.gameBanner.classList.remove('hidden');
  if (bannerTimer) clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => {
    el.gameBanner.classList.add('hidden');
  }, 3200);
}

// ============================================================================
// Math Puzzle Modal
// ============================================================================
async function openMathPuzzle(sourceRef) {
  const lvl = LEVELS[currentLevelIndex];
  const streak = game.state?.streak || 0;

  el.mathModalTitle.textContent = sourceRef.label || '❓ Zagadka Matematyczna';
  if (streak >= 2) {
    el.mathStreakPill.textContent = `🔥 Seria x${streak}`;
    el.mathStreakPill.classList.remove('hidden');
  } else {
    el.mathStreakPill.classList.add('hidden');
  }

  el.mathFeedback.classList.add('hidden');
  el.mathHintBox.classList.add('hidden');
  el.btnMathHint.disabled = false;
  el.modalMath.classList.remove('hidden');

  const { apiKey, aiStories, model } = getGeminiSettings();
  const useAiStory = Boolean(apiKey && aiStories && (sourceRef.type === 'pipe' || sourceRef.type === 'goal'));

  let puzzle = null;
  if (useAiStory) {
    el.mathLoading.classList.remove('hidden');
    el.mathBody.classList.add('hidden');
    try {
      puzzle = await generateAiStoryPuzzle(lvl.number);
    } catch {
      puzzle = null;
    }
    el.mathLoading.classList.add('hidden');
    el.mathBody.classList.remove('hidden');
  } else {
    el.mathLoading.classList.add('hidden');
    el.mathBody.classList.remove('hidden');
  }

  if (!puzzle) {
    puzzle = generateMathPuzzle(lvl.number, sourceRef.step || 0);
  }

  activeMathSession = {
    puzzle,
    sourceRef,
    firstTry: true,
    locked: false
  };

  // Story text (when generated by Gemini)
  if (puzzle.story) {
    el.mathStory.textContent = puzzle.story;
    el.mathStory.classList.remove('hidden');
  } else {
    el.mathStory.classList.add('hidden');
  }

  el.mathEquation.textContent = puzzle.question;
  renderMathVisual(puzzle.visual);

  el.mathSourceTag.textContent =
    puzzle.source === 'gemini'
      ? `🤖 ${model}`
      : hasGeminiKey()
        ? `Podpowiedź: 🤖 ${model}`
        : 'Tryb offline';

  el.mathOptions.innerHTML = '';
  puzzle.options.forEach((optValue, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'math-opt-btn';
    btn.textContent = String(optValue);
    btn.dataset.index = String(idx);
    btn.addEventListener('click', () => handleMathOptionClick(optValue, btn));
    el.mathOptions.appendChild(btn);
  });
}

function renderMathVisual(visual) {
  el.mathVisual.innerHTML = '';
  if (!visual || visual.type === 'none') {
    el.mathVisual.classList.add('hidden');
    return;
  }

  if (visual.type === 'add') {
    const gA = document.createElement('div');
    gA.className = 'vis-group';
    for (let i = 0; i < visual.a; i++) gA.innerHTML += '<span class="vis-dot"></span>';
    const plus = document.createElement('span');
    plus.className = 'vis-op';
    plus.textContent = '+';
    const gB = document.createElement('div');
    gB.className = 'vis-group';
    for (let i = 0; i < visual.b; i++) gB.innerHTML += '<span class="vis-dot vis-dot--b"></span>';
    el.mathVisual.append(gA, plus, gB);
  } else if (visual.type === 'sub') {
    const g = document.createElement('div');
    g.className = 'vis-group';
    g.style.maxWidth = '240px';
    const keep = visual.a - visual.b;
    for (let i = 0; i < visual.a; i++) {
      g.innerHTML += `<span class="vis-dot ${i >= keep ? 'vis-dot--crossed' : ''}"></span>`;
    }
    el.mathVisual.appendChild(g);
  } else if (visual.type === 'mul') {
    for (let gIdx = 0; gIdx < visual.groups; gIdx++) {
      const grp = document.createElement('div');
      grp.className = 'vis-group';
      for (let d = 0; d < visual.perGroup; d++) {
        grp.innerHTML += '<span class="vis-dot"></span>';
      }
      el.mathVisual.appendChild(grp);
    }
  } else if (visual.type === 'div') {
    const perGroup = Math.round(visual.total / visual.groups);
    for (let gIdx = 0; gIdx < visual.groups; gIdx++) {
      const grp = document.createElement('div');
      grp.className = 'vis-group';
      for (let d = 0; d < perGroup; d++) {
        grp.innerHTML += '<span class="vis-dot vis-dot--b"></span>';
      }
      el.mathVisual.appendChild(grp);
    }
  } else {
    el.mathVisual.classList.add('hidden');
    return;
  }

  el.mathVisual.classList.remove('hidden');
}

function handleMathOptionClick(selectedValue, btn) {
  if (!activeMathSession || activeMathSession.locked) return;

  const { puzzle, sourceRef } = activeMathSession;
  if (selectedValue === puzzle.answer) {
    activeMathSession.locked = true;
    btn.classList.add('math-opt-btn--correct');
    audio.correct();

    el.mathFeedback.textContent = activeMathSession.firstTry
      ? '🎉 Brawo! Idealna odpowiedź za pierwszym razem!'
      : '⭐ Super! Udało się — lecimy dalej!';
    el.mathFeedback.className = 'math-feedback math-feedback--ok';
    el.mathFeedback.classList.remove('hidden');

    const wasFirstTry = activeMathSession.firstTry;
    setTimeout(() => {
      el.modalMath.classList.add('hidden');
      activeMathSession = null;
      game.resolveMathPuzzle(sourceRef, { firstTry: wasFirstTry });
    }, 820);
  } else {
    activeMathSession.firstTry = false;
    btn.disabled = true;
    btn.classList.add('math-opt-btn--wrong');
    audio.wrong();

    el.mathFeedback.textContent = '💪 Prawie! Spróbuj wybrać inną liczbę lub kliknij Podpowiedź.';
    el.mathFeedback.className = 'math-feedback math-feedback--err';
    el.mathFeedback.classList.remove('hidden');
  }
}

async function handleMathHint() {
  if (!activeMathSession) return;
  audio.click();
  const { puzzle } = activeMathSession;
  el.btnMathHint.disabled = true;

  if (hasGeminiKey()) {
    el.mathHintBox.textContent = '🤖 Profesor Rurek myśli nad podpowiedzią...';
    el.mathHintBox.classList.remove('hidden');
    try {
      const aiHint = await getAiMathHint(puzzle);
      el.mathHintBox.textContent = `🤖 Profesor Rurek: ${aiHint}`;
      return;
    } catch {
      // Fallback smoothly to offline hint
    }
  }

  el.mathHintBox.textContent = `💡 Podpowiedź: ${puzzle.hint}`;
  el.mathHintBox.classList.remove('hidden');
}

// ============================================================================
// Level Complete Modal
// ============================================================================
async function handleLevelComplete(summary) {
  const lvl = summary.level;
  const accuracy =
    summary.puzzlesSolved > 0
      ? summary.puzzlesFirstTry / summary.puzzlesSolved
      : 1;

  let stars = 1;
  if (summary.puzzlesSolved >= Math.min(3, summary.totalMathSpots) && accuracy >= 0.5) stars = 2;
  if (summary.puzzlesSolved >= Math.min(4, summary.totalMathSpots) && accuracy >= 0.75) stars = 3;

  // Save progress
  progress.stars[lvl.number] = Math.max(Number(progress.stars[lvl.number] || 0), stars);
  progress.bestScores[lvl.number] = Math.max(Number(progress.bestScores[lvl.number] || 0), summary.score);
  if (lvl.number >= progress.unlockedLevel && lvl.number < LEVELS.length) {
    progress.unlockedLevel = lvl.number + 1;
  }
  saveProgress(progress);

  el.completeChannel.textContent = `${lvl.channelTag} • ${lvl.name}`;
  el.completeStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  el.completeScore.textContent = String(summary.score);
  el.completePuzzles.textContent = `${summary.puzzlesSolved}/${summary.totalMathSpots}`;
  el.completeCoins.textContent = `${summary.coins}/${summary.totalCoins}`;

  const hasNext = currentLevelIndex < LEVELS.length - 1;
  el.btnCompleteNext.textContent = hasNext ? 'Następny ▶' : '🏆 Wszystkie ukończone!';
  el.btnCompleteNext.disabled = !hasNext;

  el.completeAiPraise.classList.add('hidden');
  el.modalComplete.classList.remove('hidden');

  if (hasGeminiKey()) {
    try {
      const praise = await getAiLevelPraise(
        lvl.name,
        summary.score,
        summary.puzzlesFirstTry,
        Math.max(1, summary.puzzlesSolved)
      );
      el.completeAiPraise.textContent = `🤖 Profesor Rurek: ${praise}`;
      el.completeAiPraise.classList.remove('hidden');
    } catch {
      // Ignore if offline
    }
  }
}

// ============================================================================
// Settings & Gemini AI Modal
// ============================================================================
function openSettings() {
  audio.click();
  if (activeScreen === 'game') {
    game.setPaused(true);
  }
  const s = getGeminiSettings();
  el.inputGeminiKey.value = s.apiKey;
  el.inputGeminiKey.type = 'password';
  el.inputGeminiModel.value = s.model || DEFAULT_GEMINI_MODEL;
  el.toggleAiStories.checked = s.aiStories;
  el.toggleUnlockAll.checked = progress.unlockAll;
  el.geminiTestResult.classList.add('hidden');
  el.modalSettings.classList.remove('hidden');
}

function closeSettings() {
  audio.click();
  el.modalSettings.classList.add('hidden');
  refreshStartScreen();
  if (activeScreen === 'map') renderLevelMap();
  if (activeScreen === 'game' && el.modalMath.classList.contains('hidden') && el.modalComplete.classList.contains('hidden')) {
    game.setPaused(false);
  }
}

function showTestResult(kind, text) {
  el.geminiTestResult.className = `test-result test-result--${kind}`;
  el.geminiTestResult.textContent = text;
  el.geminiTestResult.classList.remove('hidden');
}

// ============================================================================
// Controls Binding (Multi-Touch + Keyboard)
// ============================================================================
function bindHoldButton(button, controlName) {
  const release = (e) => {
    if (e) e.preventDefault();
    button.classList.remove('is-pressed');
    game.setInput(controlName, false);
  };

  button.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio.init();
    button.setPointerCapture?.(e.pointerId);
    button.classList.add('is-pressed');
    game.setInput(controlName, true);
  });

  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
}

bindHoldButton(el.ctrlLeft, 'left');
bindHoldButton(el.ctrlRight, 'right');
bindHoldButton(el.ctrlPipe, 'down');
bindHoldButton(el.ctrlJump, 'jump');

window.addEventListener('keydown', (e) => {
  // Answer selection shortcuts (1-4) inside Math Modal
  if (!el.modalMath.classList.contains('hidden') && activeMathSession && !activeMathSession.locked) {
    const idx = ['1', '2', '3', '4'].indexOf(e.key);
    if (idx >= 0) {
      const btn = el.mathOptions.querySelector(`button[data-index="${idx}"]`);
      if (btn && !btn.disabled) btn.click();
    }
    return;
  }

  if (activeScreen !== 'game' || !el.modalSettings.classList.contains('hidden')) return;

  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', ' '].includes(e.key)) {
    e.preventDefault();
  }
  audio.init();

  switch (e.code) {
    case 'ArrowLeft':
    case 'KeyA':
      el.ctrlLeft.classList.add('is-pressed');
      game.setInput('left', true);
      break;
    case 'ArrowRight':
    case 'KeyD':
      el.ctrlRight.classList.add('is-pressed');
      game.setInput('right', true);
      break;
    case 'ArrowUp':
    case 'KeyW':
    case 'Space':
      el.ctrlJump.classList.add('is-pressed');
      game.setInput('jump', true);
      break;
    case 'ArrowDown':
    case 'KeyS':
    case 'Enter':
      el.ctrlPipe.classList.add('is-pressed');
      game.setInput('down', true);
      break;
  }
});

window.addEventListener('keyup', (e) => {
  switch (e.code) {
    case 'ArrowLeft':
    case 'KeyA':
      el.ctrlLeft.classList.remove('is-pressed');
      game.setInput('left', false);
      break;
    case 'ArrowRight':
    case 'KeyD':
      el.ctrlRight.classList.remove('is-pressed');
      game.setInput('right', false);
      break;
    case 'ArrowUp':
    case 'KeyW':
    case 'Space':
      el.ctrlJump.classList.remove('is-pressed');
      game.setInput('jump', false);
      break;
    case 'ArrowDown':
    case 'KeyS':
    case 'Enter':
      el.ctrlPipe.classList.remove('is-pressed');
      game.setInput('down', false);
      break;
  }
});

// ============================================================================
// Event Listeners
// ============================================================================
el.btnPlayNow.addEventListener('click', () => {
  audio.init();
  audio.click();
  const targetIdx = Math.min(LEVELS.length - 1, Math.max(0, progress.unlockedLevel - 1));
  startLevel(targetIdx);
});

el.btnOpenMap.addEventListener('click', () => {
  audio.click();
  showScreen('map');
});

el.btnOpenAi.addEventListener('click', openSettings);
el.btnStartSettings.addEventListener('click', openSettings);
el.btnMapSettings.addEventListener('click', openSettings);
el.btnSettingsClose.addEventListener('click', closeSettings);

el.btnMapBack.addEventListener('click', () => {
  audio.click();
  showScreen('start');
});

el.btnGameMap.addEventListener('click', () => {
  audio.click();
  showScreen('map');
});

el.btnGameRestart.addEventListener('click', () => {
  audio.click();
  startLevel(currentLevelIndex);
});

const toggleMute = () => {
  audio.toggleMute();
  refreshMuteButtons();
};
el.btnStartMute.addEventListener('click', toggleMute);
el.btnGameMute.addEventListener('click', toggleMute);

el.btnMathHint.addEventListener('click', handleMathHint);

el.btnCompleteMap.addEventListener('click', () => {
  audio.click();
  el.modalComplete.classList.add('hidden');
  showScreen('map');
});

el.btnCompleteReplay.addEventListener('click', () => {
  audio.click();
  startLevel(currentLevelIndex);
});

el.btnCompleteNext.addEventListener('click', () => {
  audio.click();
  if (currentLevelIndex < LEVELS.length - 1) {
    startLevel(currentLevelIndex + 1);
  }
});

// Settings & Gemini Actions
el.btnToggleKey.addEventListener('click', () => {
  el.inputGeminiKey.type = el.inputGeminiKey.type === 'password' ? 'text' : 'password';
});

el.btnSaveGemini.addEventListener('click', () => {
  audio.click();
  saveGeminiSettings({
    apiKey: el.inputGeminiKey.value,
    model: el.inputGeminiModel.value || DEFAULT_GEMINI_MODEL,
    aiStories: el.toggleAiStories.checked
  });
  showTestResult(
    'ok',
    el.inputGeminiKey.value.trim()
      ? '✅ Zapisano klucz i model lokalnie w przeglądarce (localStorage).'
      : 'ℹ️ Usunięto klucz API. Gra działa w trybie offline.'
  );
  refreshStartScreen();
});

el.btnTestGemini.addEventListener('click', async () => {
  audio.click();
  const key = el.inputGeminiKey.value.trim();
  const model = el.inputGeminiModel.value.trim() || DEFAULT_GEMINI_MODEL;

  if (!key) {
    showTestResult('err', '⚠️ Wklej najpierw klucz API Gemini (np. zaczynający się od AQ.).');
    return;
  }

  // Persist locally before testing
  saveGeminiSettings({ apiKey: key, model, aiStories: el.toggleAiStories.checked });
  el.btnTestGemini.disabled = true;
  showTestResult('loading', `⏳ Testowanie połączenia z ${model} (Bearer / @google/genai)...`);

  try {
    const res = await testGeminiConnection(key, model);
    audio.correct();
    showTestResult(
      'ok',
      `✅ Połączono! (${res.transport}, ${res.latencyMs} ms)\n„${res.reply}”`
    );
    refreshStartScreen();
  } catch (err) {
    audio.wrong();
    showTestResult(
      'err',
      `❌ Błąd połączenia: ${err?.message || 'Nie udało się połączyć z Gemini API.'}`
    );
  } finally {
    el.btnTestGemini.disabled = false;
  }
});

el.toggleAiStories.addEventListener('change', () => {
  saveGeminiSettings({ aiStories: el.toggleAiStories.checked });
});

el.toggleUnlockAll.addEventListener('change', () => {
  progress.unlockAll = el.toggleUnlockAll.checked;
  saveProgress(progress);
  if (activeScreen === 'map') renderLevelMap();
});

el.btnResetProgress.addEventListener('click', () => {
  if (window.confirm('Czy na pewno wyzerować zdobyte gwiazdki i odblokowane poziomy?')) {
    progress = { unlockedLevel: 1, stars: {}, bestScores: {}, unlockAll: false };
    saveProgress(progress);
    el.toggleUnlockAll.checked = false;
    refreshStartScreen();
    if (activeScreen === 'map') renderLevelMap();
    showTestResult('ok', '🗑️ Postęp gry został zresetowany.');
  }
});

// ============================================================================
// PWA Install Prompt & Service Worker Registration
// ============================================================================
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  el.btnInstallPwa.classList.remove('hidden');
});

el.btnInstallPwa.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  el.btnInstallPwa.classList.add('hidden');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Initial render
refreshStartScreen();
