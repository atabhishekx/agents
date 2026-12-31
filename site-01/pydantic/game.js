/* pydantic/game.js — Hindi Numbers game logic */

const NUMBERS = [
  { n: 1,  word: "एक",  translit: "ek" },
  { n: 2,  word: "दो",  translit: "do" },
  { n: 3,  word: "तीन", translit: "teen" },
  { n: 4,  word: "चार", translit: "char" },
  { n: 5,  word: "पाँच", translit: "paanch" },
  { n: 6,  word: "छह",  translit: "cheh" },
  { n: 7,  word: "सात", translit: "saat" },
  { n: 8,  word: "आठ", translit: "aath" },
  { n: 9,  word: "नौ",  translit: "nau" },
  { n: 10, word: "दस", translit: "das" },
  { n: 11, word: "ग्यारह", translit: "gyarah" },
  { n: 12, word: "बारह", translit: "baarah" },
  { n: 13, word: "तेरह", translit: "terah" },
  { n: 14, word: "चौदह", translit: "chaudah" },
  { n: 15, word: "पंद्रह", translit: "pandrah" },
  { n: 16, word: "सोलह", translit: "solah" },
  { n: 17, word: "सत्रह", translit: "satrah" },
  { n: 18, word: "अठारह", translit: "atharah" },
  { n: 19, word: "उन्नीस", translit: "unnis" },
  { n: 20, word: "बीस", translit: "bees" },
  { n: 21, word: "इक्कीस", translit: "ikkees" },
  { n: 22, word: "बाईस", translit: "baees" },
  { n: 23, word: "तेईस", translit: "teees" },
  { n: 24, word: "चौबीस", translit: "chaubis" },
  { n: 25, word: "पच्चीस", translit: "pachis" },
  { n: 26, word: "छब्बीस", translit: "chhabbis" },
  { n: 27, word: "सत्ताईस", translit: "sattais" },
  { n: 28, word: "आठाईस", translit: "aathais" },
  { n: 29, word: "उनतीस", translit: "untees" },
  { n: 30, word: "तीस", translit: "tees" },
  { n: 40, word: "चालीस", translit: "chalis" },
  { n: 50, word: "पचास", translit: "pachas" },
  { n: 60, word: "साठ", translit: "saath" },
  { n: 70, word: "सत्तर", translit: "sattar" },
  { n: 80, word: "अस्सी", translit: "assi" },
  { n: 90, word: "नब्बे", translit: "nabbe" },
  { n: 100, word: "सौ", translit: "sau" }
];

const LEVELS = [
  { name: "1 &mdash; 10", pool: NUMBERS.slice(0, 10), target: 8 },
  { name: "11 &mdash; 20", pool: NUMBERS.slice(10, 20), target: 8 },
  { name: "Tens &mdash; 100", pool: NUMBERS.slice(19).filter(x => x.n % 10 === 0 || x.n === 21 || x.n === 25), target: 8 },
  { name: "Mixed 1 &mdash; 100", pool: NUMBERS, target: Infinity }
];

let state = {
  levelIndex: 0,
  score: 0,
  streak: 0,
  correctInLevel: 0,
  roundInLevel: 0,
  current: null,
  gameOver: false
};

const els = {
  startScreen: document.getElementById("start-screen"),
  gameBoard: document.getElementById("game-board"),
  endScreen: document.getElementById("end-screen"),
  startBtn: document.getElementById("start-btn"),
  restartBtn: document.getElementById("restart-btn"),
  hindiWord: document.getElementById("hindi-word"),
  hindiTranslit: document.getElementById("hindi-translit"),
  choices: document.getElementById("choices"),
  feedback: document.getElementById("feedback"),
  score: document.getElementById("score"),
  level: document.getElementById("level"),
  streak: document.getElementById("streak"),
  progressBar: document.querySelector(".progress-bar"),
  levelInfo: document.getElementById("level-info"),
  resultText: document.getElementById("result-text"),
  finalScore: document.getElementById("final-score")
};

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function pickDistractors(correct, pool, count) {
  const others = pool.filter(x => x.n !== correct.n);
  const shuffled = [...others].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function renderRound() {
  if (state.gameOver) return;

  const level = LEVELS[state.levelIndex];
  if (state.roundInLevel >= level.target && level.target !== Infinity) {
    advanceLevel();
    return;
  }

  const pool = level.pool;
  const current = pool[Math.floor(Math.random() * pool.length)];
  state.current = current;

  const correctNum = String(current.n);
  const distractors = pickDistractors(current, pool, 3);
  const options = [{ n: current.n, correct: true }, ...distractors.map(x => ({ n: x.n, correct: false }))];
  options.sort(() => 0.5 - Math.random());

  els.hindiWord.textContent = current.word;
  els.hindiTranslit.textContent = current.translit;
  els.levelInfo.innerHTML = "Level " + (state.levelIndex + 1) + ": numbers " + level.name;
  els.level.textContent = state.levelIndex + 1;
  els.score.textContent = state.score;
  els.streak.textContent = state.streak;

  updateProgress();

  els.choices.innerHTML = "";
  options.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.textContent = opt.n;
    btn.dataset.correct = opt.correct;
    btn.addEventListener("click", () => handleChoice(btn, opt));
    els.choices.appendChild(btn);
  });

  els.feedback.textContent = "";
  els.feedback.className = "feedback";
}

