/* ============ ДАННЫЕ ПО УМОЛЧАНИЮ ============ */
const DEFAULT_CATEGORIES = {
  expense: [
    { id: 'food', name: 'Еда', emoji: '🍔', color: '#ff6b6b' },
    { id: 'transport', name: 'Транспорт', emoji: '🚌', color: '#4ecdc4' },
    { id: 'housing', name: 'Жильё', emoji: '🏠', color: '#45b7d1' },
    { id: 'health', name: 'Здоровье', emoji: '💊', color: '#96ceb4' },
    { id: 'fun', name: 'Развлечения', emoji: '🎮', color: '#ffeaa7' },
    { id: 'clothes', name: 'Одежда', emoji: '👕', color: '#dfe6e9' },
    { id: 'connect', name: 'Связь', emoji: '📱', color: '#a29bfe' },
    { id: 'other_e', name: 'Прочее', emoji: '📦', color: '#b2bec3' }
  ],
  income: [
    { id: 'salary', name: 'Зарплата', emoji: '💼', color: '#2ecc71' },
    { id: 'parttime', name: 'Подработка', emoji: '💪', color: '#27ae60' },
    { id: 'other_i', name: 'Прочее', emoji: '💰', color: '#1abc9c' }
  ]
};

const EMOJIS = ['🍔','🚌','🏠','💊','🎮','👕','📱','📦','💼','💪','💰','☕','🍕','🛒','🎬','✈️','🎁','🏋️','📚','🐾','🎵','🚗','⛽','🧾','💡','🧹','👶','💄','🎓','🏥','🛠️','💻','📷','🌿','🍺','🚬','🎯','💳','🏦','📈','🪙','🧳','👓','🛋️','🧸','⚽','🎨'];

const WALLET_COLORS = ['#d97742', '#3aa76d', '#d9534f', '#e8a33d', '#9b59b6', '#1abc9c', '#34495e', '#e91e63'];
const CAT_COLORS = ['#ff6b6b','#4ecdc4','#45b7d1','#96ceb4','#ffeaa7','#dfe6e9','#a29bfe','#b2bec3','#2ecc71','#e74c3c','#f39c12','#9b59b6','#1abc9c','#e91e63','#34495e','#27ae60'];

const THEMES = [
  { id: 'light-warm', name: 'Тёплая', previewBg: '#f7f1e8', previewCard: '#fffdf9', previewText: '#2b2118', previewAccent: '#d97742' },
  { id: 'light-neutral', name: 'Нейтральная', previewBg: '#f5f6f8', previewCard: '#ffffff', previewText: '#1c1c1e', previewAccent: '#2f7cf6' },
  { id: 'dark', name: 'Тёмная', previewBg: '#1c1815', previewCard: '#26201b', previewText: '#f2e9dd', previewAccent: '#e08a55' }
];
const ACCENTS = ['#d97742', '#3aa76d', '#d9534f', '#e8a33d', '#9b59b6', '#2f7cf6', '#1abc9c', '#e91e63'];
const BGS = [
  { id: 'cream', color: '#f7f1e8' },
  { id: 'sand', color: '#f1e7d5' },
  { id: 'white', color: '#ffffff' },
  { id: 'gray', color: '#f5f6f8' },
  { id: 'mint', color: '#eaf5ef' },
  { id: 'lavender', color: '#f1eef8' }
];

/* ============ СОСТОЯНИЕ ============ */
let transactions = JSON.parse(localStorage.getItem('tx') || '[]');
let wallets = JSON.parse(localStorage.getItem('wallets') || '[]');
let budgets = JSON.parse(localStorage.getItem('budgets') || '{}');
let categories = JSON.parse(localStorage.getItem('categories') || 'null') || JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
let activeWalletId = localStorage.getItem('activeWallet') || 'all';
let settings = JSON.parse(localStorage.getItem('settings') || 'null') || { theme: 'light-warm', accent: '#d97742', bg: null };

if (wallets.length === 0) {
  wallets = [{ id: 'default', name: 'Основной', initial: 0, color: '#d97742', type: 'regular' }];
  saveWallets();
}

let currentDate = new Date();
let currentTab = 'overview';
let editId = null;
let currentType = 'expense';
let selectedCat = 'food';
let selectedDay = null;
let editWalletId = null;
let editBudgetCat = null;
let selectedWalletColor = WALLET_COLORS[0];
let catManageType = 'expense';
let editCatId = null;
let selectedCatEmoji = '🍔';
let selectedCatColor = CAT_COLORS[0];

function save() { localStorage.setItem('tx', JSON.stringify(transactions)); }
function saveWallets() { localStorage.setItem('wallets', JSON.stringify(wallets)); }
function saveBudgets() { localStorage.setItem('budgets', JSON.stringify(budgets)); }
function saveCategories() { localStorage.setItem('categories', JSON.stringify(categories)); }
function saveActiveWallet() { localStorage.setItem('activeWallet', activeWalletId); }
function saveSettings() { localStorage.setItem('settings', JSON.stringify(settings)); }

function fmt(n) { return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(n) + ' ₽'; }
function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function findCat(type, id) {
  const list = categories[type] || [];
  return list.find(c => c.id === id) || list[list.length - 1] || { id: 'unknown', name: 'Прочее', emoji: '📦', color: '#b2bec3' };
}
function findWallet(id) { return wallets.find(w => w.id === id) || wallets[0]; }
function monthKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function uid() { return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); }

/* ============ FIREBASE ============ */
const firebaseConfig = {
  apiKey: "AIzaSyBGtPTwoTErmBWC6Lnt3MXfV812UAGs65k",
  authDomain: "wallet1992-e4c6b.firebaseapp.com",
  databaseURL: "https://wallet1992-e4c6b-default-rtdb.firebaseio.com/",
  projectId: "wallet1992-e4c6b",
  storageBucket: "wallet1992-e4c6b.firebasestorage.app",
  messagingSenderId: "35004601544",
  appId: "1:35004601544:web:90f5cbcaaf3e2e811d41fd"
};

