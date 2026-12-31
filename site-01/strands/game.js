const GREETINGS = [
  { hindi: "नमस्ते", translit: "namaste", meaning: "Hello / greetings (respectful)" },
  { hindi: "सुप्रभात", translit: "suprabhaat", meaning: "Good morning" },
  { hindi: "शुभ रात्रि", translit: "shubh raatri", meaning: "Good night" },
  { hindi: "अलविदा", translit: "alvidaa", meaning: "Goodbye / farewell" },
  { hindi: "आपका स्वागत है", translit: "aapka swagat hai", meaning: "You are welcome" },
  { hindi: "धन्यवाद", translit: "dhanyavaad", meaning: "Thank you" },
  { hindi: "कैसे हैं आप?", translit: "kaise hain aap?", meaning: "How are you?" },
  { hindi: "मैं ठीक हूँ", translit: "main theek hoon", meaning: "I am fine" },
  { hindi: "मिलकर खुशी हुई", translit: "milkar khushi hui", meaning: "Nice to meet you" },
  { hindi: "फिर मिलेंगे", translit: "phir milenge", meaning: "See you again" }
];

const LEVELS = [
  { questions: 3, timeLimit: 10, choices: 3 },
  { questions: 4, timeLimit: 9,  choices: 3 },
  { questions: 5, timeLimit: 8,  choices: 4 },
  { questions: 6, timeLimit: 7,  choices: 4 },
  { questions: 7, timeLimit: 6,  choices: 5 }
];

let state = {
  levelIndex: 0,
  questionIndex: 0,
  score: 0,
  streak: 0,
  used: [],
  currentCorrect: null,
  timerSeconds: 0,
  timerId: null,
  gameOver: false
};

const els = {
  startScreen: document.getElementById("start-screen"),
  gameScreen: document.getElementById("game-screen"),
  resultScreen: document.getElementById("result-screen"),
  score: document.getElementById("score"),
  level: document.getElementById("level"),
  streak: document.getElementById("streak"),
  timer: document.getElementById("timer"),
  progress: document.getElementById("progress"),
  feedback: document.getElementById("feedback"),
  phrase: document.getElementById("phrase"),
  translit: document.getElementById("translit"),
  choices: document.getElementById("choices"),
  nextBtn: document.getElementById("next-btn"),
  resultTitle: document.getElementById("result-title"),
  resultMessage: document.getElementById("result-message"),
  finalScore: document.getElementById("final-score")
};

document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("next-btn").addEventListener("click", nextQuestion);
document.getElementById("restart-btn").addEventListener("click", startGame);

function startGame() {
  state = {
    levelIndex: 0,
    questionIndex: 0,
    score: 0,
    streak: 0,
    used: [],
    currentCorrect: null,
    timerSeconds: 0,
    timerId: null,
    gameOver: false
  };
  els.startScreen.hidden = true;
  els.gameScreen.hidden = false;
  els.resultScreen.hidden = true;
  updateHUD();
  nextQuestion();
}

function nextQuestion() {
  stopTimer();
  els.feedback.textContent = "";
  els.feedback.className = "feedback";
  els.nextBtn.hidden = true;
  els.choices.innerHTML = "";
  setChoiceButtonsEnabled(true);

  const level = LEVELS[state.levelIndex];

  if (state.questionIndex >= level.questions) {
    finishLevel();
    return;
  }

  let phrase;
  const available = GREETINGS.filter((_, i) => !state.used.includes(i));
  if (available.length === 0) {
    state.used = [];
    phrase = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
    state.used = [GREETINGS.indexOf(phrase)];
  } else {
    phrase = available[Math.floor(Math.random() * available.length)];
    state.used.push(GREETINGS.indexOf(phrase));
  }

  state.currentCorrect = phrase.meaning;
  state.timerSeconds = level.timeLimit;

  els.phrase.textContent = phrase.hindi;
  els.translit.textContent = phrase.translit;
  els.progress.textContent = `Question ${state.questionIndex + 1} of ${level.questions}`;

  buildChoices(state.currentCorrect);
  updateHUD();
  startTimer();
}

function buildChoices(correctMeaning) {
  const level = LEVELS[state.levelIndex];
  const wrongMeanings = GREETINGS
    .filter(p => p.meaning !== correctMeaning)
    .map(p => p.meaning);
  const distractors = shuffle([...wrongMeanings]).slice(0, level.choices - 1);
  const options = shuffle([correctMeaning, ...distractors]);

  els.choices.innerHTML = "";
  options.forEach(meaning => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.textContent = meaning;
    btn.dataset.meaning = meaning;
    btn.addEventListener("click", () => handleAnswer(btn, meaning === state.currentCorrect));
    els.choices.appendChild(btn);
  });
}

function handleAnswer(btn, correct) {
  if (state.gameOver) return;
  state.gameOver = true;
  stopTimer();
  setChoiceButtonsEnabled(false);

  const buttons = els.choices.querySelectorAll(".choice-btn");
  buttons.forEach(b => {
    if (b.dataset.meaning === state.currentCorrect) {
      b.classList.add("correct");
    }
  });

  if (correct) {
    btn.classList.add("correct");
    state.score += 10 + state.streak * 2;
    state.streak += 1;
    els.feedback.textContent = "Correct! Shabash — well done.";
    els.feedback.className = "feedback correct";
  } else {
    btn.classList.add("wrong");
    state.streak = 0;
    els.feedback.textContent = `Not quite — "${state.currentCorrect}".`;
    els.feedback.className = "feedback wrong";
  }

  state.questionIndex += 1;
  updateHUD();
  els.nextBtn.hidden = false;
}

function finishLevel() {
  stopTimer();
  els.gameScreen.hidden = true;
  els.resultScreen.hidden = false;

  const totalQuestions = LEVELS.reduce((sum, l) => sum + l.questions, 0);
  const maxPossible = totalQuestions * 20;
  const pct = maxPossible === 0 ? 0 : Math.round((state.score / maxPossible) * 100);

  els.resultTitle.textContent = "All Levels Complete!";
  if (pct >= 80) {
    els.resultMessage.textContent = "Excellent! You've mastered these Hindi greetings.";
  } else if (pct >= 50) {
    els.resultMessage.textContent = "Good progress — keep practicing those greetings!";
  } else {
    els.resultMessage.textContent = "Keep trying! Namaste means hello — you'll get there.";
  }
  els.finalScore.textContent = `Final Score: ${state.score}`;
}

function startTimer() {
  els.timer.textContent = `⏱ ${state.timerSeconds}s`;
  state.timerId = setInterval(() => {
    state.timerSeconds -= 1;
    els.timer.textContent = `⏱ ${state.timerSeconds}s`;
    if (state.timerSeconds <= 0) {
      handleTimeUp();
    }
  }, 1000);
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function handleTimeUp() {
  if (state.gameOver) return;
  state.gameOver = true;
  setChoiceButtonsEnabled(false);

  const buttons = els.choices.querySelectorAll(".choice-btn");
  buttons.forEach(b => {
    if (b.dataset.meaning === state.currentCorrect) {
      b.classList.add("correct");
    }
  });

  state.streak = 0;
  els.feedback.textContent = "Time's up!";
  els.feedback.className = "feedback wrong";
  state.questionIndex += 1;
  updateHUD();
  els.nextBtn.hidden = false;
}

function setChoiceButtonsEnabled(enabled) {
  els.choices.querySelectorAll(".choice-btn").forEach(b => {
    b.disabled = !enabled;
  });
}

function updateHUD() {
  els.score.textContent = state.score;
  els.level.textContent = state.levelIndex + 1;
  els.streak.textContent = state.streak;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
