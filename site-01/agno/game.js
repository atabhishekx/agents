const COLOURS = [
  { hindi: "लाल", name: "Red", hex: "#dc2626" },
  { hindi: "नीला", name: "Blue", hex: "#2563eb" },
  { hindi: "हरा", name: "Green", hex: "#16a34a" },
  { hindi: "पीला", name: "Yellow", hex: "#ca8a04" },
  { hindi: "काला", name: "Black", hex: "#0f172a" },
  { hindi: "सफेद", name: "White", hex: "#f8fafc" },
  { hindi: "भूरा", name: "Brown", hex: "#92400e" },
  { hindi: "बैंगनी", name: "Purple", hex: "#7e22ce" },
  { hindi: "गुलाबी", name: "Pink", hex: "#db2777" },
  { hindi: "नारंगी", name: "Orange", hex: "#ea580c" },
];

let score = 0;
let level = 1;
let streak = 0;
let correctAnswers = 0;
let current = null;
let locked = false;

const els = {
  hindiWord: document.getElementById('hindi-word'),
  options: document.getElementById('options'),
  feedback: document.getElementById('feedback'),
  score: document.getElementById('score'),
  level: document.getElementById('level'),
  streak: document.getElementById('streak'),
  nextBtn: document.getElementById('next-btn'),
};

function optionCount() {
  return Math.min(2 + (level - 1), 6);
}

function textContrast(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.55 ? '#0b1021' : '#ffffff';
}

function renderRound() {
  current = COLOURS[Math.floor(Math.random() * COLOURS.length)];
  els.hindiWord.textContent = current.hindi;

  const pool = COLOURS.slice();
  const options = [current];
  while (options.length < optionCount()) {
    options.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  options.sort(() => Math.random() - 0.5);

  els.options.innerHTML = '';
  els.feedback.textContent = '';
  els.feedback.className = '';
  els.nextBtn.style.display = 'none';
  locked = false;

  options.forEach((c) => {
    const btn = document.createElement('button');
    btn.className = 'option';
    btn.style.background = c.hex;
    btn.style.color = textContrast(c.hex);

    const swatch = document.createElement('div');
    swatch.className = 'swatch';
    swatch.style.background = c.hex;

    const label = document.createElement('div');
    label.textContent = c.name;

    btn.appendChild(swatch);
    btn.appendChild(label);
    btn.addEventListener('click', () => answer(c, btn));
    els.options.appendChild(btn);
  });
}

function answer(choice, btn) {
  if (locked) return;
  locked = true;

  const isCorrect = choice.hindi === current.hindi;
  const buttons = Array.from(els.options.children);

  buttons.forEach((b) => {
    const label = b.children[1].textContent;
    const c = COLOURS.find((x) => x.name === label);
    if (c.hindi === current.hindi) {
      b.classList.add('correct');
    }
  });

  if (!isCorrect) {
    btn.classList.add('wrong');
  }

  if (isCorrect) {
    score += 10 * level;
    streak += 1;
    correctAnswers += 1;
    level = Math.floor(correctAnswers / 5) + 1;
    els.feedback.textContent = `Correct! “${current.hindi}” means ${current.name}.`;
    els.feedback.className = 'correct';
  } else {
    streak = 0;
    els.feedback.textContent = `Not quite. “${current.hindi}” is ${current.name}.`;
    els.feedback.className = 'wrong';
  }

  updateHud();
  els.nextBtn.style.display = 'inline-flex';
}

els.nextBtn.addEventListener('click', renderRound);

function updateHud() {
  els.score.textContent = score;
  els.level.textContent = level;
  els.streak.textContent = streak;
}

renderRound();
updateHud();