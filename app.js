const FOCUS_DURATION = 25 * 60;
const BREAK_DURATION = 5 * 60;

const timerDisplay = document.querySelector("#timer-display");
const modeLabel = document.querySelector("#mode-label");
const startPauseButton = document.querySelector("#start-pause");
const resetButton = document.querySelector("#reset");
const sessionCountDisplay = document.querySelector("#session-count");

let mode = "focus";
let remainingSeconds = FOCUS_DURATION;
let completedSessions = 0;
let isRunning = false;
let intervalId = null;
let endTime = null;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function render() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  timerDisplay.textContent = formatTime(remainingSeconds);
  timerDisplay.setAttribute(
    "aria-label",
    `${minutes} ${minutes === 1 ? "minute" : "minutes"} ${seconds} ${
      seconds === 1 ? "second" : "seconds"
    } remaining`
  );

  modeLabel.textContent = mode === "focus" ? "Focus" : "Break";
  sessionCountDisplay.textContent = String(completedSessions);
  startPauseButton.textContent = isRunning ? "Pause" : "Start";

  document.title = `${formatTime(remainingSeconds)} · ${
    mode === "focus" ? "Focus" : "Break"
  } · Pomodoro Timer`;
}

function switchMode() {
  if (mode === "focus") {
    completedSessions += 1;
    mode = "break";
    remainingSeconds = BREAK_DURATION;
  } else {
    mode = "focus";
    remainingSeconds = FOCUS_DURATION;
  }

  render();
}

function updateTimer() {
  remainingSeconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

  if (remainingSeconds === 0) {
    switchMode();
    endTime = Date.now() + remainingSeconds * 1000;
    // Start the next interval from the newly selected mode's full duration.
    remainingSeconds = mode === "focus" ? FOCUS_DURATION : BREAK_DURATION;
    endTime = Date.now() + remainingSeconds * 1000;
  }

  render();
}

function startTimer() {
  if (isRunning) {
    return;
  }

  isRunning = true;
  endTime = Date.now() + remainingSeconds * 1000;
  intervalId = window.setInterval(updateTimer, 250);
  render();
}

function pauseTimer() {
  if (!isRunning) {
    return;
  }

  remainingSeconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  window.clearInterval(intervalId);
  intervalId = null;
  endTime = null;
  isRunning = false;
  render();
}

function resetTimer() {
  window.clearInterval(intervalId);
  intervalId = null;
  endTime = null;
  isRunning = false;
  mode = "focus";
  remainingSeconds = FOCUS_DURATION;
  render();
}

startPauseButton.addEventListener("click", () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

resetButton.addEventListener("click", resetTimer);

render();
