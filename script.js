/* ═══════════════════════════════════════════════
   INVESTIFY – MAIN APPLICATION LOGIC
   Vanilla JS · localStorage · No dependencies
═══════════════════════════════════════════════ */

'use strict';

// ──────────────────────────────────────────────
// STOCK DATA (static mock)
// ──────────────────────────────────────────────
const STOCKS = [
  { id: 'RELIANCE',  name: 'Reliance Industries',   ticker: 'RELIANCE',  price: 2847.50, change: 1.23,  mktCap: '19.2L Cr' },
  { id: 'TCS',       name: 'Tata Consultancy Svcs', ticker: 'TCS',       price: 3612.10, change: -0.87, mktCap: '13.2L Cr' },
  { id: 'HDFCBANK',  name: 'HDFC Bank',              ticker: 'HDFCBANK',  price: 1542.75, change: 0.65,  mktCap: '11.7L Cr' },
  { id: 'INFY',      name: 'Infosys',                ticker: 'INFY',      price: 1421.30, change: -1.42, mktCap: '5.9L Cr'  },
  { id: 'ICICIBANK', name: 'ICICI Bank',             ticker: 'ICICIBANK', price: 1098.60, change: 2.14,  mktCap: '7.7L Cr'  },
  { id: 'WIPRO',     name: 'Wipro',                  ticker: 'WIPRO',     price: 468.90,  change: -0.33, mktCap: '2.4L Cr'  },
  { id: 'HINDUNILVR',name: 'Hindustan Unilever',     ticker: 'HINDUNILVR',price: 2367.45, change: 0.91,  mktCap: '5.5L Cr'  },
  { id: 'BAJFINANCE', name: 'Bajaj Finance',         ticker: 'BAJFINANCE',price: 7156.80, change: 1.78,  mktCap: '4.3L Cr'  },
  { id: 'SBIN',      name: 'State Bank of India',    ticker: 'SBIN',      price: 762.35,  change: 3.21,  mktCap: '6.8L Cr'  },
  { id: 'TATAMOTORS',name: 'Tata Motors',            ticker: 'TATAMOTORS',price: 923.70,  change: -2.08, mktCap: '3.4L Cr'  },
  { id: 'KOTAKBANK', name: 'Kotak Mahindra Bank',    ticker: 'KOTAKBANK', price: 1876.50, change: 0.44,  mktCap: '3.7L Cr'  },
  { id: 'LTIM',      name: 'LTIMindtree',            ticker: 'LTIM',      price: 5243.00, change: -1.15, mktCap: '1.5L Cr'  },
  { id: 'ADANIPORTS',name: 'Adani Ports',            ticker: 'ADANIPORTS',price: 1354.20, change: 2.67,  mktCap: '2.9L Cr'  },
  { id: 'SUNPHARMA', name: 'Sun Pharmaceutical',     ticker: 'SUNPHARMA', price: 1687.60, change: 0.58,  mktCap: '4.0L Cr'  },
  { id: 'TITAN',     name: 'Titan Company',          ticker: 'TITAN',     price: 3421.75, change: -0.72, mktCap: '3.0L Cr'  },
  { id: 'DRREDDY',   name: "Dr. Reddy's Labs",       ticker: 'DRREDDY',   price: 5876.30, change: 1.09,  mktCap: '0.97L Cr' },
  { id: 'HCLTECH',   name: 'HCL Technologies',       ticker: 'HCLTECH',   price: 1543.80, change: -0.61, mktCap: '4.2L Cr'  },
  { id: 'MARUTI',    name: 'Maruti Suzuki',           ticker: 'MARUTI',    price: 12340.00,change: 1.54,  mktCap: '3.8L Cr'  },
  { id: 'NESTLEIND', name: 'Nestle India',            ticker: 'NESTLEIND', price: 2198.45, change: 0.27,  mktCap: '2.1L Cr'  },
  { id: 'ONGC',      name: 'Oil & Natural Gas Corp', ticker: 'ONGC',      price: 264.70,  change: 4.12,  mktCap: '3.3L Cr'  },
];

// ──────────────────────────────────────────────
// STATE
// ──────────────────────────────────────────────
let currentUser = null;
let currentView = 'dashboard';
let tradeModal = { stock: null, mode: null }; // mode: 'buy' | 'sell'
let stockFilter = 'all';
let stockSearch = '';

