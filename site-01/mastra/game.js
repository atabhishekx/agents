/* Desi Bites — Hindi Food & Drink game.
   Pure vanilla JS, no dependencies, runs from file://. */

const WORDS = [
  { hindi: "पानी", english: "water", hint: "pānī" },
  { hindi: "चाय", english: "tea", hint: "chāy" },
  { hindi: "दूध", english: "milk", hint: "dūdh" },
  { hindi: "रोटी", english: "bread", hint: "roṭī" },
  { hindi: "दाल", english: "lentils", hint: "dāl" },
  { hindi: "चावल", english: "rice", hint: "cāvāl" },
  { hindi: "सब्जी", english: "vegetables", hint: "sabzī" },
  { hindi: "फल", english: "fruit", hint: "phal" },
  { hindi: "मिठाई", english: "sweets", hint: "miṭhāī" },
  { hindi: "नमक", english: "salt", hint: "namak" },
  { hindi: "चीनी", english: "sugar", hint: "cīnī" },
  { hindi: "आम", english: "mango", hint: "ām" },
  { hindi: "केला", english: "banana", hint: "keḷā" },
  { hindi: "आलू", english: "potato", hint: "ālū" },
  { hindi: "पनीर", english: "paneer / cheese", hint: "panīr" }
];

const LEVELS = [
  { name: "Street Stall", questions: 5, options: 2, seconds: 12 },
  { name: "Tea Stall", questions: 6, options: 3, seconds: 10 },
  { name: "Dhaba", questions: 7, options: 4, seconds: 9 },
  { name: "Feast", questions: 8, options: 4, seconds: 8 }
];

// ---------- state ----------
let levelIdx = 0;
let qIdx = 0;
let score = 0;
let streak = 0;
let timeLeft = 0;
let timerId = null;
let currentAnswer = null;
let gameActive = false;
let usedWords = [];

// ---------- elements ----------
const screens = {
  start: document.getElementById("start-screen"),
  game: document.getElementById("game-screen"),
  end: document.getElementById("end-screen")
};
const levelDisplay = document.getElementById("level-display");
const levelName = document.getElementById("level-name");
const scoreDisplay = document.getElementById("score-display");
const streakDisplay = document.getElementById("streak-display");
const timerDisplay = document.getElementById("timer-display");
const orderEl = document.getElementById("order");
const optionsEl = document.getElementById("options");
const feedbackEl = document.getElementById("feedback");
const nextBtn = document.getElementById("next-btn");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const backBtn = document.getElementById("back-btn");
const endTitle = document.getElementById("end-title");
const endMessage = document.getElementById("end-message");
const finalScore = document.getElementById("final-score");

// ---------- start ----------
startBtn.addEventListener("click", () => {
  levelIdx = 0;
  qIdx = 0;
  score = 0;
  streak = 0;
  usedWords = [];
  updateHUD();
  showScreen("game");
  loadQuestion();
});

restartBtn.addEventListener("click", () => {
  levelIdx = 0;
  qIdx = 0;
  score = 0;
  streak = 0;
  usedWords = [];
  updateHUD();
  showScreen("game");
  loadQuestion();
});

backBtn.addEventListener("click", () => {
  showScreen("start");
});

nextBtn.addEventListener("click", () => {
  nextQuestion();
});

// ---------- screen management ----------
function showScreen(name) {
  Object.values(screens).forEach(s => s.hidden = true);
  screens[name].hidden = false;
}

function updateHUD() {
  const level = LEVELS[levelIdx];
  levelDisplay.textContent = levelIdx + 1;
  levelName.textContent = level.name;
  scoreDisplay.textContent = score;
  streakDisplay.textContent = streak;
  timerDisplay.textContent = timeLeft;
}