let db = null;
let auth = null;
let syncRef = null;
let isSyncing = false;

/* ============ AUTH ============ */
function doLogin() {
  if (!auth) {
    document.getElementById('loginError').textContent = 'Firebase не инициализирован';
    return;
  }
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.textContent = '';
  if (!email || !pass) { errEl.textContent = 'Введите email и пароль'; return; }
  const btn = document.getElementById('loginBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="login-spinner"></span>Вход…';
  auth.signInWithEmailAndPassword(email, pass)
    .catch(err => {
      errEl.textContent = translateAuthError(err.code);
      btn.disabled = false;
      btn.textContent = 'Войти';
    });
}

function translateAuthError(code) {
  switch (code) {
    case 'auth/invalid-email': return 'Неверный формат email';
    case 'auth/user-not-found': return 'Пользователь не найден';
    case 'auth/wrong-password': return 'Неверный пароль';
    case 'auth/invalid-credential': return 'Неверный email или пароль';
    case 'auth/too-many-requests': return 'Слишком много попыток. Попробуйте позже';
    case 'auth/network-request-failed': return 'Нет соединения с интернетом';
    case 'auth/unauthorized-domain': return 'Домен не авторизован в Firebase';
    default: return 'Ошибка входа: ' + code;
  }
}

function doLogout() {
  if (!auth) return;
  if (!confirm('Выйти из аккаунта?')) return;
  auth.signOut();
}

/* ============ ИНИЦИАЛИЗАЦИЯ ============ */
function initFirebase() {
  try {
    firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.database();
  } catch (e) {
    console.error('Firebase init error:', e);
    return;
  }

  auth.setPersistence(firebase.auth.Auth.Persistence.SESSION)
    .catch(e => console.warn('setPersistence:', e))
    .finally(() => {
      auth.onAuthStateChanged(user => {
        if (user) {
          document.getElementById('loginScreen').style.display = 'none';
          document.getElementById('appContainer').style.display = 'block';
          document.getElementById('fabBtn').style.display = 'block';
          document.getElementById('tabsBar').style.display = 'flex';
          startSync();
          render();
        } else {
          document.getElementById('loginScreen').style.display = 'flex';
          document.getElementById('appContainer').style.display = 'none';
          document.getElementById('fabBtn').style.display = 'none';
          document.getElementById('tabsBar').style.display = 'none';
          stopSync();
        }
      });
    });
}

function startSync() {
  if (!db) return;
  if (syncRef) return;
  syncRef = db.ref('wallet-data');
  setSyncStatus('Подключение…');

  syncRef.on('value', snapshot => {
    const data = snapshot.val();
    if (!data) {
      if (transactions.length || wallets.length > 1) pushToCloud();
      setSyncStatus('Синхронизировано');
      return;
    }
    if (isSyncing) return;
    isSyncing = true;

    transactions = data.transactions || [];
    wallets = data.wallets || wallets;
    budgets = data.budgets || {};
    categories = data.categories || categories;
    settings = data.settings || settings;

    save(); saveWallets(); saveBudgets(); saveCategories(); saveSettings();
    applyTheme();

    if (activeWalletId !== 'all' && !wallets.find(w => w.id === activeWalletId)) {
      activeWalletId = 'all'; saveActiveWallet();
    }

    setSyncStatus('Синхронизировано');
    isSyncing = false;
    render();
  }, err => {
    console.warn('Ошибка чтения Firebase:', err);
    setSyncStatus('Ошибка доступа');
  });

  db.ref('.info/connected').on('value', snap => {
    if (snap.val() === true) setSyncStatus('Онлайн');
    else setSyncStatus('Офлайн (сохранится локально)');
  });
}

function stopSync() {
  if (syncRef) { syncRef.off(); syncRef = null; }
  if (db) db.ref('.info/connected').off();
}

function setSyncStatus(text) {
  const el = document.getElementById('syncStatus');
  if (el) el.textContent = 'Синхронизация: ' + text;
}

function pushToCloud() {
  if (!syncRef) return;
  if (isSyncing) return;
  isSyncing = true;
  syncRef.set({
    transactions, wallets, budgets, categories, settings,
    updatedAt: Date.now()
  }).then(() => { isSyncing = false; })
    .catch(err => { console.warn('Ошибка записи:', err); isSyncing = false; });
}

/* ============ ТЕМА ============ */
function applyTheme() {
  if (settings.theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  else if (settings.theme === 'light-neutral') document.documentElement.setAttribute('data-theme', 'light-neutral');
  else document.documentElement.removeAttribute('data-theme');
  if (settings.accent) {
    document.documentElement.style.setProperty('--accent', settings.accent);
    document.documentElement.style.setProperty('--accent-soft', hexToRgba(settings.accent, 0.15));
  }
  if (settings.bg) document.documentElement.style.setProperty('--bg', settings.bg);
  else document.documentElement.style.removeProperty('--bg');
}
function hexToRgba(hex, a) {
  const h = hex.replace('#', '');
  return `rgba(${parseInt(h.substring(0,2),16)},${parseInt(h.substring(2,4),16)},${parseInt(h.substring(4,6),16)},${a})`;
}

function renderSettings() {
  document.getElementById('themeOptions').innerHTML = THEMES.map(t => {
    const selected = settings.theme === t.id;
    return `<div class="theme-preview ${selected ? 'selected' : ''}" style="background:${t.previewBg};color:${t.previewText}" onclick="setTheme('${t.id}')">
      <div class="preview-bar" style="background:${t.previewAccent}"></div>
      <div class="preview-bar" style="background:${t.previewCard};border:1px solid ${t.previewText}22"></div>
      <div style="font-size:10px;margin-top:2px">${t.name}</div>
    </div>`;
  }).join('');
  document.getElementById('accentOptions').innerHTML = ACCENTS.map(c =>
    `<div class="color-swatch ${settings.accent === c ? 'selected' : ''}" style="background:${c}" onclick="setAccent('${c}')"></div>`
  ).join('');
  document.getElementById('bgOptions').innerHTML = BGS.map(b =>
    `<div class="color-swatch ${settings.bg === b.color ? 'selected' : ''}" style="background:${b.color};border:1px solid var(--border)" onclick="setBg('${b.color}')"></div>`
  ).join('');
  const acc = document.getElementById('accountInfo');
  if (acc) acc.textContent = auth && auth.currentUser ? 'Вход выполнен: ' + auth.currentUser.email : 'Не выполнен вход';
}

function setTheme(id) { settings.theme = id; settings.bg = null; saveSettings(); pushToCloud(); applyTheme(); renderSettings(); }
function setAccent(c) { settings.accent = c; saveSettings(); pushToCloud(); applyTheme(); renderSettings(); }
function setBg(c) { settings.bg = c; saveSettings(); pushToCloud(); applyTheme(); renderSettings(); }
function resetSettings() { settings = { theme: 'light-warm', accent: '#d97742', bg: null }; saveSettings(); pushToCloud(); applyTheme(); renderSettings(); }

/* ============ ЭКСПОРТ / ИМПОРТ ============ */
function exportData() {
  const data = { transactions, wallets, budgets, categories, settings };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'budget-export-' + new Date().toISOString().slice(0,10) + '.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (!confirm('Импорт заменит все текущие данные. Продолжить?')) return;
      if (data.transactions) { transactions = data.transactions; save(); }
      if (data.wallets) { wallets = data.wallets; saveWallets(); }
      if (data.budgets) { budgets = data.budgets; saveBudgets(); }
      if (data.categories) { categories = data.categories; saveCategories(); }
      if (data.settings) { settings = data.settings; saveSettings(); applyTheme(); }
      if (activeWalletId !== 'all' && !wallets.find(w => w.id === activeWalletId)) { activeWalletId = 'all'; saveActiveWallet(); }
      pushToCloud();
      render();
      alert('Данные импортированы');
    } catch (err) { alert('Ошибка: ' + err.message); }
  };
  reader.readAsText(file);
  event.target.value = '';
}