// ──────────────────────────────────────────────
// LOCALSTORAGE HELPERS
// ──────────────────────────────────────────────
const LS = {
  get: key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
  del: key => localStorage.removeItem(key),
};

function usersKey()       { return 'investify_users'; }
function walletKey(email) { return `investify_wallet_${email}`; }
function portKey(email)   { return `investify_portfolio_${email}`; }
function watchKey(email)  { return `investify_watchlist_${email}`; }
function txnKey(email)    { return `investify_txns_${email}`; }

function getWallet()    { return LS.get(walletKey(currentUser.email)) ?? 10000; }
function getPortfolio() { return LS.get(portKey(currentUser.email))   ?? {}; }
function getWatchlist() { return LS.get(watchKey(currentUser.email))  ?? []; }
function getTxns()      { return LS.get(txnKey(currentUser.email))    ?? []; }

function saveWallet(v)    { LS.set(walletKey(currentUser.email), v); }
function savePortfolio(p) { LS.set(portKey(currentUser.email), p); }
function saveWatchlist(w) { LS.set(watchKey(currentUser.email), w); }
function saveTxns(t)      { LS.set(txnKey(currentUser.email), t); }

// ──────────────────────────────────────────────
// FORMAT HELPERS
// ──────────────────────────────────────────────
const fmt = n => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtShort = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
function stockById(id) { return STOCKS.find(s => s.id === id); }

// ──────────────────────────────────────────────
// AUTH
// ──────────────────────────────────────────────
function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  document.getElementById('login-form').classList.toggle('active', tab === 'login');
  document.getElementById('signup-form').classList.toggle('active', tab === 'signup');
  document.getElementById('login-error').classList.add('hidden');
  document.getElementById('signup-error').classList.add('hidden');
}

function handleSignup() {
  const name     = document.getElementById('signup-name').value.trim();
  const email    = document.getElementById('signup-email').value.trim().toLowerCase();
  const password = document.getElementById('signup-password').value;
  const errEl    = document.getElementById('signup-error');

  errEl.classList.add('hidden');

  if (!name || !email || !password) return showErr(errEl, 'All fields are required.');
  if (!/\S+@\S+\.\S+/.test(email)) return showErr(errEl, 'Please enter a valid email.');
  if (password.length < 6) return showErr(errEl, 'Password must be at least 6 characters.');

  const users = LS.get(usersKey()) ?? {};
  if (users[email]) return showErr(errEl, 'This email is already registered.');

  users[email] = { name, email, password };
  LS.set(usersKey(), users);

  showToast('Account created! Please login.', 'success');
  switchAuthTab('login');
  document.getElementById('login-email').value = email;
}

function handleLogin() {
  const email    = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const errEl    = document.getElementById('login-error');

  errEl.classList.add('hidden');

  if (!email || !password) return showErr(errEl, 'Please enter your email and password.');

  const users = LS.get(usersKey()) ?? {};
  const user  = users[email];

  if (!user || user.password !== password) return showErr(errEl, 'Invalid email or password.');

  currentUser = user;
  LS.set('investify_session', email);
  showApp();
}

function handleLogout() {
  currentUser = null;
  LS.del('investify_session');
  document.getElementById('app-shell').classList.add('hidden');
  document.getElementById('auth-screen').classList.remove('hidden');
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
  closeSidebar();
  showToast('Logged out successfully.', 'success');
}

function showErr(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

// ──────────────────────────────────────────────
// APP INIT
// ──────────────────────────────────────────────
function showApp() {
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');

  // Populate sidebar user info
  const initials = currentUser.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  document.getElementById('sidebar-avatar').textContent = initials;
  document.getElementById('sidebar-name').textContent   = currentUser.name.split(' ')[0];
  document.getElementById('sidebar-email').textContent  = currentUser.email;
  document.getElementById('dash-name').textContent      = currentUser.name.split(' ')[0];

  navigateTo('dashboard');
}

function restoreSession() {
  const email = LS.get('investify_session');
  if (!email) return;
  const users = LS.get(usersKey()) ?? {};
  if (users[email]) {
    currentUser = users[email];
    showApp();
  }
}

// ──────────────────────────────────────────────
// NAVIGATION
// ──────────────────────────────────────────────
function navigateTo(view) {
  currentView = view;

  // Update nav items
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });

  // Show/hide views
  document.querySelectorAll('.view').forEach(el => {
    el.classList.toggle('active', el.id === `view-${view}`);
  });

  // Render view content
  switch (view) {
    case 'dashboard':    renderDashboard();    break;
    case 'markets':      renderMarkets();      break;
    case 'portfolio':    renderPortfolio();    break;
    case 'watchlist':    renderWatchlist();    break;
    case 'transactions': renderTransactions(); break;
  }

  closeSidebar();
}

