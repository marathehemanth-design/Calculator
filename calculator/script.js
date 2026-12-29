const MAX_DIGITS = 15;
const SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history");

// What the calculator remembers between button presses.
let current = "0"; // the number on the display
let previous = null; // the first number of the calculation
let operator = null; // + - * or /
let startNew = false; // true when the next digit begins a new number
let history = ""; // the small line above the number

function calculate(a, b, op) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  return a / b;
}

// Rounding hides tiny decimal errors, so 0.1 + 0.2 shows 0.3.
function format(number) {
  return String(Number(number.toPrecision(12)));
}

function render() {
  currentEl.textContent = current;
  currentEl.classList.toggle("long", current.length > 12);
  historyEl.textContent = history;
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  startNew = false;
  history = "";
}

function showError(message) {
  clearAll();
  current = message;
  startNew = true;
}

function hasError() {
  return Number.isNaN(Number(current));
}

// Begin a fresh number after an operator, a result or an error.
function beginNumber() {
  current = "0";
  startNew = false;
  if (operator === null) history = "";
}

function inputDigit(digit) {
  if (startNew) beginNumber();
  if (current.replace(/\D/g, "").length >= MAX_DIGITS) return;
  current = current === "0" ? digit : current + digit;
}

function inputDecimal() {
  if (startNew) beginNumber();
  if (!current.includes(".")) current += ".";
}

function deleteLast() {
  if (startNew) return;
  current = current.length > 1 ? current.slice(0, -1) : "0";
}

function percent() {
  if (hasError()) return;
  current = format(Number(current) / 100);
  startNew = true;
}

// Works out previous (operator) current. Returns false if it can't.
function solve() {
  const result = calculate(previous, Number(current), operator);
  if (!Number.isFinite(result)) {
    showError(Number(current) === 0 ? "Can't divide by 0" : "Number too big");
    return false;
  }
  current = format(result);
  return true;
}

let operatorJustPressed = false;

function chooseOperator(op) {
  if (hasError()) return;
  // Pressing two operators in a row just swaps the operator.
  if (operator !== null && !operatorJustPressed && !solve()) return;
  previous = Number(current);
  operator = op;
  startNew = true;
  history = `${format(previous)} ${SYMBOLS[op]}`;
}

function equals() {
  if (operator === null || hasError()) return;
  const line = `${format(previous)} ${SYMBOLS[operator]} ${format(Number(current))} =`;
  if (!solve()) return;
  previous = null;
  operator = null;
  startNew = true;
  history = line;
}

const ACTIONS = {
  clear: clearAll,
  delete: deleteLast,
  percent,
  decimal: inputDecimal,
  equals,
};

function press({ digit, operator: op, action }) {
  if (digit !== undefined) inputDigit(digit);
  else if (op !== undefined) chooseOperator(op);
  else if (action !== undefined) ACTIONS[action]();
  else return;
  operatorJustPressed = op !== undefined;
  render();
}

document.querySelector(".keys").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) press(button.dataset);
});

const KEY_ACTIONS = {
  Enter: "equals",
  "=": "equals",
  Backspace: "delete",
  Escape: "clear",
  "%": "percent",
  ".": "decimal",
};

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^[0-9]$/.test(event.key)) press({ digit: event.key });
  else if (event.key in SYMBOLS) press({ operator: event.key });
  else if (event.key in KEY_ACTIONS) press({ action: KEY_ACTIONS[event.key] });
  else return;
  // Stops Enter from also clicking a focused button, and / from opening search.
  event.preventDefault();
});

render();