/* ============ НАВИГАЦИЯ ============ */
function switchTab(tab) {
  currentTab = tab;
  ['overview', 'analytics', 'calendar', 'wallets', 'categories', 'settings'].forEach(t => {
    document.getElementById('tab-' + t).style.display = t === tab ? 'block' : 'none';
    document.getElementById('tabBtn-' + t).classList.toggle('active', t === tab);
  });
  render();
}

function changeMonth(delta) {
  currentDate.setMonth(currentDate.getMonth() + delta);
  selectedDay = null;
  ensureBudgetsForCurrentMonth();
  render();
}

function ensureBudgetsForCurrentMonth() {
  const mk = monthKey(currentDate);
  if (budgets[mk]) return;
  const prev = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
  const prevKey = monthKey(prev);
  if (budgets[prevKey]) { budgets[mk] = { ...budgets[prevKey] }; saveBudgets(); }
}

function render() {
  if (!document.getElementById('appContainer')) return;
  const label = currentDate.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
  document.getElementById('monthLabel').textContent = label;
  document.getElementById('monthLabel2').textContent = label;
  document.getElementById('monthLabel3').textContent = label;
  renderWalletFilters();
  if (currentTab === 'overview') renderOverview();
  else if (currentTab === 'analytics') renderAnalytics();
  else if (currentTab === 'calendar') renderCalendar();
  else if (currentTab === 'wallets') renderWallets();
  else if (currentTab === 'categories') renderCategories();
  else if (currentTab === 'settings') renderSettings();
}

function renderWalletFilters() {
  const html = `
    <div class="wallet-chip ${activeWalletId === 'all' ? 'active' : ''}" onclick="setActiveWallet('all')">
      <span>Все кошельки</span>
    </div>
    ${wallets.map(w => `
      <div class="wallet-chip ${activeWalletId === w.id ? 'active' : ''}" onclick="setActiveWallet('${w.id}')">
        <span class="dot" style="background:${w.color}"></span>
        <span>${escapeHtml(w.name)}${w.type === 'deposit' ? ' 📈' : ''}</span>
      </div>
    `).join('')}
  `;
  document.getElementById('walletFilter').innerHTML = html;
  document.getElementById('walletFilter2').innerHTML = html;
  document.getElementById('walletFilter3').innerHTML = html;
}

function setActiveWallet(id) { activeWalletId = id; saveActiveWallet(); render(); }

function getMonthTx() {
  const y = currentDate.getFullYear(), m = currentDate.getMonth();
  return transactions.filter(t => {
    const d = new Date(t.date);
    if (d.getFullYear() !== y || d.getMonth() !== m) return false;
    if (activeWalletId !== 'all') {
      if (t.type === 'transfer') {
        if (t.walletId !== activeWalletId && t.toWalletId !== activeWalletId) return false;
      } else if (t.walletId !== activeWalletId) return false;
    }
    return true;
  });
}