function updateProgress() {
  const level = LEVELS[state.levelIndex];
  const total = level.target === Infinity ? 1 : level.target;
  const pct = Math.min(100, Math.round((state.correctInLevel / total) * 100));
  els.progressBar.style.width = pct + "%";
}

function showFeedback(text, kind) {
  els.feedback.textContent = text;
  els.feedback.className = "feedback " + kind;
}

function handleChoice(btn, opt) {
  if (state.gameOver) return;

  const buttons = els.choices.querySelectorAll(".choice-btn");
  buttons.forEach(b => b.disabled = true);

  if (opt.correct) {
    state.score += 10 + state.streak * 2;
    state.streak += 1;
    state.correctInLevel += 1;
    state.roundInLevel += 1;
    btn.classList.add("correct");
    showFeedback("Correct! " + escapeHtml(state.current.word) + " = " + state.current.n, "correct");
  } else {
    state.streak = 0;
    state.roundInLevel += 1;
    btn.classList.add("wrong");
    showFeedback("Wrong. " + escapeHtml(state.current.word) + " = " + state.current.n, "wrong");
  }

  els.score.textContent = state.score;
  els.streak.textContent = state.streak;
  updateProgress();

  setTimeout(() => {
    if (state.levelIndex < LEVELS.length - 1 && state.correctInLevel >= LEVELS[state.levelIndex].target && LEVELS[state.levelIndex].target !== Infinity) {
      showLevelComplete();
    } else {
      renderRound();
    }
  }, 1100);
}

function showLevelComplete() {
  const level = LEVELS[state.levelIndex];
  if (state.levelIndex >= LEVELS.length - 1) {
    endGame();
    return;
  }

  els.gameBoard.style.display = "none";
  const card = document.createElement("div");
  card.className = "card";
  card.style.textAlign = "center";
  card.style.padding = "2.5rem var(--spacing)";
  card.innerHTML = "<h2>Level Complete!</h2><p>You mastered numbers " + level.name + "</p><button class='btn' id='next-level-btn'>Next Level</button>";
  els.gameBoard.parentNode.insertBefore(card, els.gameBoard.nextSibling);
  document.getElementById("next-level-btn").addEventListener("click", () => {
    card.remove();
    state.levelIndex += 1;
    state.correctInLevel = 0;
    state.roundInLevel = 0;
    els.gameBoard.style.display = "block";
    renderRound();
  });
}

function advanceLevel() {
  if (state.levelIndex >= LEVELS.length - 1) {
    endGame();
    return;
  }
  state.levelIndex += 1;
  state.correctInLevel = 0;
  state.roundInLevel = 0;
  renderRound();
}

function endGame() {
  state.gameOver = true;
  els.gameBoard.style.display = "none";
  els.endScreen.style.display = "block";
  els.finalScore.textContent = state.score;
}

function resetGame() {
  state = {
    levelIndex: 0,
    score: 0,
    streak: 0,
    correctInLevel: 0,
    roundInLevel: 0,
    current: null,
    gameOver: false
  };
  els.endScreen.style.display = "none";
  els.startScreen.style.display = "block";
}

els.startBtn.addEventListener("click", () => {
  els.startScreen.style.display = "none";
  els.gameBoard.style.display = "block";
  renderRound();
});

els.restartBtn.addEventListener("click", resetGame);