// ---------- timer ----------
function startTimer() {
  stopTimer();
  timeLeft = LEVELS[levelIdx].seconds;
  timerDisplay.textContent = timeLeft;
  timerId = setInterval(() => {
    timeLeft--;
    timerDisplay.textContent = timeLeft;
    if (timeLeft <= 0) {
      stopTimer();
      handleTimeout();
    }
  }, 1000);
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

function handleTimeout() {
  if (!gameActive) return;
  gameActive = false;
  showFeedback("Time's up!", "wrong", `It was ${currentAnswer.hindi}.`);
  disableOptions();
  nextBtn.hidden = false;
}

// ---------- question ----------
function loadQuestion() {
  stopTimer();
  nextBtn.hidden = true;
  feedbackEl.innerHTML = "";
  optionsEl.innerHTML = "";
  orderEl.textContent = "";
  gameActive = false;

  const level = LEVELS[levelIdx];

  // pick a word not yet used in this session, cycling when exhausted
  const available = WORDS.filter(w => !usedWords.includes(w.hindi));
  let pool = available.length ? available : WORDS.slice();
  if (!available.length) usedWords = [];

  const target = pool[Math.floor(Math.random() * pool.length)];
  usedWords.push(target.hindi);
  currentAnswer = target;

  // build options: correct + distractors
  const correct = target.hindi;
  const distractors = WORDS
    .filter(w => w.hindi !== correct)
    .sort(() => 0.5 - Math.random())
    .slice(0, level.options - 1)
    .map(w => w.hindi);

  const options = [correct, ...distractors].sort(() => 0.5 - Math.random());

  orderEl.textContent = `${target.english}?`;

  options.forEach(hindi => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.textContent = hindi;
    btn.addEventListener("click", () => handleAnswer(btn, hindi === correct));
    optionsEl.appendChild(btn);
  });

  gameActive = true;
  startTimer();
}

function disableOptions() {
  [...optionsEl.children].forEach(b => b.disabled = true);
}

function enableOptions() {
  [...optionsEl.children].forEach(b => b.disabled = false);
}

function handleAnswer(btn, isCorrect) {
  if (!gameActive) return;
  stopTimer();
  gameActive = false;
  disableOptions();

  if (isCorrect) {
    score += 10;
    streak++;
    btn.classList.add("correct");
    showFeedback("Right!", "correct", `You served ${currentAnswer.hindi}.`);
  } else {
    streak = 0;
    btn.classList.add("wrong");
    [...optionsEl.children].forEach(b => {
      if (b.textContent === currentAnswer.hindi) b.classList.add("correct");
    });
    showFeedback("Not quite.", "wrong", `It was ${currentAnswer.hindi}.`);
  }

  updateHUD();
  nextBtn.hidden = false;

  // advance level if this shift is done
  qIdx++;
  if (qIdx >= LEVELS[levelIdx].questions) {
    setTimeout(() => {
      levelIdx++;
      qIdx = 0;
      usedWords = [];
      if (levelIdx >= LEVELS.length) {
        endGame();
      } else {
        updateHUD();
        loadQuestion();
      }
    }, 1400);
  }
}

function nextQuestion() {
  if (qIdx >= LEVELS[levelIdx].questions) {
    levelIdx++;
    qIdx = 0;
    usedWords = [];
    if (levelIdx >= LEVELS.length) {
      endGame();
      return;
    }
    updateHUD();
  }
  loadQuestion();
}

function showFeedback(text, kind, detail) {
  feedbackEl.innerHTML = `
    <span class="${kind}">${text}</span>
    ${detail ? `<br><span style="color:var(--text-muted); font-size:0.95rem;">${detail}</span>` : ""}
  `;
}

function endGame() {
  stopTimer();
  showScreen("end");
  finalScore.textContent = score;
  const pct = Math.round((score / (LEVELS.reduce((s, l) => s + l.questions, 0) * 10)) * 100);
  if (pct >= 80) {
    endTitle.textContent = "Feast Master!";
    endMessage.textContent = "Your stall is the talk of the town. You know your Hindi food and drink!";
  } else if (pct >= 50) {
    endTitle.textContent = "Decent Shift";
    endMessage.textContent = "Not bad. Serve a few more and you'll know the menu by heart.";
  } else {
    endTitle.textContent = "Stall Closed";
    endMessage.textContent = "Keep practicing — every great cook starts somewhere.";
  }
}