/* ============ ВКЛАДЫ ============ */
function depositInterest(wallet) {
  if (wallet.type !== 'deposit') return { accrued: 0, projected: 0, principal: 0, months: 0 };
  const start = new Date(wallet.startDate || wallet.createdAt || Date.now());
  const asOf = new Date();
  const rate = (parseFloat(wallet.rate) || 0) / 100;
  const baseInitial = parseFloat(wallet.initial) || 0;

  let months = 0;
  const tmp = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (tmp <= asOf) {
    months++;
    tmp.setMonth(tmp.getMonth() + 1);
  }
  months = Math.max(0, months - 1);

  let principal = baseInitial;
  transactions.forEach(t => {
    if (t.type === 'transfer') {
      if (t.toWalletId === wallet.id && new Date(t.date) <= asOf) principal += t.amount;
      if (t.walletId === wallet.id && new Date(t.date) <= asOf) principal -= t.amount;
    } else if (t.walletId === wallet.id && new Date(t.date) <= asOf) {
      principal += t.type === 'income' ? t.amount : -t.amount;
    }
  });

  const monthlyRate = rate / 12;
  let accrued = 0;
  if (wallet.capitalize) {
    accrued = principal * (Math.pow(1 + monthlyRate, months) - 1);
  } else {
    accrued = principal * monthlyRate * months;
  }
  const nextMonthBase = wallet.capitalize ? principal + accrued : principal;
  const projected = nextMonthBase * monthlyRate;

  return { accrued, projected, principal, months };
}

function walletBalance(walletId) {
  const w = wallets.find(x => x.id === walletId);
  if (!w) return 0;
  let bal = parseFloat(w.initial) || 0;
  transactions.forEach(t => {
    if (t.type === 'transfer') {
      if (t.walletId === walletId) bal -= t.amount;
      if (t.toWalletId === walletId) bal += t.amount;
    } else if (t.walletId === walletId) {
      bal += t.type === 'income' ? t.amount : -t.amount;
    }
  });
  if (w.type === 'deposit' && w.capitalize) {
    bal += depositInterest(w).accrued;
  }
  return bal;
}

/* ============ ОБЗОР ============ */
function renderOverview() {
  const monthTx = getMonthTx();
  let income = 0, expense = 0;
  monthTx.forEach(t => {
    if (t.type === 'income') income += t.amount;
    else if (t.type === 'expense') expense += t.amount;
  });
  document.getElementById('income').textContent = fmt(income);
  document.getElementById('expense').textContent = fmt(expense);

  let bal, balLabel;
  if (activeWalletId === 'all') {
    bal = wallets.reduce((s, w) => s + walletBalance(w.id), 0);
    balLabel = 'Остаток (все кошельки)';
  } else {
    const w = findWallet(activeWalletId);
    bal = walletBalance(w.id);
    balLabel = `Остаток · ${w.name}`;
  }
  document.getElementById('balanceLabel').textContent = balLabel;
  const balEl = document.getElementById('balance');
  balEl.textContent = fmt(bal);
  balEl.className = 'balance ' + (bal >= 0 ? 'green' : 'red');

  const forecastCard = document.getElementById('depositForecastCard');
  const depositInfoEl = document.getElementById('depositInfo');
  if (activeWalletId !== 'all') {
    const w = findWallet(activeWalletId);
    if (w && w.type === 'deposit') {
      const info = depositInterest(w);
      forecastCard.style.display = 'block';
      depositInfoEl.innerHTML = `
        <div class="deposit-forecast">
          <div class="forecast-row"><span>Ставка</span><span class="forecast-value">${w.rate}% годовых</span></div>
          <div class="forecast-row"><span>Начислено процентов</span><span class="forecast-value">+${fmt(info.accrued)}</span></div>
          <div class="forecast-row"><span>Прогноз на следующий месяц</span><span class="forecast-value">+${fmt(info.projected)}</span></div>
          <div class="forecast-row"><span>Капитализация</span><span class="forecast-value">${w.capitalize ? 'вкл' : 'выкл'}</span></div>
        </div>`;
    } else {
      forecastCard.style.display = 'none';
    }
  } else {
    forecastCard.style.display = 'none';
  }

  const sorted = [...monthTx].sort((a, b) => new Date(b.date) - new Date(a.date) || b.createdAt - a.createdAt);
  const list = document.getElementById('txList');
  if (sorted.length === 0) { list.innerHTML = '<div class="empty">Пока нет операций за этот месяц</div>'; return; }
  list.innerHTML = sorted.map(t => renderTxItem(t)).join('');
}

function renderTxItem(t) {
  if (t.type === 'transfer') {
    const wFrom = findWallet(t.walletId);
    const wTo = findWallet(t.toWalletId);
    return `<div class="tx" onclick="openModal('${t.id}')">
      <div class="tx-icon" style="background:${wFrom.color}33">🔁</div>
      <div class="tx-info">
        <div class="tx-cat">Перевод</div>
        <div class="tx-note">${new Date(t.date).toLocaleDateString('ru-RU')} · ${escapeHtml(wFrom.name)} → ${escapeHtml(wTo.name)}${t.note ? ' · ' + escapeHtml(t.note) : ''}</div>
      </div>
      <div class="tx-amount">${fmt(t.amount)}</div>
    </div>`;
  }
  const cat = findCat(t.type, t.category);
  const w = findWallet(t.walletId);
  return `<div class="tx" onclick="openModal('${t.id}')">
    <div class="tx-icon" style="background:${cat.color}33">${cat.emoji}</div>
    <div class="tx-info">
      <div class="tx-cat">${escapeHtml(cat.name)}</div>
      <div class="tx-note">${new Date(t.date).toLocaleDateString('ru-RU')} · ${escapeHtml(w.name)}${t.note ? ' · ' + escapeHtml(t.note) : ''}</div>
    </div>
    <div class="tx-amount ${t.type === 'income' ? 'green' : 'red'}">
      ${t.type === 'income' ? '+' : '−'}${fmt(t.amount)}
    </div>
  </div>`;
}

