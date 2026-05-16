const storage = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
};

const state = {
  todos: storage.get("toolbox.todos", []),
  notes: storage.get("toolbox.notes", []),
  timerSeconds: 25 * 60,
  timerId: null,
};

const $ = (selector) => document.querySelector(selector);
const todayDate = $("#todayDate");
const taskCount = $("#taskCount");
const noteCount = $("#noteCount");
const todoForm = $("#todoForm");
const todoInput = $("#todoInput");
const todoList = $("#todoList");
const clearDone = $("#clearDone");
const timerDisplay = $("#timerDisplay");
const focusMinutes = $("#focusMinutes");
const noteInput = $("#noteInput");
const notesList = $("#notesList");
const saveNote = $("#saveNote");
const convertValue = $("#convertValue");
const convertFrom = $("#convertFrom");
const convertTo = $("#convertTo");
const convertResult = $("#convertResult");
const passwordLength = $("#passwordLength");
const passwordLengthText = $("#passwordLengthText");
const passwordResult = $("#passwordResult");

const unitsToMeter = {
  m: 1,
  cm: 0.01,
  km: 1000,
  in: 0.0254,
  ft: 0.3048,
};

const unitLabels = {
  m: "m",
  cm: "cm",
  km: "km",
  in: "in",
  ft: "ft",
};

function updateOverview() {
  const formatter = new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    weekday: "short",
  });
  todayDate.textContent = formatter.format(new Date());
  taskCount.textContent = state.todos.filter((todo) => !todo.done).length;
  noteCount.textContent = state.notes.length;
  $("#year").textContent = new Date().getFullYear();
}

function renderTodos() {
  todoList.innerHTML = "";

  if (state.todos.length === 0) {
    todoList.innerHTML = '<li class="note-item">还没有待办，先写下一件最重要的小事吧。</li>';
    updateOverview();
    return;
  }

  state.todos.forEach((todo) => {
    const item = document.createElement("li");
    item.className = todo.done ? "done" : "";
    item.innerHTML = `
      <label>
        <input type="checkbox" ${todo.done ? "checked" : ""} aria-label="切换任务状态" />
        <span></span>
      </label>
      <button class="delete-button" type="button" aria-label="删除任务">删除</button>
    `;
    item.querySelector("span").textContent = todo.text;
    item.querySelector("input").addEventListener("change", () => toggleTodo(todo.id));
    item.querySelector("button").addEventListener("click", () => deleteTodo(todo.id));
    todoList.append(item);
  });

  updateOverview();
}

function saveTodos() {
  storage.set("toolbox.todos", state.todos);
  renderTodos();
}

function toggleTodo(id) {
  state.todos = state.todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo));
  saveTodos();
}

function deleteTodo(id) {
  state.todos = state.todos.filter((todo) => todo.id !== id);
  saveTodos();
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();

  if (!text) return;

  state.todos.unshift({ id: crypto.randomUUID(), text, done: false });
  todoInput.value = "";
  saveTodos();
});

clearDone.addEventListener("click", () => {
  state.todos = state.todos.filter((todo) => !todo.done);
  saveTodos();
});

function formatSeconds(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function updateTimer() {
  timerDisplay.textContent = formatSeconds(state.timerSeconds);
}

function setTimerFromInput() {
  state.timerSeconds = Math.max(1, Number(focusMinutes.value || 25)) * 60;
  updateTimer();
}

$("#startTimer").addEventListener("click", () => {
  if (state.timerId) return;

  state.timerId = setInterval(() => {
    if (state.timerSeconds <= 1) {
      clearInterval(state.timerId);
      state.timerId = null;
      state.timerSeconds = 0;
      updateTimer();
      document.title = "专注完成！";
      return;
    }

    state.timerSeconds -= 1;
    updateTimer();
  }, 1000);
});

$("#pauseTimer").addEventListener("click", () => {
  clearInterval(state.timerId);
  state.timerId = null;
});

$("#resetTimer").addEventListener("click", () => {
  clearInterval(state.timerId);
  state.timerId = null;
  document.title = "小宇宙工具箱";
  setTimerFromInput();
});

focusMinutes.addEventListener("change", setTimerFromInput);

function renderNotes() {
  notesList.innerHTML = "";

  state.notes.slice(0, 5).forEach((note) => {
    const item = document.createElement("article");
    item.className = "note-item";
    item.textContent = note.text;

    const time = document.createElement("small");
    time.textContent = new Intl.DateTimeFormat("zh-CN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(note.createdAt));
    item.append(time);
    notesList.append(item);
  });

  updateOverview();
}

saveNote.addEventListener("click", () => {
  const text = noteInput.value.trim();

  if (!text) return;

  state.notes.unshift({ id: crypto.randomUUID(), text, createdAt: Date.now() });
  state.notes = state.notes.slice(0, 12);
  storage.set("toolbox.notes", state.notes);
  noteInput.value = "";
  renderNotes();
});

function updateConversion() {
  const value = Number(convertValue.value || 0);
  const meters = value * unitsToMeter[convertFrom.value];
  const converted = meters / unitsToMeter[convertTo.value];
  convertResult.textContent = `${Number(converted.toFixed(4))} ${unitLabels[convertTo.value]}`;
}

[convertValue, convertFrom, convertTo].forEach((element) => {
  element.addEventListener("input", updateConversion);
});

function generatePassword() {
  const length = Number(passwordLength.value);
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+=?";
  const randomValues = new Uint32Array(length);
  crypto.getRandomValues(randomValues);
  passwordResult.textContent = Array.from(randomValues, (value) => chars[value % chars.length]).join("");
}

passwordLength.addEventListener("input", () => {
  passwordLengthText.textContent = passwordLength.value;
});

$("#generatePassword").addEventListener("click", generatePassword);

setTimerFromInput();
renderTodos();
renderNotes();
updateConversion();
updateOverview();
