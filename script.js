 // @ts-nocheck
// State Kalkulator
let expr = '';
let lastAns = 0;
let memory = 0;
let isDegree = true;
let isSecond = false;
let justCalculated = false;
let history = [];

// Palet Warna Neon untuk Efek Klik
const neonPalette = [
  '#00f5d4',
  '#ff007f',
  '#8b5cf6',
  '#f59e0b',
  '#3b82f6',
  '#10b981',
  '#ec4899'
];

const exprEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const calcPanel = document.getElementById('calcPanel');
const degBadge = document.getElementById('degBadge');
const memIndicator = document.getElementById('memIndicator');
const historyList = document.getElementById('historyList');

// Memicu efek warna-warni (Glow + Ripple + Percikan) saat tombol ditekan
function triggerColorEffect(btn, clientX, clientY) {
  const color1 = neonPalette[Math.floor(Math.random() * neonPalette.length)];
  const color2 = neonPalette[Math.floor(Math.random() * neonPalette.length)];

  document.documentElement.style.setProperty('--accent-glow', color1);
  calcPanel.style.borderColor = color1;
  calcPanel.style.boxShadow = `0 0 38px -6px ${color1}, 0 20px 45px rgba(0,0,0,0.65)`;

  if (!btn) return;

  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement('span');
  const size = Math.max(rect.width, rect.height);
  const x = (clientX ? clientX - rect.left : rect.width / 2) - size / 2;
  const y = (clientY ? clientY - rect.top : rect.height / 2) - size / 2;

  ripple.className = 'ripple';
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  ripple.style.background = `radial-gradient(circle, ${color1}, ${color2})`;

  btn.style.boxShadow = `0 0 18px ${color1}`;
  setTimeout(() => { btn.style.boxShadow = ''; }, 300);

  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);

  const originX = clientX || rect.left + rect.width / 2;
  const originY = clientY || rect.top + rect.height / 2;

  for (let i = 0; i < 8; i++) {
    const spark = document.createElement('div');
    spark.className = 'sparkle';
    const sparkColor = neonPalette[Math.floor(Math.random() * neonPalette.length)];
    spark.style.backgroundColor = sparkColor;
    spark.style.boxShadow = `0 0 8px ${sparkColor}`;
    spark.style.left = `${originX}px`;
    spark.style.top = `${originY}px`;

    const angle = (Math.PI * 2 * i) / 8 + (Math.random() * 0.5);
    const distance = 28 + Math.random() * 35;
    spark.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
    spark.style.setProperty('--ty', `${Math.sin(angle) * distance}px`);

    document.body.appendChild(spark);
    setTimeout(() => spark.remove(), 650);
  }
}

document.querySelectorAll('button.key').forEach(btn => {
  btn.addEventListener('click', (e) => {
    triggerColorEffect(btn, e.clientX, e.clientY);
  });
});

function updateDisplay() {
  exprEl.textContent = expr || ' ';
}

function toggleAngleMode() {
  isDegree = !isDegree;
  degBadge.textContent = isDegree ? 'DEG' : 'RAD';
  degBadge.classList.toggle('active', isDegree);
}

function toggleSecond() {
  isSecond = !isSecond;
  document.getElementById('btn2nd').classList.toggle('toggle-active', isSecond);
  document.querySelectorAll('[data-primary]').forEach(btn => {
    btn.textContent = isSecond ? btn.dataset.second : btn.dataset.primary;
  });
}

function insertToken(token) {
  if (justCalculated) {
    if (['+', '-', '×', '÷', '^', '%', '!'].includes(token)) {
      expr = String(lastAns);
    } else {
      expr = '';
    }
    justCalculated = false;
  }
  expr += token;
  updateDisplay();
}

function insertFunc(primaryFunc, secondFunc) {
  if (justCalculated) {
    expr = '';
    justCalculated = false;
  }
  expr += isSecond ? secondFunc : primaryFunc;
  updateDisplay();
}

function insertPower(primaryPow, secondPow) {
  if (justCalculated) {
    expr = String(lastAns);
    justCalculated = false;
  }
  expr += isSecond ? secondPow : primaryPow;
  updateDisplay();
}

function toggleSign() {
  if (justCalculated) {
    expr = String(-lastAns);
    resultEl.textContent = expr;
    justCalculated = false;
    return;
  }
  if (!expr) {
    expr = '-';
  } else if (expr.startsWith('-')) {
    expr = expr.slice(1);
  } else {
    expr = '-' + expr;
  }
  updateDisplay();
}

function clearAll() {
  expr = '';
  resultEl.textContent = '0';
  justCalculated = false;
  updateDisplay();
}

function backspace() {
  if (justCalculated) {
    justCalculated = false;
  }
  expr = expr.slice(0, -1);
  updateDisplay();
}

