const WORK_MINUTES = 25;
const BREAK_MINUTES = 5;
const CIRCUMFERENCE = 2 * Math.PI * 120; // 753.98

const minuteEl = document.getElementById('minutes');
const secondEl = document.getElementById('seconds');
const startBtn = document.getElementById('btn-start');
const resetBtn = document.getElementById('btn-reset');
const badgeEl = document.getElementById('session-badge');
const messageEl = document.getElementById('app-message');
const countEl = document.getElementById('count-display');
const ringEl = document.getElementById('ring-progress');
const container = document.querySelector('.app-container');

let timerState = 'idle'; // 'idle' | 'running' | 'paused'
let isBreak = false;
let timeLeft = WORK_MINUTES * 60;
let totalDuration = WORK_MINUTES * 60;
let interval = null;
let pomodoroCount = parseInt(localStorage.getItem('pomodoroCount') || '0');

const MESSAGES = {
  idle:         'Meow to begin 🐱',
  running:      'Stay focused! You got this 💪',
  paused:       'Paused — take a breath 😌',
  breakIdle:    'Break time! Rest up 🐾',
  breakRunning: 'Relax, you earned it 😸',
  breakPaused:  'Break paused 😴',
};

const playBell = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.35].forEach(delay => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime + delay);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + delay + 1.5);
      gain.gain.setValueAtTime(0.4, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 2);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 2.1);
    });
  } catch (e) {
    // AudioContext not available — skip sound
  }
};

const updateDisplay = () => {
  const m = String(Math.floor(timeLeft / 60));
  const s = String(timeLeft % 60).padStart(2, '0');
  minuteEl.textContent = m;
  secondEl.textContent = s;
  document.title = `${m}:${s} — ${isBreak ? 'Break' : 'Work'}`;
  ringEl.style.strokeDashoffset = CIRCUMFERENCE * (1 - timeLeft / totalDuration);
};

const updateUI = () => {
  if (timerState === 'running') {
    startBtn.textContent = '⏸ Pause';
  } else if (timerState === 'paused') {
    startBtn.textContent = '▶ Resume';
  } else {
    startBtn.textContent = isBreak ? '🐾 Start Break' : '🐾 Start';
  }

  container.classList.toggle('break-mode', isBreak);
  badgeEl.textContent = isBreak ? 'BREAK' : 'WORK';
  countEl.textContent = `🍅 × ${pomodoroCount}`;

  const msgKey = isBreak
    ? (timerState === 'running' ? 'breakRunning' : timerState === 'paused' ? 'breakPaused' : 'breakIdle')
    : timerState;
  messageEl.textContent = MESSAGES[msgKey] ?? '';
};

const tick = () => {
  timeLeft--;
  updateDisplay();

  if (timeLeft <= 0) {
    clearInterval(interval);
    interval = null;
    playBell();

    if (!isBreak) {
      pomodoroCount++;
      localStorage.setItem('pomodoroCount', pomodoroCount);
    }

    isBreak = !isBreak;
    timeLeft = (isBreak ? BREAK_MINUTES : WORK_MINUTES) * 60;
    totalDuration = timeLeft;
    timerState = 'idle';

    updateDisplay();
    updateUI();
  }
};

const handleStart = () => {
  if (timerState === 'running') {
    clearInterval(interval);
    interval = null;
    timerState = 'paused';
  } else {
    timerState = 'running';
    interval = setInterval(tick, 1000);
  }
  updateUI();
};

const handleReset = () => {
  clearInterval(interval);
  interval = null;
  timerState = 'idle';
  isBreak = false;
  timeLeft = WORK_MINUTES * 60;
  totalDuration = WORK_MINUTES * 60;
  updateDisplay();
  updateUI();
};

document.addEventListener('keydown', e => {
  if (e.target !== document.body) return;
  if (e.code === 'Space') { e.preventDefault(); handleStart(); }
  if (e.code === 'KeyR')  { handleReset(); }
});

startBtn.addEventListener('click', handleStart);
resetBtn.addEventListener('click', handleReset);

updateDisplay();
updateUI();