/* ============ КОШЕЛЬКИ ============ */
function renderWallets() {
  document.getElementById('walletList').innerHTML = wallets.map(w => {
    const bal = walletBalance(w.id);
    let interestHtml = '';
    if (w.type === 'deposit') {
      const info = depositInterest(w);
      interestHtml = `<div class="wallet-interest">+${fmt(info.accrued)} процентов${w.capitalize ? '' : ' (без кап.)'}</div>`;
    }
    return `<div class="wallet-item" onclick="openWalletModal('${w.id}')">
      <div class="wallet-dot" style="background:${w.color}"></div>
      <div class="wallet-info">
        <div class="wallet-name">${escapeHtml(w.name)}${w.type === 'deposit' ? ' 📈' : ''}</div>
        <div class="wallet-balance ${bal < 0 ? 'negative' : ''}">${fmt(bal)}</div>
        ${interestHtml}
      </div>
      <button class="icon-btn" onclick="event.stopPropagation();openWalletModal('${w.id}')">✏️</button>
    </div>`;
  }).join('');
}

/* ============ АНАЛИТИКА ============ */
function renderAnalytics() {
  const monthTx = getMonthTx();
  const expenseTx = monthTx.filter(t => t.type === 'expense');
  const totalExpense = expenseTx.reduce((s, t) => s + t.amount, 0);
  const wrap = document.getElementById('pieChartWrap');
  if (totalExpense === 0) wrap.innerHTML = '<div class="empty">Нет расходов за этот месяц</div>';
  else {
    const byCat = {};
    expenseTx.forEach(t => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
    const entries = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    let acc = 0;
    const stops = entries.map(([id, val]) => {
      const cat = findCat('expense', id);
      const start = acc / totalExpense * 360; acc += val;
      const end = acc / totalExpense * 360;
      return `${cat.color} ${start}deg ${end}deg`;
    }).join(', ');
    const legend = entries.map(([id, val]) => {
      const cat = findCat('expense', id);
      const pct = Math.round(val / totalExpense * 100);
      return `<div class="legend-item">
        <div class="legend-dot" style="background:${cat.color}"></div>
        <div class="legend-name">${escapeHtml(cat.name)}</div>
        <div class="legend-value">${pct}%</div>
      </div>`;
    }).join('');
    wrap.innerHTML = `<div class="pie-wrap"><div class="pie" style="background: conic-gradient(${stops})"></div><div class="legend">${legend}</div></div>`;
  }
  const barWrap = document.getElementById('barChartWrap');
  const y = currentDate.getFullYear(), m = currentDate.getMonth();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const daily = new Array(daysInMonth).fill(0);
  expenseTx.forEach(t => { daily[new Date(t.date).getDate() - 1] += t.amount; });
  const maxVal = Math.max(...daily, 0);
  if (maxVal === 0) barWrap.innerHTML = '<div class="empty">Нет расходов за этот месяц</div>';
  else {
    const bars = daily.map(v => `<div class="bar" style="height:${Math.max(2, v / maxVal * 100)}%" title="${fmt(v)}"></div>`).join('');
    const labels = daily.map((_, i) => `<div>${(i + 1) % 5 === 1 || i === 0 ? i + 1 : ''}</div>`).join('');
    barWrap.innerHTML = `<div class="bar-chart">${bars}</div><div class="bar-labels">${labels}</div>`;
  }
  renderBudgets(expenseTx);
}

function renderBudgets(expenseTx) {
  const wrap = document.getElementById('budgetWrap');
  const mk = monthKey(currentDate);
  const monthBudgets = budgets[mk] || {};
  const byCat = {};
  expenseTx.forEach(t => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
  let html = '';
  const entries = Object.entries(monthBudgets);
  if (entries.length === 0) html = '<div class="empty" style="padding:16px">Лимиты не заданы. Нажми «+ Лимит» ниже.</div>';
  else {
    entries.forEach(([catId, limit]) => {
      const cat = findCat('expense', catId);
      const spent = byCat[catId] || 0;
      const pct = Math.min(100, spent / limit * 100);
      const over = spent > limit;
      const color = over ? '#e74c3c' : pct > 80 ? '#f39c12' : '#2ecc71';
      html += `<div class="budget-item ${over ? 'over' : ''}" onclick="openBudgetModal('${catId}')" style="cursor:pointer">
        <div class="budget-head">
          <div class="budget-name">${cat.emoji} ${escapeHtml(cat.name)}</div>
          <div class="budget-values ${over ? 'budget-over' : ''}"><strong>${fmt(spent)}</strong> / ${fmt(limit)}</div>
        </div>
        <div class="progress"><div class="progress-fill" style="width:${pct}%;background:${color}"></div></div>
      </div>`;
    });
  }
  html += `<button class="btn btn-secondary btn-small" style="width:100%;margin-top:8px" onclick="openBudgetModal()">+ Лимит</button>`;
  wrap.innerHTML = html;
}

/* ============ КАЛЕНДАРЬ ============ */
function renderCalendar() {
  const y = currentDate.getFullYear(), m = currentDate.getMonth();
  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const startOffset = (firstDay + 6) % 7;
  const monthTx = getMonthTx();
  const dayTotals = {};
  monthTx.forEach(t => {
    if (t.type === 'expense') {
      const d = new Date(t.date).getDate();
      dayTotals[d] = (dayTotals[d] || 0) + t.amount;
    }
  });
  const weekdays = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  let html = weekdays.map(w => `<div class="cal-weekday">${w}</div>`).join('');
  for (let i = 0; i < startOffset; i++) html += '<div class="cal-cell empty"></div>';
  const today = new Date();
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = today.getFullYear() === y && today.getMonth() === m && today.getDate() === d;
    const hasTx = dayTotals[d] > 0;
    const isSelected = selectedDay === d;
    const shortAmount = hasTx ? (dayTotals[d] >= 1000 ? Math.round(dayTotals[d] / 1000) + 'к' : Math.round(dayTotals[d])) : '';
    html += `<div class="cal-cell ${isToday ? 'today' : ''} ${hasTx ? 'has-tx' : ''} ${isSelected ? 'selected' : ''}" onclick="selectDay(${d})">
      <span class="day-num">${d}</span>
      ${hasTx ? `<span class="day-amount">${shortAmount}</span>` : ''}
    </div>`;
  }
  document.getElementById('calGrid').innerHTML = html;
  const totalExpense = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  document.getElementById('calSummary').innerHTML = `Расходов за месяц: <strong>${fmt(totalExpense)}</strong>`;
  const dayTitle = document.getElementById('calDayTitle');
  const dayTxEl = document.getElementById('calDayTx');
  if (selectedDay) {
    dayTitle.style.display = 'block';
    dayTitle.textContent = `${selectedDay} ${currentDate.toLocaleDateString('ru-RU', { month: 'long' })}`;
    const dayTx = monthTx.filter(t => new Date(t.date).getDate() === selectedDay).sort((a, b) => b.createdAt - a.createdAt);
    if (dayTx.length === 0) dayTxEl.innerHTML = '<div class="empty">Нет операций в этот день</div>';
    else dayTxEl.innerHTML = dayTx.map(t => renderTxItem(t)).join('');
  } else { dayTitle.style.display = 'none'; dayTxEl.innerHTML = ''; }
}

function selectDay(d) { selectedDay = selectedDay === d ? null : d; renderCalendar(); }

/* ============ ФОРМА ОПЕРАЦИИ ============ */
function setType(type) {
  currentType = type;
  document.getElementById('segExpense').classList.toggle('active', type === 'expense');
  document.getElementById('segIncome').classList.toggle('active', type === 'income');
  document.getElementById('segTransfer').classList.toggle('active', type === 'transfer');

  const isTransfer = type === 'transfer';
  document.getElementById('walletToBlock').style.display = isTransfer ? 'block' : 'none';
  document.getElementById('catBlock').style.display = isTransfer ? 'none' : 'block';
  document.getElementById('walletFromLabel').textContent = isTransfer ? 'Кошелёк-отправитель' : 'Кошелёк';

  if (!isTransfer) {
    const list = categories[type] || [];
    selectedCat = list[0] ? list[0].id : null;
    renderCats();
  }
}

function renderCats() {
  const list = categories[currentType] || [];
  document.getElementById('catGrid').innerHTML = list.map(c =>
    `<div class="cat-item ${c.id === selectedCat ? 'selected' : ''}" onclick="selectCat('${c.id}')">
      <span class="emoji">${c.emoji}</span>${escapeHtml(c.name)}
    </div>`
  ).join('');
}

function selectCat(id) { selectedCat = id; renderCats(); }

function renderWalletSelect(selectedId, selectId) {
  const el = document.getElementById(selectId || 'walletSelect');
  el.innerHTML = wallets.map(w =>
    `<option value="${w.id}" ${w.id === selectedId ? 'selected' : ''}>${escapeHtml(w.name)}${w.type === 'deposit' ? ' 📈' : ''}</option>`
  ).join('');
}

function openModal(id) {
  editId = id || null;
  if (id) {
    const t = transactions.find(x => x.id === id);
    document.getElementById('modalTitle').textContent = 'Редактировать';
    currentType = t.type;
    document.getElementById('amountInput').value = t.amount;
    document.getElementById('dateInput').value = t.date;
    document.getElementById('noteInput').value = t.note || '';
    document.getElementById('deleteBtn').style.display = 'block';
    if (t.type === 'transfer') {
      selectedCat = null;
      renderWalletSelect(t.walletId, 'walletSelect');
      renderWalletSelect(t.toWalletId, 'walletToSelect');
    } else {
      selectedCat = t.category;
      renderWalletSelect(t.walletId, 'walletSelect');
    }
  } else {
    document.getElementById('modalTitle').textContent = 'Новая операция';
    currentType = 'expense';
    const list = categories.expense || [];
    selectedCat = list[0] ? list[0].id : null;
    document.getElementById('amountInput').value = '';
    document.getElementById('dateInput').value = new Date().toISOString().slice(0, 10);
    document.getElementById('noteInput').value = '';
    document.getElementById('deleteBtn').style.display = 'none';
    const defaultWallet = activeWalletId !== 'all' ? activeWalletId : wallets[0].id;
    renderWalletSelect(defaultWallet, 'walletSelect');
    const otherWallet = wallets.find(w => w.id !== defaultWallet) || wallets[0];
    renderWalletSelect(otherWallet.id, 'walletToSelect');
  }
  setType(currentType);
  document.getElementById('modalBg').classList.add('open');
  setTimeout(() => document.getElementById('amountInput').focus(), 300);
}

function closeModal() { document.getElementById('modalBg').classList.remove('open'); editId = null; }

function saveTx() {
  const amount = parseFloat(document.getElementById('amountInput').value);
  if (!amount || amount <= 0) { alert('Введите сумму больше 0'); return; }
  const date = document.getElementById('dateInput').value;
  if (!date) { alert('Выберите дату'); return; }
  const note = document.getElementById('noteInput').value.trim();
  const walletId = document.getElementById('walletSelect').value;
  const toWalletId = document.getElementById('walletToSelect').value;

  if (currentType === 'transfer') {
    if (walletId === toWalletId) { alert('Нельзя перевести на тот же кошелёк'); return; }
  } else {
    if (!selectedCat) { alert('Выберите категорию'); return; }
  }

  if (editId) {
    const t = transactions.find(x => x.id === editId);
    t.amount = amount; t.type = currentType; t.date = date; t.note = note; t.walletId = walletId;
    if (currentType === 'transfer') {
      t.category = null; t.toWalletId = toWalletId;
    } else {
      t.category = selectedCat; delete t.toWalletId;
    }
  } else {
    const tx = { id: uid(), amount, type: currentType, date, note, walletId, createdAt: Date.now() };
    if (currentType === 'transfer') {
      tx.category = null; tx.toWalletId = toWalletId;
    } else {
      tx.category = selectedCat;
    }
    transactions.push(tx);
  }
  save(); pushToCloud(); closeModal(); render();
}

function deleteTx() {
  if (!editId) return;
  if (!confirm('Удалить операцию?')) return;
  transactions = transactions.filter(x => x.id !== editId);
  save(); pushToCloud(); closeModal(); render();
}

/* ============ КОШЕЛЬКИ (ФОРМА) ============ */
function toggleDepositFields() {
  const type = document.getElementById('walletTypeSelect').value;
  document.getElementById('depositFields').style.display = type === 'deposit' ? 'block' : 'none';
}

function openWalletModal(id) {
  editWalletId = id || null;
  if (id) {
    const w = wallets.find(x => x.id === id);
    document.getElementById('walletModalTitle').textContent = 'Редактировать кошелёк';
    document.getElementById('walletNameInput').value = w.name;
    document.getElementById('walletBalanceInput').value = w.initial || 0;
    selectedWalletColor = w.color;
    document.getElementById('walletTypeSelect').value = w.type || 'regular';
    document.getElementById('walletRateInput').value = w.rate || '';
    document.getElementById('walletStartInput').value = w.startDate || new Date().toISOString().slice(0,10);
    document.getElementById('walletCapitalizeInput').checked = !!w.capitalize;
    document.getElementById('deleteWalletBtn').style.display = wallets.length > 1 ? 'block' : 'none';
  } else {
    document.getElementById('walletModalTitle').textContent = 'Новый кошелёк';
    document.getElementById('walletNameInput').value = '';
    document.getElementById('walletBalanceInput').value = '';
    selectedWalletColor = WALLET_COLORS[Math.floor(Math.random() * WALLET_COLORS.length)];
    document.getElementById('walletTypeSelect').value = 'regular';
    document.getElementById('walletRateInput').value = '';
    document.getElementById('walletStartInput').value = new Date().toISOString().slice(0,10);
    document.getElementById('walletCapitalizeInput').checked = false;
    document.getElementById('deleteWalletBtn').style.display = 'none';
  }
  toggleDepositFields();
  renderColorPicker();
  document.getElementById('walletModalBg').classList.add('open');
}

function renderColorPicker() {
  document.getElementById('colorPicker').innerHTML = WALLET_COLORS.map(c =>
    `<div class="color-swatch ${c === selectedWalletColor ? 'selected' : ''}" style="background:${c}" onclick="selectWalletColor('${c}')"></div>`
  ).join('');
}
function selectWalletColor(c) { selectedWalletColor = c; renderColorPicker(); }
function closeWalletModal() { document.getElementById('walletModalBg').classList.remove('open'); editWalletId = null; }

function saveWallet() {
  const name = document.getElementById('walletNameInput').value.trim();
  if (!name) { alert('Введите название'); return; }
  const initial = parseFloat(document.getElementById('walletBalanceInput').value) || 0;
  const type = document.getElementById('walletTypeSelect').value;
  const rate = type === 'deposit' ? (parseFloat(document.getElementById('walletRateInput').value) || 0) : 0;
  const startDate = type === 'deposit' ? document.getElementById('walletStartInput').value : '';
  const capitalize = type === 'deposit' ? document.getElementById('walletCapitalizeInput').checked : false;

  if (editWalletId) {
    const w = wallets.find(x => x.id === editWalletId);
    w.name = name; w.initial = initial; w.color = selectedWalletColor;
    w.type = type; w.rate = rate; w.startDate = startDate; w.capitalize = capitalize;
  } else {
    wallets.push({ id: uid(), name, initial, color: selectedWalletColor, type, rate, startDate, capitalize });
  }
  saveWallets(); pushToCloud(); closeWalletModal(); render();
}

function deleteWallet() {
  if (!editWalletId) return;
  if (wallets.length <= 1) { alert('Нельзя удалить последний кошелёк'); return; }
  const hasTx = transactions.some(t => t.walletId === editWalletId || t.toWalletId === editWalletId);
  if (hasTx) {
    if (!confirm('В этом кошельке есть операции. Удалить кошелёк вместе с операциями?')) return;
    transactions = transactions.filter(t => t.walletId !== editWalletId && t.toWalletId !== editWalletId);
    save();
  } else {
    if (!confirm('Удалить кошелёк?')) return;
  }
  wallets = wallets.filter(w => w.id !== editWalletId);
  if (activeWalletId === editWalletId) { activeWalletId = 'all'; saveActiveWallet(); }
  saveWallets(); pushToCloud(); closeWalletModal(); render();
}

/* ============ БЮДЖЕТЫ ============ */
function openBudgetModal(catId) {
  editBudgetCat = catId || null;
  const mk = monthKey(currentDate);
  const monthBudgets = budgets[mk] || {};
  const select = document.getElementById('budgetCatSelect');
  select.innerHTML = categories.expense.map(c =>
    `<option value="${c.id}" ${c.id === editBudgetCat ? 'selected' : ''}>${c.emoji} ${escapeHtml(c.name)}</option>`
  ).join('');
  if (catId && monthBudgets[catId]) {
    document.getElementById('budgetModalTitle').textContent = 'Изменить лимит';
    document.getElementById('budgetLimitInput').value = monthBudgets[catId];
    document.getElementById('deleteBudgetBtn').style.display = 'block';
    select.disabled = true;
  } else {
    document.getElementById('budgetModalTitle').textContent = 'Новый лимит';
    document.getElementById('budgetLimitInput').value = '';
    document.getElementById('deleteBudgetBtn').style.display = 'none';
    select.disabled = false;
    if (catId && !monthBudgets[catId]) select.value = catId;
  }
  document.getElementById('budgetModalBg').classList.add('open');
}
function closeBudgetModal() { document.getElementById('budgetModalBg').classList.remove('open'); editBudgetCat = null; }

function saveBudget() {
  const catId = document.getElementById('budgetCatSelect').value;
  const limit = parseFloat(document.getElementById('budgetLimitInput').value);
  if (!limit || limit <= 0) { alert('Введите лимит больше 0'); return; }
  const mk = monthKey(currentDate);
  if (!budgets[mk]) budgets[mk] = {};
  budgets[mk][catId] = limit;
  saveBudgets(); pushToCloud(); closeBudgetModal(); render();
}
function deleteBudget() {
  const catId = document.getElementById('budgetCatSelect').value;
  const mk = monthKey(currentDate);
  if (budgets[mk]) { delete budgets[mk][catId]; saveBudgets(); }
  pushToCloud(); closeBudgetModal(); render();
}

/* ============ КАТЕГОРИИ ============ */
function setCatManageType(type) {
  catManageType = type;
  document.getElementById('segCatExpense').classList.toggle('active', type === 'expense');
  document.getElementById('segCatIncome').classList.toggle('active', type === 'income');
  renderCategories();
}

function renderCategories() {
  const list = categories[catManageType] || [];
  document.getElementById('catManageList').innerHTML = list.map(c => {
    const count = transactions.filter(t => t.type === catManageType && t.category === c.id).length;
    return `<div class="cat-manage-item" onclick="openCatModal('${c.id}','${catManageType}')">
      <div class="cat-manage-emoji" style="background:${c.color}33">${c.emoji}</div>
      <div style="flex:1">
        <div class="cat-manage-name">${escapeHtml(c.name)}</div>
        <div class="cat-manage-info">${count} операций</div>
      </div>
      <button class="icon-btn" onclick="event.stopPropagation();openCatModal('${c.id}','${catManageType}')">✏️</button>
    </div>`;
  }).join('');
}

function renderEmojiPicker() {
  document.getElementById('emojiPicker').innerHTML = EMOJIS.map(e =>
    `<div class="emoji-choice ${e === selectedCatEmoji ? 'selected' : ''}" onclick="selectCatEmoji('${e}')">${e}</div>`
  ).join('');
}
function selectCatEmoji(e) { selectedCatEmoji = e; renderEmojiPicker(); }

function renderCatColorPicker() {
  document.getElementById('catColorPicker').innerHTML = CAT_COLORS.map(c =>
    `<div class="color-swatch ${c === selectedCatColor ? 'selected' : ''}" style="background:${c}" onclick="selectCatColor('${c}')"></div>`
  ).join('');
}
function selectCatColor(c) { selectedCatColor = c; renderCatColorPicker(); }

function openCatModal(id, type) {
  editCatId = id || null;
  const t = type || catManageType;
  document.getElementById('catTypeSelect').value = t;
  if (id) {
    const cat = categories[t].find(c => c.id === id);
    document.getElementById('catModalTitle').textContent = 'Редактировать категорию';
    document.getElementById('catNameInput').value = cat.name;
    selectedCatEmoji = cat.emoji;
    selectedCatColor = cat.color;
    document.getElementById('deleteCatBtn').style.display = 'block';
  } else {
    document.getElementById('catModalTitle').textContent = 'Новая категория';
    document.getElementById('catNameInput').value = '';
    selectedCatEmoji = EMOJIS[0];
    selectedCatColor = CAT_COLORS[Math.floor(Math.random() * CAT_COLORS.length)];
    document.getElementById('deleteCatBtn').style.display = 'none';
  }
  renderEmojiPicker();
  renderCatColorPicker();
  document.getElementById('catModalBg').classList.add('open');
}

function closeCatModal() { document.getElementById('catModalBg').classList.remove('open'); editCatId = null; }

function saveCat() {
  const name = document.getElementById('catNameInput').value.trim();
  if (!name) { alert('Введите название категории'); return; }
  const type = document.getElementById('catTypeSelect').value;
  if (editCatId) {
    const cat = categories[catManageType].find(c => c.id === editCatId);
    cat.name = name; cat.emoji = selectedCatEmoji; cat.color = selectedCatColor;
    if (type !== catManageType) {
      categories[catManageType] = categories[catManageType].filter(c => c.id !== editCatId);
      cat.id = editCatId;
      categories[type].push(cat);
      transactions.forEach(t => { if (t.category === editCatId) t.type = type; });
      save();
    }
  } else {
    categories[type].push({ id: uid(), name, emoji: selectedCatEmoji, color: selectedCatColor });
  }
  saveCategories(); pushToCloud(); closeCatModal(); render();
}

function deleteCat() {
  if (!editCatId) return;
  const list = categories[catManageType];
  if (list.length <= 1) { alert('Нельзя удалить последнюю категорию этого типа'); return; }
  const count = transactions.filter(t => t.type === catManageType && t.category === editCatId).length;
  if (count > 0) {
    const other = list.find(c => c.id !== editCatId);
    if (!confirm(`По категории есть ${count} операций. Перенести их в «${other.name}»?`)) return;
    transactions.forEach(t => { if (t.type === catManageType && t.category === editCatId) t.category = other.id; });
    save();
    Object.keys(budgets).forEach(mk => { if (budgets[mk] && budgets[mk][editCatId] != null) delete budgets[mk][editCatId]; });
    saveBudgets();
  } else {
    if (!confirm('Удалить категорию?')) return;
  }
  categories[catManageType] = list.filter(c => c.id !== editCatId);
  saveCategories(); pushToCloud(); closeCatModal(); render();
}

/* ============ SERVICE WORKER (офлайн) ============ */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(() => console.log('SW registered'))
      .catch(err => console.warn('SW:', err));
  });
}

/* ============ СТАРТ ============ */
applyTheme();
ensureBudgetsForCurrentMonth();
initFirebase();