function factorial(n) {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  if (n > 170) return Infinity;
  if (n === 0 || n === 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function sinFn(x) { return isDegree ? Math.sin(x * Math.PI / 180) : Math.sin(x); }
function cosFn(x) { return isDegree ? Math.cos(x * Math.PI / 180) : Math.cos(x); }
function tanFn(x) {
  if (isDegree && Math.abs(x % 180) === 90) return NaN;
  return isDegree ? Math.tan(x * Math.PI / 180) : Math.tan(x);
}
function asinFn(x) { const r = Math.asin(x); return isDegree ? r * 180 / Math.PI : r; }
function acosFn(x) { const r = Math.acos(x); return isDegree ? r * 180 / Math.PI : r; }
function atanFn(x) { const r = Math.atan(x); return isDegree ? r * 180 / Math.PI : r; }

function evaluateExpression(raw) {
  let s = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/Ans/g, `(${lastAns})`)
    .replace(/π/g, '(Math.PI)')
    .replace(/\be\b/g, '(Math.E)')
    .replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

  const openCount = (s.match(/\(/g) || []).length;
  const closeCount = (s.match(/\)/g) || []).length;
  if (openCount > closeCount) {
    s += ')'.repeat(openCount - closeCount);
  }

  s = s.replace(/(\d|\))(\(|Math\.PI|Math\.E|sin|cos|tan|asin|acos|atan|log|ln|√|³√|abs)/g, '$1*$2');
  s = s.replace(/(\d+(?:\.\d+)?|\([^()]+\))!/g, 'factorial($1)');

  s = s
    .replace(/³√\(/g, 'Math.cbrt(')
    .replace(/√\(/g, 'Math.sqrt(')
    .replace(/asin\(/g, 'asinFn(')
    .replace(/acos\(/g, 'acosFn(')
    .replace(/atan\(/g, 'atanFn(')
    .replace(/sin\(/g, 'sinFn(')
    .replace(/cos\(/g, 'cosFn(')
    .replace(/tan\(/g, 'tanFn(')
    .replace(/log\(/g, 'Math.log10(')
    .replace(/ln\(/g, 'Math.log(')
    .replace(/abs\(/g, 'Math.abs(')
    .replace(/\^/g, '**');

  const fn = new Function('sinFn', 'cosFn', 'tanFn', 'asinFn', 'acosFn', 'atanFn', 'factorial', `return (${s});`);
  const val = fn(sinFn, cosFn, tanFn, asinFn, acosFn, atanFn, factorial);

  if (typeof val !== 'number' || Number.isNaN(val)) {
    throw new Error('Tidak Valid');
  }
  return Math.round(val * 1e12) / 1e12;
}

function calculate() {
  if (!expr.trim()) return;
  try {
    const res = evaluateExpression(expr);
    const formatted = Number.isFinite(res) ? String(res) : (res > 0 ? '∞' : '-∞');
    resultEl.textContent = formatted;
    addHistory(expr, formatted);
    lastAns = res;
    justCalculated = true;
  } catch (err) {
    resultEl.textContent = 'Error';
    justCalculated = true;
  }
}

function memoryAction(type) {
  const currentVal = parseFloat(resultEl.textContent) || 0;
  if (type === 'MC') memory = 0;
  if (type === 'MR') insertToken(String(memory));
  if (type === 'M+') memory += currentVal;
  if (type === 'M-') memory -= currentVal;

  memIndicator.style.display = memory !== 0 ? 'inline-block' : 'none';
  memIndicator.textContent = `M: ${memory}`;
}

function addHistory(expressionStr, resultStr) {
  history.unshift({ exp: expressionStr, res: resultStr });
  if (history.length > 25) history.pop();
  renderHistory();
}

function renderHistory() {
  if (history.length === 0) {
    historyList.innerHTML = '<div class="empty-history">Belum ada riwayat perhitungan.</div>';
    return;
  }
  historyList.innerHTML = history.map((item, index) => `
    <div class="history-item" onclick="useHistory(${index})">
      <div class="history-exp">${item.exp}</div>
      <div class="history-res">= ${item.res}</div>
    </div>
  `).join('');
}

function useHistory(index) {
  expr = history[index].res;
  resultEl.textContent = history[index].res;
  justCalculated = false;
  updateDisplay();
}

function clearHistory() {
  history = [];
  renderHistory();
}

function copyResult() {
  navigator.clipboard.writeText(resultEl.textContent);
  const btn = document.getElementById('copyBtn');
  btn.textContent = 'Tersalin!';
  setTimeout(() => { btn.textContent = 'Salin Hasil'; }, 1500);
}

document.addEventListener('keydown', (e) => {
  const key = e.key;
  if (/^[0-9.()^%!]$/.test(key)) {
    e.preventDefault();
    insertToken(key);
  } else if (key === '+') {
    e.preventDefault();
    insertToken('+');
  } else if (key === '-') {
    e.preventDefault();
    insertToken('-');
  } else if (key === '*') {
    e.preventDefault();
    insertToken('×');
  } else if (key === '/') {
    e.preventDefault();
    insertToken('÷');
  } else if (key === 'Enter' || key === '=') {
    e.preventDefault();
    calculate();
  } else if (key === 'Backspace') {
    e.preventDefault();
    backspace();
  } else if (key === 'Escape') {
    e.preventDefault();
    clearAll();
  }
});