// ──────────────────────────────────────────────
// DASHBOARD
// ──────────────────────────────────────────────
function renderDashboard() {
  const wallet    = getWallet();
  const portfolio = getPortfolio();

  let totalInvested  = 0;
  let currentPortVal = 0;

  Object.values(portfolio).forEach(h => {
    totalInvested  += h.avgPrice * h.qty;
    const stock     = stockById(h.stockId);
    currentPortVal += stock ? stock.price * h.qty : h.avgPrice * h.qty;
  });

  const pnl     = currentPortVal - totalInvested;
  const pnlPct  = totalInvested > 0 ? (pnl / totalInvested * 100) : 0;
  const total   = wallet + currentPortVal;

  document.getElementById('dash-wallet').textContent       = fmt(wallet);
  document.getElementById('dash-portfolio-val').textContent = fmt(currentPortVal);
  document.getElementById('dash-total').textContent        = fmt(total);

  const pnlEl = document.getElementById('dash-pnl');
  pnlEl.textContent = `P&L: ${pnl >= 0 ? '+' : ''}${fmt(pnl)} (${pnl >= 0 ? '+' : ''}${pnlPct.toFixed(2)}%)`;
  pnlEl.style.color = pnl >= 0 ? 'var(--green-dark)' : 'var(--red)';

  // Top movers: 6 biggest absolute change
  const movers = [...STOCKS].sort((a, b) => Math.abs(b.change) - Math.abs(a.change)).slice(0, 6);
  const moversEl = document.getElementById('dash-movers');
  moversEl.innerHTML = movers.map(s => `
    <div class="mover-card" onclick="openChartModal('${s.id}')" style="cursor:pointer">
      <div class="mover-name">${s.name}</div>
      <div class="mover-price">${fmt(s.price)}</div>
      <span class="mover-change ${s.change >= 0 ? 'up' : 'down'}">
        ${s.change >= 0 ? '▲' : '▼'} ${Math.abs(s.change).toFixed(2)}%
      </span>
    </div>
  `).join('');
}

