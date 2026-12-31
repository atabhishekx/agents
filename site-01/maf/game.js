const VERBS = [
  { hindi: "खाना", translit: "khaana", meaning: "to eat" },
  { hindi: "पीना", translit: "peena", meaning: "to drink" },
  { hindi: "जाना", translit: "jaana", meaning: "to go" },
  { hindi: "आना", translit: "aana", meaning: "to come" },
  { hindi: "बोलना", translit: "bolna", meaning: "to speak" },
  { hindi: "सुनना", translit: "sunna", meaning: "to listen / hear" },
  { hindi: "देखना", translit: "dekhna", meaning: "to see / look" },
  { hindi: "पढ़ना", translit: "padhna", meaning: "to read / study" },
  { hindi: "लिखना", translit: "likhna", meaning: "to write" },
  { hindi: "सोना", translit: "sona", meaning: "to sleep" },
  { hindi: "उठना", translit: "uthna", meaning: "to get up / wake up" },
  { hindi: "बैठना", translit: "baithna", meaning: "to sit" },
  { hindi: "चलना", translit: "chalna", meaning: "to walk" },
  { hindi: "दौड़ना", translit: "daudna", meaning: "to run" },
  { hindi: "करना", translit: "karna", meaning: "to do / make" },
  { hindi: "होना", translit: "hona", meaning: "to be" },
  { hindi: "लena", translit: "lena", meaning: "to take" },
  { hindi: "देना", translit: "dena", meaning: "to give" },
  { hindi: "रहना", translit: "rehna", meaning: "to stay / live" },
  { hindi: "पहचानना", translit: "pehchaanna", meaning: "to recognize" }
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

  let verb;
  const available = VERBS.filter((_, i) => !state.used.includes(i));
  if (available.length === 0) {
    state.used = [];
    verb = VERBS[Math.floor(Math.random() * VERBS.length)];
    state.used = [VERBS.indexOf(verb)];
  } else {
    verb = available[Math.floor(Math.random() * available.length)];
    state.used.push(VERBS.indexOf(verb));
  }

  state.currentCorrect = verb.meaning;
  state.timerSeconds = level.timeLimit;

  els.phrase.textContent = verb.hindi;
  els.translit.textContent = verb.translit;
  els.progress.textContent = `Question ${state.questionIndex + 1} of ${level.questions}`;

  buildChoices(state.currentCorrect);
  updateHUD();
  startTimer();
}

function buildChoices(correctMeaning) {
  const level = LEVELS[state.levelIndex];
  const wrongMeanings = VERBS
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
    els.resultMessage.textContent = "Excellent! You've mastered these common Hindi verbs.";
  } else if (pct >= 50) {
    els.resultMessage.textContent = "Good progress — keep practicing those action words!";
  } else {
    els.resultMessage.textContent = "Keep trying! kriya means verb — you'll get there.";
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