// ──────────────────────────────────────────────
// MARKETS
// ──────────────────────────────────────────────
function renderMarkets() {
  const watchlist = getWatchlist();
  let stocks = [...STOCKS];

  // Filter by tab
  if (stockFilter === 'gainers') stocks = stocks.filter(s => s.change > 0);
  if (stockFilter === 'losers')  stocks = stocks.filter(s => s.change < 0);

  // Filter by search
  if (stockSearch) {
    const q = stockSearch.toLowerCase();
    stocks = stocks.filter(s => s.name.toLowerCase().includes(q) || s.ticker.toLowerCase().includes(q));
  }

  document.getElementById('stocks-tbody').innerHTML = stocks.map(s => {
    const inWatch = watchlist.includes(s.id);
    return `
      <tr onclick="if(!event.target.closest('button')) openChartModal('${s.id}')" style="cursor:pointer" class="stock-row">
        <td>
          <div class="stock-name-cell">${s.name}</div>
          <span class="stock-ticker">${s.ticker}</span>
        </td>
        <td class="price-cell">${fmt(s.price)}</td>
        <td>
          <span class="change-badge ${s.change >= 0 ? 'up' : 'down'}">
            ${s.change >= 0 ? '▲' : '▼'} ${Math.abs(s.change).toFixed(2)}%
          </span>
        </td>
        <td>${s.mktCap}</td>
        <td>
          <div class="action-cell">
            <button class="btn-buy" onclick="openBuyModal('${s.id}')">Buy</button>
            <button class="btn-watch ${inWatch ? 'active' : ''}" onclick="toggleWatchlist('${s.id}')" title="${inWatch ? 'Remove from watchlist' : 'Add to watchlist'}">
              ${inWatch ? '★' : '☆'}
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('') || `<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--text-muted)">No stocks found</td></tr>`;
}

function filterStocks() {
  stockSearch = document.getElementById('stock-search').value;
  renderMarkets();
}

function setStockFilter(filter, btn) {
  stockFilter = filter;
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderMarkets();
}

// ──────────────────────────────────────────────
// PORTFOLIO
// ──────────────────────────────────────────────
function renderPortfolio() {
  const portfolio = getPortfolio();
  const holdings  = Object.values(portfolio);

  const statsRow   = document.getElementById('portfolio-stats-row');
  const emptyEl    = document.getElementById('portfolio-empty');
  const tableWrap  = document.getElementById('portfolio-table-wrap');
  const tbody      = document.getElementById('portfolio-tbody');

  if (holdings.length === 0) {
    emptyEl.classList.remove('hidden');
    tableWrap.classList.add('hidden');
    statsRow.innerHTML = '';
    return;
  }

  emptyEl.classList.add('hidden');
  tableWrap.classList.remove('hidden');

  let totalInvested = 0;
  let currentVal    = 0;

  holdings.forEach(h => {
    totalInvested += h.avgPrice * h.qty;
    const stock    = stockById(h.stockId);
    currentVal    += stock ? stock.price * h.qty : h.avgPrice * h.qty;
  });

  const pnl    = currentVal - totalInvested;
  const pnlPct = totalInvested > 0 ? (pnl / totalInvested * 100) : 0;

  statsRow.innerHTML = `
    <div class="stat-card wallet-card">
      <div class="stat-label">Total Invested</div>
      <div class="stat-value">${fmt(totalInvested)}</div>
      <div class="stat-footer">${holdings.length} stock${holdings.length > 1 ? 's' : ''}</div>
    </div>
    <div class="stat-card portfolio-card">
      <div class="stat-label">Current Value</div>
      <div class="stat-value">${fmt(currentVal)}</div>
      <div class="stat-footer" style="color:${pnl >= 0 ? 'var(--green-dark)' : 'var(--red)'}">
        ${pnl >= 0 ? '▲' : '▼'} ${fmt(Math.abs(pnl))} (${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(2)}%)
      </div>
    </div>
    <div class="stat-card total-card">
      <div class="stat-label">Net P&L</div>
      <div class="stat-value" style="color:${pnl >= 0 ? 'var(--green-dark)' : 'var(--red)'}">${pnl >= 0 ? '+' : ''}${fmt(pnl)}</div>
      <div class="stat-footer">${pnl >= 0 ? '📈 In profit' : '📉 In loss'}</div>
    </div>
  `;

  tbody.innerHTML = holdings.map(h => {
    const stock      = stockById(h.stockId);
    const currPrice  = stock ? stock.price : h.avgPrice;
    const invested   = h.avgPrice * h.qty;
    const currVal    = currPrice * h.qty;
    const holdPnl    = currVal - invested;
    const holdPct    = (holdPnl / invested * 100);
    const pnlClass   = holdPnl >= 0 ? 'pnl-pos' : 'pnl-neg';
    const pnlSign    = holdPnl >= 0 ? '+' : '';

    return `
      <tr onclick="if(!event.target.closest('button')) openChartModal('${h.stockId}')" style="cursor:pointer" class="stock-row">
        <td>
          <div class="stock-name-cell">${h.name}</div>
          <span class="stock-ticker">${h.stockId}</span>
        </td>
        <td>${h.qty}</td>
        <td class="price-cell">${fmt(h.avgPrice)}</td>
        <td class="price-cell">${fmt(currPrice)}</td>
        <td class="price-cell">${fmt(invested)}</td>
        <td class="price-cell">${fmt(currVal)}</td>
        <td class="${pnlClass}">${pnlSign}${fmt(holdPnl)}<br><small>${pnlSign}${holdPct.toFixed(2)}%</small></td>
        <td>
          <button class="btn-sell" onclick="openSellModal('${h.stockId}')">Sell</button>
        </td>
      </tr>
    `;
  }).join('');
}

// ──────────────────────────────────────────────
// WATCHLIST
// ──────────────────────────────────────────────
function toggleWatchlist(stockId) {
  let watchlist = getWatchlist();
  const idx = watchlist.indexOf(stockId);

  if (idx === -1) {
    watchlist.push(stockId);
    showToast('Added to watchlist ⭐', 'success');
  } else {
    watchlist.splice(idx, 1);
    showToast('Removed from watchlist', '');
  }

  saveWatchlist(watchlist);

  if (currentView === 'markets')   renderMarkets();
  if (currentView === 'watchlist') renderWatchlist();
}

function renderWatchlist() {
  const watchlist = getWatchlist();
  const emptyEl   = document.getElementById('watchlist-empty');
  const tableEl   = document.getElementById('watchlist-table-wrap');
  const tbody     = document.getElementById('watchlist-tbody');

  if (watchlist.length === 0) {
    emptyEl.classList.remove('hidden');
    tableEl.querySelector('thead').style.display = 'none';
    tbody.innerHTML = '';
    return;
  }

  emptyEl.classList.add('hidden');
  tableEl.querySelector('thead').style.display = '';

  tbody.innerHTML = watchlist.map(id => {
    const s = stockById(id);
    if (!s) return '';
    return `
      <tr onclick="if(!event.target.closest('button')) openChartModal('${s.id}')" style="cursor:pointer" class="stock-row">
        <td>
          <div class="stock-name-cell">${s.name}</div>
          <span class="stock-ticker">${s.ticker}</span>
        </td>
        <td class="price-cell">${fmt(s.price)}</td>
        <td>
          <span class="change-badge ${s.change >= 0 ? 'up' : 'down'}">
            ${s.change >= 0 ? '▲' : '▼'} ${Math.abs(s.change).toFixed(2)}%
          </span>
        </td>
        <td>${s.mktCap}</td>
        <td>
          <div class="action-cell">
            <button class="btn-buy" onclick="openBuyModal('${s.id}')">Buy</button>
            <button class="btn-sell btn-watch active" onclick="toggleWatchlist('${s.id}')" title="Remove">★ Remove</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// ──────────────────────────────────────────────
// TRANSACTIONS
// ──────────────────────────────────────────────
function renderTransactions() {
  const txns    = getTxns();
  const emptyEl = document.getElementById('txn-empty');
  const tableEl = document.getElementById('txn-table-wrap');
  const tbody   = document.getElementById('txn-tbody');

  if (txns.length === 0) {
    emptyEl.classList.remove('hidden');
    tableEl.classList.add('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  tableEl.classList.remove('hidden');

  tbody.innerHTML = [...txns].reverse().map(t => {
    const isBuy = t.type === 'BUY';
    return `
      <tr>
        <td style="font-family:var(--font-mono);font-size:12px;color:var(--text-muted)">${formatDate(t.date)}</td>
        <td>
          <div class="stock-name-cell">${t.name}</div>
          <span class="stock-ticker">${t.stockId}</span>
        </td>
        <td>
          <span class="change-badge ${isBuy ? 'up' : 'down'}">${t.type}</span>
        </td>
        <td>${t.qty}</td>
        <td class="price-cell">${fmt(t.price)}</td>
        <td class="price-cell" style="font-weight:700">${fmt(t.total)}</td>
      </tr>
    `;
  }).join('');
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
       + ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// ──────────────────────────────────────────────
// TRADE MODAL
// ──────────────────────────────────────────────
function openBuyModal(stockId) {
  const stock = stockById(stockId);
  if (!stock) return;

  tradeModal = { stock, mode: 'buy' };
  document.getElementById('modal-title').textContent   = 'Buy Stock';
  document.getElementById('modal-company').textContent  = stock.name;
  document.getElementById('modal-price').textContent   = fmt(stock.price);
  document.getElementById('modal-wallet').textContent  = fmt(getWallet());
  document.getElementById('modal-qty').value           = 1;
  document.getElementById('modal-confirm-btn').textContent = 'Confirm Buy';
  document.getElementById('modal-confirm-btn').style.background = 'var(--green-primary)';
  document.getElementById('modal-error').classList.add('hidden');
  document.getElementById('modal-holdings-row').classList.add('hidden');
  document.getElementById('modal-wallet-row').classList.remove('hidden');
  updateModalTotal();
  document.getElementById('trade-modal').classList.remove('hidden');
}

function openSellModal(stockId) {
  const stock     = stockById(stockId);
  const portfolio = getPortfolio();
  const holding   = portfolio[stockId];
  if (!stock || !holding) return;

  tradeModal = { stock, mode: 'sell' };
  document.getElementById('modal-title').textContent    = 'Sell Stock';
  document.getElementById('modal-company').textContent   = stock.name;
  document.getElementById('modal-price').textContent    = fmt(stock.price);
  document.getElementById('modal-holdings').textContent = `${holding.qty} shares`;
  document.getElementById('modal-qty').value            = 1;
  document.getElementById('modal-confirm-btn').textContent  = 'Confirm Sell';
  document.getElementById('modal-confirm-btn').style.background = 'var(--red)';
  document.getElementById('modal-error').classList.add('hidden');
  document.getElementById('modal-wallet-row').classList.add('hidden');
  document.getElementById('modal-holdings-row').classList.remove('hidden');
  updateModalTotal();
  document.getElementById('trade-modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('trade-modal').classList.add('hidden');
  tradeModal = { stock: null, mode: null };
}

function closeModalOutside(e) {
  if (e.target === document.getElementById('trade-modal')) closeModal();
}

function changeQty(delta) {
  const input = document.getElementById('modal-qty');
  const val   = Math.max(1, (parseInt(input.value) || 1) + delta);
  input.value = val;
  updateModalTotal();
}

function updateModalTotal() {
  if (!tradeModal.stock) return;
  const qty   = parseInt(document.getElementById('modal-qty').value) || 0;
  const total = qty * tradeModal.stock.price;
  document.getElementById('modal-total').textContent = fmt(total);
}

function confirmTrade() {
  const { stock, mode } = tradeModal;
  if (!stock || !mode) return;

  const qty      = parseInt(document.getElementById('modal-qty').value) || 0;
  const errEl    = document.getElementById('modal-error');
  errEl.classList.add('hidden');

  if (qty < 1) return showErr(errEl, 'Quantity must be at least 1.');

  const total = qty * stock.price;

  if (mode === 'buy') {
    const wallet = getWallet();
    if (total > wallet) return showErr(errEl, `Insufficient balance. Need ${fmt(total)}, have ${fmt(wallet)}.`);

    // Deduct wallet
    saveWallet(wallet - total);

    // Update portfolio (avg price)
    const portfolio = getPortfolio();
    if (portfolio[stock.id]) {
      const existing  = portfolio[stock.id];
      const newQty    = existing.qty + qty;
      const newAvg    = (existing.avgPrice * existing.qty + total) / newQty;
      portfolio[stock.id] = { ...existing, qty: newQty, avgPrice: newAvg };
    } else {
      portfolio[stock.id] = { stockId: stock.id, name: stock.name, qty, avgPrice: stock.price };
    }
    savePortfolio(portfolio);

    // Record txn
    recordTxn({ type: 'BUY', stockId: stock.id, name: stock.name, qty, price: stock.price, total });
    showToast(`Bought ${qty} share${qty > 1 ? 's' : ''} of ${stock.ticker} ✅`, 'success');

  } else if (mode === 'sell') {
    const portfolio = getPortfolio();
    const holding   = portfolio[stock.id];
    if (!holding) return showErr(errEl, 'You do not own this stock.');
    if (qty > holding.qty) return showErr(errEl, `You only have ${holding.qty} shares.`);

    // Add to wallet
    saveWallet(getWallet() + total);

    // Update portfolio
    if (qty === holding.qty) {
      delete portfolio[stock.id];
    } else {
      portfolio[stock.id] = { ...holding, qty: holding.qty - qty };
    }
    savePortfolio(portfolio);

    // Record txn
    recordTxn({ type: 'SELL', stockId: stock.id, name: stock.name, qty, price: stock.price, total });
    showToast(`Sold ${qty} share${qty > 1 ? 's' : ''} of ${stock.ticker} ✅`, 'success');
  }

  closeModal();

  // Re-render current view
  if (currentView === 'dashboard')   renderDashboard();
  if (currentView === 'markets')     renderMarkets();
  if (currentView === 'portfolio')   renderPortfolio();
  if (currentView === 'watchlist')   renderWatchlist();
  if (currentView === 'transactions') renderTransactions();
}

function recordTxn(txn) {
  const txns = getTxns();
  txns.push({ ...txn, date: new Date().toISOString() });
  saveTxns(txns);
}

// ──────────────────────────────────────────────
// SIDEBAR MOBILE TOGGLE
// ──────────────────────────────────────────────
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('open');

  // overlay
  let overlay = document.getElementById('sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'sidebar-overlay';
    overlay.className = 'sidebar-overlay';
    overlay.onclick = closeSidebar;
    document.body.appendChild(overlay);
  }
  overlay.classList.toggle('active', sidebar.classList.contains('open'));
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  const overlay = document.getElementById('sidebar-overlay');
  if (overlay) overlay.classList.remove('active');
}

// ──────────────────────────────────────────────
// TOAST
// ──────────────────────────────────────────────
let toastTimer = null;

function showToast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className   = `toast toast-show${type ? ' toast-' + type : ''}`;

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('toast-show');
    el.classList.add('toast-hide');
    setTimeout(() => el.classList.add('hidden'), 300);
  }, 2800);
}

// ──────────────────────────────────────────────
// KEYBOARD SHORTCUTS
// ──────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ──────────────────────────────────────────────
// CHART MODAL
// ──────────────────────────────────────────────
let chartInstance = null;

function generateMockHistory(currentPrice) {
  const history = [];
  let price = currentPrice * (1 - (Math.random() * 0.1 - 0.05));
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    history.push({
      date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      price: price
    });
    price = price * (1 + (Math.random() * 0.04 - 0.02));
  }
  history[history.length - 1].price = currentPrice;
  return history;
}

function openChartModal(stockId) {
  const stock = stockById(stockId);
  if (!stock) return;

  document.getElementById('chart-modal-title').textContent = stock.name;
  document.getElementById('chart-modal-ticker').textContent = stock.ticker;

  const history = generateMockHistory(stock.price);
  
  const ctx = document.getElementById('stockChart').getContext('2d');
  
  if (chartInstance) {
    chartInstance.destroy();
  }

  const isUp = stock.change >= 0;
  const color = isUp ? '#10b981' : '#ef4444';
  const bgColor = isUp ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)';

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: history.map(h => h.date),
      datasets: [{
        label: 'Price (₹)',
        data: history.map(h => h.price),
        borderColor: color,
        backgroundColor: bgColor,
        borderWidth: 2,
        fill: true,
        tension: 0.1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          ticks: { callback: function(val) { return '₹' + val.toFixed(2); } }
        }
      }
    }
  });

  document.getElementById('chart-modal').classList.remove('hidden');
}

function closeChartModal() {
  document.getElementById('chart-modal').classList.add('hidden');
}

function closeChartModalOutside(e) {
  if (e.target === document.getElementById('chart-modal')) closeChartModal();
}

// ──────────────────────────────────────────────
// MARKET SIMULATION
// ──────────────────────────────────────────────
function initMarket() {
  // Initialize 'openPrice' to allow us to calculate daily change correctly as prices fluctuate
  STOCKS.forEach(s => {
    s.openPrice = s.price / (1 + s.change / 100);
  });

  // Re-render interval
  setInterval(() => {
    STOCKS.forEach(s => {
      // Randomly fluctuate price by -0.2% to +0.2%
      const fluctuation = 1 + (Math.random() * 0.004 - 0.002);
      s.price = s.price * fluctuation;
      // Recalculate daily percentage change
      s.change = ((s.price - s.openPrice) / s.openPrice) * 100;
    });

    if (currentUser) {
      if (currentView === 'dashboard')   renderDashboard();
      if (currentView === 'markets')     renderMarkets();
      if (currentView === 'portfolio')   renderPortfolio();
      if (currentView === 'watchlist')   renderWatchlist();
      
      // Update modal dynamically if it is open
      if (document.getElementById('trade-modal') && !document.getElementById('trade-modal').classList.contains('hidden') && tradeModal.stock) {
        document.getElementById('modal-price').textContent = '₹' + Number(tradeModal.stock.price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        updateModalTotal();
      }
    }
  }, 4000); // Fluctuates every 4 seconds
}

// ──────────────────────────────────────────────
// BOOTSTRAP
// ──────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  initMarket();
  restoreSession();
});
