/*
 * UI controller for the non-custodial testnet wallet.
 * Wires the onboarding gate, home/wallet/me screens and every action to a
 * distinct, real handler (no more "same message for every click").
 */
(function () {
  'use strict';

  const LANG_KEY = 'ncw.lang';

  const state = {
    keys: null,
    activeChain: 'base',
    balances: {},
    history: {},
    balanceVisible: true,
    pendingPhrase: '',
    pendingPassword: '',
    language: localStorage.getItem(LANG_KEY) || 'en'
  };

  const el = {};
  let toastTimer;

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    cacheElements();
    if (!libsReady()) {
      el.bootError.hidden = false;
      el.gate.hidden = true;
      return;
    }
    bindGate();
    bindApp();
    applyLanguage();
    if (WalletCore.walletExists()) showGateView('unlock');
    else if (localStorage.getItem(LANG_KEY)) showGateView('welcome');
    else showGateView('language');
  }

  function libsReady() {
    return !!(window.ethers && window.solanaWeb3 && window.StellarSdk && window.QRCode && window.WalletCore && window.Chains && window.Ens);
  }

  function cacheElements() {
    const ids = [
      'bootError', 'gate', 'gateTitle', 'gateSub', 'welcomeActions', 'unlockForm', 'createForm',
      'seedReveal', 'importForm', 'seedGrid', 'seedSaved', 'finishCreateBtn', 'createError',
      'importError', 'unlockError', 'createBtn', 'importBtn', 'resetWalletBtn', 'appShell',
      'greetingName', 'profileName', 'assetGrid', 'walletChains', 'homeHistory', 'balanceValue',
      'ngnBalance', 'balanceLabel', 'activeIcon', 'toggleBalance', 'modalBackdrop', 'modalContent',
      'modalClose', 'toast', 'chainPills',
      'languageView', 'langPickerBtn', 'langPickerLabel', 'langList', 'langContinueBtn', 'changeLangBtn', 'welcomeLangLabel'
    ];
    ids.forEach((id) => { el[id] = document.getElementById(id); });
  }

  /* ============================ helpers ============================ */

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function shortAddr(address, size) {
    const n = size || 4;
    const value = String(address || '');
    if (value.length <= n * 2 + 3) return value;
    return value.slice(0, n) + '…' + value.slice(-n);
  }

  function trimAmount(input) {
    const num = Number(input);
    if (!Number.isFinite(num)) return String(input);
    if (num === 0) return '0';
    const fixed = num.toFixed(6).replace(/\.?0+$/, '');
    return fixed || '0';
  }

  function timeAgo(timestamp) {
    if (!timestamp) return '';
    const diff = Math.max(0, Date.now() - timestamp);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + 'm ago';
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + 'h ago';
    const days = Math.floor(hours / 24);
    if (days < 7) return days + 'd ago';
    return new Date(timestamp).toLocaleDateString();
  }

  function coinIcon(chain) {
    return { base: '■', solana: '≋', stellar: '✧' }[chain] || '◈';
  }

  function accounts() {
    if (state.keys) return state.keys;
    return null;
  }

  function addressList() {
    const stored = WalletCore.storedAddresses() || {};
    if (!state.keys) return stored;
    return {
      base: state.keys.evm.address,
      solana: state.keys.solana.address,
      stellar: state.keys.stellar.address
    };
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2800);
  }

  function copyText(text) {
    const done = () => showToast('Copied to clipboard.');
    const fallback = () => {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.focus();
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        showToast(ok ? 'Copied to clipboard.' : 'Copy failed.');
      } catch (err) {
        showToast('Copy failed.');
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  function humanizeError(err) {
    if (!err) return 'Something went wrong.';
    const raw = String(err.shortMessage || err.message || err).trim();
    const lower = raw.toLowerCase();
    if (lower.includes('insufficient funds')) return 'Insufficient funds to cover the amount plus the network fee.';
    if (lower.includes('debit an account') || lower.includes('prior credit')) return 'This Solana account has no SOL yet. Use the faucet first.';
    if ((err.response && err.response.status === 404) || lower.includes('account not found')) return 'This Stellar account is not funded on testnet yet. Use the faucet first.';
    if (err.response && err.response.data && err.response.data.extras && err.response.data.extras.result_codes) {
      return 'Stellar rejected the transaction: ' + JSON.stringify(err.response.data.extras.result_codes);
    }
    if (lower.includes('network') || lower.includes('fetch')) return 'Network error. Check your connection and try again.';
    return raw.length > 190 ? raw.slice(0, 190) + '…' : raw;
  }

  /* ============================ gate ============================ */

  function showGateView(view) {
    el.gate.hidden = false;
    el.appShell.hidden = true;
    el.languageView.hidden = view !== 'language';
    el.welcomeActions.hidden = view !== 'welcome';
    el.unlockForm.hidden = view !== 'unlock';
    el.createForm.hidden = view !== 'create';
    el.seedReveal.hidden = view !== 'seed';
    el.importForm.hidden = view !== 'import';

    const isLanguage = view === 'language';
    el.gateTitle.hidden = isLanguage;
    el.gateSub.hidden = isLanguage;

    const titles = {
      welcome: ['Flash Wallet', 'Non-custodial · Testnet only'],
      unlock: ['Welcome back', 'Unlock your wallet'],
      create: ['Create wallet', 'Choose a password to encrypt your seed phrase'],
      seed: ['Your seed phrase', 'Write it down in order and keep it offline'],
      import: ['Import wallet', 'Restore from an existing seed phrase']
    };
    const [title, sub] = titles[view] || titles.welcome;
    el.gateTitle.textContent = title;
    el.gateSub.textContent = sub;
    if (!isLanguage) {
      el.langList.hidden = true;
      el.langPickerBtn.setAttribute('aria-expanded', 'false');
    }

    if (view === 'unlock') {
      document.getElementById('unlockPassword').value = '';
      el.unlockError.hidden = true;
      setTimeout(() => document.getElementById('unlockPassword').focus(), 50);
    }
    if (view === 'create') {
      document.getElementById('createPassword').value = '';
      document.getElementById('createPassword2').value = '';
      el.createError.hidden = true;
    }
    if (view === 'import') el.importError.hidden = true;
  }

  function applyLanguage() {
    const label = state.language === 'en' ? 'English'
      : state.language === 'es' ? 'Español'
      : state.language === 'fr' ? 'Français'
      : state.language === 'pt' ? 'Português'
      : state.language === 'de' ? 'Deutsch'
      : state.language === 'ar' ? 'العربية'
      : 'English';
    el.langPickerLabel.textContent = label;
    if (el.welcomeLangLabel) el.welcomeLangLabel.textContent = label;
    document.querySelectorAll('.lang-option').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === state.language);
    });
  }

  function showFlashNotice(onContinue) {
    openNoticeModal(
      '<div class="notice-mark">⚠</div>' +
      '<h2>Flash Notice</h2>' +
      '<p class="lead notice-copy">Never submit your recovery phrase, private key, wallet password or authentication codes. Flash support will never ask for them.</p>' +
      '<button class="primary-button" id="flashNoticeOk" type="button">I understand</button>',
      (root) => {
        root.querySelector('#flashNoticeOk').onclick = () => {
          closeModal();
          onContinue();
        };
      }
    );
  }

  function bindGate() {
    el.langPickerBtn.addEventListener('click', () => {
      const open = el.langList.hidden;
      el.langList.hidden = !open;
      el.langPickerBtn.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.lang-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.language = btn.dataset.lang;
        localStorage.setItem(LANG_KEY, state.language);
        applyLanguage();
        el.langList.hidden = true;
        el.langPickerBtn.setAttribute('aria-expanded', 'false');
      });
    });
    el.langContinueBtn.addEventListener('click', () => {
      localStorage.setItem(LANG_KEY, state.language);
      showGateView('welcome');
    });
    el.changeLangBtn.addEventListener('click', () => showGateView('language'));

    el.createBtn.addEventListener('click', () => showGateView('create'));
    el.importBtn.addEventListener('click', () => showGateView('import'));
    document.querySelectorAll('[data-gate-back]').forEach((btn) => {
      btn.addEventListener('click', () => showGateView('welcome'));
    });
    document.querySelectorAll('[data-gate-lang]').forEach((btn) => {
      btn.addEventListener('click', () => showGateView('language'));
    });
    el.seedSaved.addEventListener('change', (e) => { el.finishCreateBtn.disabled = !e.target.checked; });

    document.getElementById('createForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const p1 = document.getElementById('createPassword').value;
      const p2 = document.getElementById('createPassword2').value;
      if (p1.length < 8) return showFormError(el.createError, 'Password must be at least 8 characters.');
      if (p1 !== p2) return showFormError(el.createError, 'Passwords do not match.');
      el.createError.hidden = true;
      state.pendingPassword = p1;
      state.pendingPhrase = WalletCore.generateMnemonic(12);
      renderSeedGrid(el.seedGrid, state.pendingPhrase);
      el.seedSaved.checked = false;
      el.finishCreateBtn.disabled = true;
      showGateView('seed');
    });

    el.finishCreateBtn.addEventListener('click', async () => {
      el.finishCreateBtn.disabled = true;
      el.finishCreateBtn.textContent = 'Creating…';
      try {
        const keys = await WalletCore.createWallet(state.pendingPhrase, state.pendingPassword);
        state.pendingPhrase = '';
        state.pendingPassword = '';
        showFlashNotice(() => {
          enterApp(keys);
          showToast('Wallet created.');
        });
      } catch (err) {
        el.finishCreateBtn.disabled = false;
        el.finishCreateBtn.textContent = 'Create wallet';
        showToast(err.message || 'Could not create wallet.');
      }
    });

    document.getElementById('importForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const phrase = document.getElementById('importMnemonic').value;
      const p1 = document.getElementById('importPassword').value;
      const p2 = document.getElementById('importPassword2').value;
      if (!WalletCore.isValidMnemonic(phrase)) return showFormError(el.importError, 'That seed phrase is not valid. Check the words and order.');
      if (p1.length < 8) return showFormError(el.importError, 'Password must be at least 8 characters.');
      if (p1 !== p2) return showFormError(el.importError, 'Passwords do not match.');
      el.importError.hidden = true;
      const btn = e.submitter || e.target.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Importing…'; }
      try {
        const keys = await WalletCore.createWallet(WalletCore.normalizePhrase(phrase), p1);
        showFlashNotice(() => {
          enterApp(keys);
          showToast('Wallet imported.');
        });
      } catch (err) {
        showFormError(el.importError, err.message || 'Could not import wallet.');
        if (btn) { btn.disabled = false; btn.textContent = 'Import wallet'; }
      }
    });

    el.unlockForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = document.getElementById('unlockPassword').value;
      const btn = e.target.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Unlocking…';
      try {
        const keys = await WalletCore.unlock(password);
        enterApp(keys);
      } catch (err) {
        showFormError(el.unlockError, err.message || 'Could not unlock.');
        btn.disabled = false;
        btn.textContent = 'Unlock wallet';
      }
    });

    el.resetWalletBtn.addEventListener('click', () => {
      openModal(
        '<h2>Reset wallet</h2>' +
        '<div class="status err">This erases the encrypted seed phrase on this device. Make sure you have your backup first.</div>' +
        '<div class="actions"><button class="secondary-button" id="resetCancel" type="button">Cancel</button>' +
        '<button class="primary-button" id="resetGo" type="button" style="background:#ef626c;color:#fff">Erase</button></div>',
        (root) => {
          root.querySelector('#resetCancel').onclick = closeModal;
          root.querySelector('#resetGo').onclick = () => {
            WalletCore.deleteWallet();
            closeModal();
            showGateView('welcome');
            showToast('Wallet erased from this device.');
          };
        }
      );
    });
  }

  function showFormError(node, message) {
    node.textContent = message;
    node.hidden = false;
  }

  function renderSeedGrid(node, phrase) {
    node.innerHTML = phrase.split(' ').map((word, i) => (
      '<div class="seed-word"><b>' + (i + 1) + '</b>' + esc(word) + '</div>'
    )).join('');
  }

  /* ============================ app ============================ */

  function enterApp(keys) {
    state.keys = keys;
    state.activeChain = 'base';
    state.balances = {};
    state.history = {};
    closeModal();
    el.gate.hidden = true;
    el.appShell.hidden = false;
    showScreen('home');
    renderAssets();
    renderWalletChains();
    updateBalanceCard();
    renderHomeHistory();
    refreshAll();
  }

  function bindApp() {
    document.querySelectorAll('.nav-item').forEach((item) => {
      item.addEventListener('click', () => showScreen(item.dataset.screen));
    });
    el.toggleBalance.addEventListener('click', () => {
      state.balanceVisible = !state.balanceVisible;
      el.toggleBalance.textContent = state.balanceVisible ? '◉' : '⊘';
      renderAssets();
      updateBalanceCard();
      renderWalletChains();
    });
    el.modalClose.addEventListener('click', () => { if (!el.modalBackdrop._blockClose) closeModal(); });
    el.modalBackdrop.addEventListener('click', (e) => { if (e.target === el.modalBackdrop && !el.modalBackdrop._blockClose) closeModal(); });
    el.appShell.addEventListener('click', onAppClick);
  }

  function onAppClick(e) {
    const sendBtn = e.target.closest('[data-chain-send]');
    if (sendBtn) return openSendModal(sendBtn.dataset.chainSend);
    const receiveBtn = e.target.closest('[data-chain-receive]');
    if (receiveBtn) return openReceiveModal(receiveBtn.dataset.chainReceive);
    const faucetBtn = e.target.closest('[data-chain-faucet]');
    if (faucetBtn) return requestFaucet(faucetBtn.dataset.chainFaucet);
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) return copyText(copyBtn.dataset.copy);
    const chainBtn = e.target.closest('[data-chain]');
    if (chainBtn) return setActiveChain(chainBtn.dataset.chain);
    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) return handleAction(actionBtn.dataset.action);
  }

  function handleAction(action) {
    switch (action) {
      case 'send': return openSendModal(state.activeChain);
      case 'receive': return openReceiveModal(state.activeChain);
      case 'refresh': return refreshWithToast();
      case 'transactions': return openHistoryModal(state.activeChain);
      case 'reveal': return openRevealModal();
      case 'lock': return lockWallet();
      case 'password': return openChangePasswordModal();
      case 'networks': return openNetworksModal();
      case 'about': return openAboutModal();
      case 'delete': return openDeleteModal();
      default: return showToast('Action unavailable.');
    }
  }

  function showScreen(name) {
    document.querySelectorAll('.screen').forEach((screen) => {
      screen.classList.toggle('active', screen.id === name + 'Screen');
    });
    document.querySelectorAll('.nav-item').forEach((item) => {
      item.classList.toggle('active', item.dataset.screen === name);
    });
    if (name === 'wallet') renderWalletChains();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setActiveChain(chain) {
    if (!Chains.config[chain]) return;
    state.activeChain = chain;
    el.chainPills.querySelectorAll('.chain-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.chain === chain);
    });
    renderAssets();
    updateBalanceCard();
    renderHomeHistory();
  }

  /* ============================ rendering ============================ */

  function renderAssets() {
    if (!state.keys) return;
    const addresses = addressList();
    el.assetGrid.innerHTML = Chains.order.map((chain) => {
      const conf = Chains.config[chain];
      const balance = state.balances[chain];
      const value = balance
        ? (balance.loading ? '<span class="spin"></span>' : (state.balanceVisible ? balance.formatted : '••••'))
        : '—';
      return '<button class="asset-card' + (chain === state.activeChain ? ' active' : '') + '" data-chain="' + chain + '" type="button">' +
        '<span class="coin ' + chain + '">' + coinIcon(chain) + '</span>' +
        '<span class="asset-info"><strong>' + conf.name + '</strong><small>' + conf.network + ' · ' + esc(shortAddr(addresses[chain], 5)) + '</small></span>' +
        '<span class="asset-balance"><strong>' + value + '</strong><small>' + conf.symbol + '</small></span>' +
        '</button>';
    }).join('');
  }

  function updateBalanceCard() {
    const chain = state.activeChain;
    const conf = Chains.config[chain];
    const balance = state.balances[chain];
    el.activeIcon.textContent = coinIcon(chain);
    el.balanceLabel.textContent = conf.name + ' balance';
    el.ngnBalance.textContent = conf.network + ' · ' + conf.symbol;
    let value = '0.0000';
    if (balance) value = balance.loading ? '…' : balance.formatted;
    el.balanceValue.textContent = state.balanceVisible ? value : '••••';
  }

  function renderWalletChains() {
    if (!state.keys) return;
    const addresses = addressList();
    el.walletChains.innerHTML = Chains.order.map((chain) => {
      const conf = Chains.config[chain];
      const balance = state.balances[chain];
      let value = '0.0000';
      if (balance) value = balance.loading ? '…' : balance.formatted;
      const shown = state.balanceVisible ? value : '••••';
      const address = addresses[chain];
      return '<div class="wallet-chain">' +
        '<div class="wallet-chain-head"><span class="coin ' + chain + '">' + coinIcon(chain) + '</span>' +
        '<div><strong>' + conf.name + '</strong><small>' + conf.network + '</small></div>' +
        '<span class="network-badge">' + conf.symbol + '</span></div>' +
        '<div class="wallet-chain-balance">' + shown + ' <span>' + conf.symbol + '</span></div>' +
        '<div class="address-box"><code>' + esc(address) + '</code>' +
        '<button class="copy-btn" data-copy="' + esc(address) + '" type="button">Copy</button></div>' +
        '<div class="wallet-chain-actions">' +
        '<button class="action-btn" data-chain-send="' + chain + '" type="button"><span>➤</span> Send</button>' +
        '<button class="action-btn" data-chain-receive="' + chain + '" type="button"><span>◢</span> Receive</button>' +
        '<button class="action-btn" data-chain-faucet="' + chain + '" type="button"><span>✦</span> Faucet</button>' +
        '</div></div>';
    }).join('');
  }

  function historyItemHtml(item) {
    const conf = Chains.config[item.chain];
    const url = conf.txUrl(item.hash);
    const incoming = item.direction === 'in';
    return '<a class="history-item" href="' + esc(url) + '" target="_blank" rel="noopener">' +
      '<span class="history-icon ' + item.direction + '">' + (incoming ? '↓' : '↑') + '</span>' +
      '<span class="history-main"><strong>' + (incoming ? 'Received' : 'Sent') + ' ' + conf.name + '</strong>' +
      '<small>' + esc(timeAgo(item.timestamp)) + (item.address ? ' · ' + esc(shortAddr(item.address, 5)) : '') + '</small></span>' +
      '<span class="history-amount ' + item.direction + '">' + (incoming ? '+' : '−') + trimAmount(item.amount) +
      '<small>' + esc(item.symbol) + (item.success === false ? ' · failed' : '') + '</small></span>' +
      '</a>';
  }

  function renderHomeHistory() {
    const chain = state.activeChain;
    const items = state.history[chain];
    if (!items) {
      el.homeHistory.innerHTML = '<div class="empty-state">Loading activity…</div>';
      return;
    }
    if (!items.length) {
      el.homeHistory.innerHTML = '<div class="empty-state">No ' + Chains.config[chain].name + ' activity yet.</div>';
      return;
    }
    el.homeHistory.innerHTML = items.slice(0, 5).map(historyItemHtml).join('');
  }

  /* ============================ data refresh ============================ */

  async function refreshAll() {
    if (!state.keys) return;
    const addresses = addressList();
    Chains.order.forEach((chain) => {
      state.balances[chain] = Object.assign({}, state.balances[chain], { loading: true });
    });
    renderAssets();
    updateBalanceCard();
    renderWalletChains();

    await Promise.all(Chains.order.map(async (chain) => {
      try {
        const balance = await Chains.getBalance(chain, addresses[chain]);
        state.balances[chain] = Object.assign({}, balance, { loading: false });
      } catch (err) {
        state.balances[chain] = { value: 0, formatted: '—', symbol: Chains.config[chain].symbol, loading: false, error: humanizeError(err) };
      }
    }));
    renderAssets();
    updateBalanceCard();
    renderWalletChains();

    await loadHistory(state.activeChain, true);
    Chains.order.filter((c) => c !== state.activeChain).forEach((c) => loadHistory(c, false));
  }

  async function loadHistory(chain, isActive) {
    if (!state.keys) return;
    try {
      const items = await Chains.getHistory(chain, addressList()[chain]);
      state.history[chain] = items;
    } catch (err) {
      state.history[chain] = [];
    }
    if (isActive || chain === state.activeChain) renderHomeHistory();
  }

  async function refreshWithToast() {
    if (!state.keys) return;
    showToast('Refreshing balances…');
    await refreshAll();
    showToast('Balances updated.');
  }

  /* ============================ modal ============================ */

  function openModal(html, mount) {
    el.modalBackdrop._blockClose = false;
    el.modalClose.hidden = false;
    el.modalContent.innerHTML = html;
    el.modalBackdrop.hidden = false;
    if (mount) mount(el.modalContent);
  }

  function openNoticeModal(html, mount) {
    el.modalBackdrop._blockClose = true;
    el.modalClose.hidden = true;
    el.modalContent.innerHTML = html;
    el.modalBackdrop.hidden = false;
    if (mount) mount(el.modalContent);
  }

  function closeModal() {
    el.modalBackdrop.hidden = true;
    el.modalBackdrop._blockClose = false;
    el.modalClose.hidden = false;
    el.modalContent.innerHTML = '';
  }

  /* ============================ send ============================ */

  function openSendModal(chain) {
    if (!state.keys) return;
    const selected = Chains.config[chain] ? chain : state.activeChain;
    const options = Chains.order.map((c) => (
      '<option value="' + c + '"' + (c === selected ? ' selected' : '') + '>' +
      Chains.config[c].name + ' · ' + Chains.config[c].network + '</option>'
    )).join('');

    const html = '<h2>Send crypto</h2>' +
      '<p class="lead">Transfers are real on testnet. Double-check the address and network.</p>' +
      '<div class="field"><label>Network</label><select id="sendChain">' + options + '</select></div>' +
      '<div class="field"><label id="sendToLabel">Recipient address</label><input id="sendTo" autocomplete="off" spellcheck="false" placeholder="Address or name.eth"><div class="ens-hint" id="sendResolved" hidden></div></div>' +
      '<div class="field"><label>Amount</label><div class="amount-row">' +
      '<input id="sendAmount" type="number" min="0" step="any" inputmode="decimal" placeholder="0.0">' +
      '<button class="copy-btn" id="sendMax" type="button">Max</button></div></div>' +
      '<div class="meta-row"><span id="sendAvail">Available: —</span><span id="sendSymbol"></span></div>' +
      '<div class="status err" id="sendStatus" hidden></div>' +
      '<button class="primary-button" id="sendSubmit" type="button">Review &amp; send</button>';

    openModal(html, (root) => {
      const chainSelect = root.querySelector('#sendChain');
      const toInput = root.querySelector('#sendTo');
      const toLabel = root.querySelector('#sendToLabel');
      const resolvedEl = root.querySelector('#sendResolved');
      const amountInput = root.querySelector('#sendAmount');
      const availEl = root.querySelector('#sendAvail');
      const symbolEl = root.querySelector('#sendSymbol');
      const statusEl = root.querySelector('#sendStatus');
      const submitBtn = root.querySelector('#sendSubmit');
      const maxBtn = root.querySelector('#sendMax');
      let active = selected;

      function syncNetwork() {
        active = chainSelect.value;
        const conf = Chains.config[active];
        const balance = state.balances[active];
        availEl.textContent = 'Available: ' + (balance ? balance.formatted : '—');
        symbolEl.textContent = conf.symbol;
        const evm = active === 'base';
        toLabel.textContent = evm ? 'Recipient address or ENS name' : 'Recipient address';
        toInput.placeholder = evm ? '0x address or name.eth' : 'Paste a ' + conf.network + ' address';
        if (!evm) {
          resolvedEl.hidden = true;
          delete toInput.dataset.resolved;
        }
      }
      syncNetwork();
      chainSelect.addEventListener('change', syncNetwork);

      async function resolveIfEns() {
        const value = toInput.value.trim();
        delete toInput.dataset.resolved;
        if (active !== 'base' || !Ens.isEnsName(value)) {
          resolvedEl.hidden = true;
          return null;
        }
        resolvedEl.className = 'ens-hint';
        resolvedEl.textContent = 'Resolving ' + value + '…';
        resolvedEl.hidden = false;
        try {
          const address = await Ens.resolve(value);
          if (active !== 'base' || toInput.value.trim() !== value) return null;
          toInput.dataset.resolved = address;
          resolvedEl.className = 'ens-hint ok';
          resolvedEl.textContent = '→ ' + address;
          resolvedEl.hidden = false;
          return address;
        } catch (err) {
          if (toInput.value.trim() !== value) return null;
          resolvedEl.className = 'ens-hint err';
          resolvedEl.textContent = err.message || 'Could not resolve that name.';
          resolvedEl.hidden = false;
          return null;
        }
      }
      toInput.addEventListener('blur', resolveIfEns);
      toInput.addEventListener('input', () => {
        delete toInput.dataset.resolved;
        if (!Ens.isEnsName(toInput.value.trim())) resolvedEl.hidden = true;
      });

      maxBtn.addEventListener('click', () => {
        const conf = Chains.config[active];
        const balance = state.balances[active];
        if (!balance || balance.loading) return showToast('Balance still loading.');
        let max = Number(balance.value) || 0;
        if (active === 'base') max = Math.max(0, max - 0.0002);
        else if (active === 'solana') max = Math.max(0, max - 0.00005);
        else if (active === 'stellar') max = Math.max(0, max - 1);
        amountInput.value = max > 0 ? String(Math.floor(max * 1e6) / 1e6) : '0';
        if (max <= 0) showToast('Not enough ' + conf.symbol + ' to cover fees.');
      });

      submitBtn.addEventListener('click', async () => {
        statusEl.hidden = true;
        const conf = Chains.config[active];
        const entered = toInput.value.trim();
        const amount = Number(amountInput.value);
        let to = entered;
        let label = '';
        if (active === 'base' && Ens.isEnsName(entered)) {
          if (toInput.dataset.resolved) {
            to = toInput.dataset.resolved;
          } else {
            const original = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Resolving…';
            try {
              to = await Ens.resolve(entered);
            } catch (err) {
              submitBtn.disabled = false;
              submitBtn.textContent = original;
              return showSendStatus(statusEl, 'err', err.message || 'Could not resolve that ENS name.');
            }
            submitBtn.disabled = false;
            submitBtn.textContent = original;
          }
          label = entered;
        }
        if (!Chains.validateAddress(active, to)) {
          return showSendStatus(statusEl, 'err', 'Enter a valid ' + conf.name + ' (' + conf.network + ') address' + (active === 'base' ? ' or ENS name' : '') + '.');
        }
        if (!Number.isFinite(amount) || amount <= 0) {
          return showSendStatus(statusEl, 'err', 'Enter an amount greater than zero.');
        }
        const balance = state.balances[active];
        if (balance && !balance.loading && amount > Number(balance.value)) {
          return showSendStatus(statusEl, 'err', 'Amount exceeds your balance of ' + balance.formatted + ' ' + conf.symbol + '.');
        }
        renderSendConfirm(root, active, to, amount, label);
      });
    });
  }

  function showSendStatus(node, type, message) {
    node.className = 'status ' + type;
    node.textContent = message;
    node.hidden = false;
  }

  function renderSendConfirm(root, chain, to, amount, label) {
    const conf = Chains.config[chain];
    const toCell = label
      ? esc(label) + '<br><small style="color:#777;word-break:break-all">' + esc(to) + '</small>'
      : esc(to);
    root.innerHTML = '<h2>Confirm send</h2>' +
      '<div class="key-value"><span>Network</span><span>' + conf.network + '</span></div>' +
      '<div class="key-value"><span>To</span><span>' + toCell + '</span></div>' +
      '<div class="key-value"><span>Amount</span><span>' + trimAmount(amount) + ' ' + conf.symbol + '</span></div>' +
      '<div class="status info">This broadcasts a real ' + conf.name + ' testnet transaction. Gas/fees apply.</div>' +
      '<div class="actions"><button class="secondary-button" id="sendBack" type="button">Back</button>' +
      '<button class="primary-button" id="sendGo" type="button">Send now</button></div>';
    root.querySelector('#sendBack').onclick = () => openSendModal(chain);
    root.querySelector('#sendGo').onclick = () => performSend(root, chain, to, amount);
  }

  async function performSend(root, chain, to, amount) {
    const conf = Chains.config[chain];
    root.innerHTML = '<h2>Sending…</h2>' +
      '<p class="lead">Broadcasting your ' + conf.name + ' transfer. This can take a few seconds.</p>' +
      '<div class="status info"><span class="spin"></span> Waiting for confirmation…</div>';
    try {
      const hash = await Chains.send(chain, state.keys, to, amount);
      root.innerHTML = '<h2>Sent</h2>' +
        '<div class="status ok">Transaction confirmed on ' + conf.network + '.</div>' +
        '<div class="key-value"><span>Amount</span><span>' + esc(trimAmount(amount)) + ' ' + conf.symbol + '</span></div>' +
        '<div class="key-value"><span>Tx hash</span><span>' + esc(shortAddr(hash, 8)) + '</span></div>' +
        '<a class="primary-button" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="' + esc(conf.txUrl(hash)) + '" target="_blank" rel="noopener">View on ' + conf.explorerName + '</a>' +
        '<button class="link-button" id="sendDone" type="button">Done</button>';
      root.querySelector('#sendDone').onclick = closeModal;
      showToast('Transaction sent.');
      refreshAll();
    } catch (err) {
      root.innerHTML = '<h2>Send failed</h2>' +
        '<div class="status err">' + esc(humanizeError(err)) + '</div>' +
        '<button class="primary-button" id="sendRetry" type="button">Try again</button>' +
        '<button class="link-button" id="sendCancel" type="button">Close</button>';
      root.querySelector('#sendRetry').onclick = () => openSendModal(chain);
      root.querySelector('#sendCancel').onclick = closeModal;
    }
  }

  /* ============================ receive ============================ */

  function openReceiveModal(chain) {
    if (!state.keys) return;
    const conf = Chains.config[chain];
    const address = addressList()[chain];
    const html = '<h2>Receive ' + conf.name + '</h2>' +
      '<p class="lead">Share this ' + conf.network + ' address to receive ' + conf.symbol + '.</p>' +
      '<div class="qr-wrap" id="receiveQr"></div>' +
      '<div class="address-box"><code>' + esc(address) + '</code>' +
      '<button class="copy-btn" data-copy="' + esc(address) + '" id="receiveCopy" type="button">Copy</button></div>' +
      '<button class="secondary-button" id="receiveFaucet" type="button">Get testnet ' + conf.symbol + '</button>';

    openModal(html, (root) => {
      const qrNode = root.querySelector('#receiveQr');
      try {
        new QRCode(qrNode, { text: address, width: 170, height: 170, colorDark: '#000000', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
      } catch (err) {
        qrNode.textContent = 'QR unavailable';
      }
      root.querySelector('#receiveCopy').onclick = () => copyText(address);
      root.querySelector('#receiveFaucet').onclick = () => requestFaucet(chain);
    });
  }

  async function requestFaucet(chain) {
    if (!state.keys) return;
    const conf = Chains.config[chain];
    const address = addressList()[chain];
    if (chain === 'base') {
      window.open(conf.faucet, '_blank', 'noopener');
      showToast('Opened the Base Sepolia faucet.');
      return;
    }
    showToast('Requesting testnet funds…');
    try {
      const result = await Chains.faucet(chain, address);
      showToast(result.hash ? 'Airdrop requested. It may take a moment to arrive.' : 'Faucet funded your account.');
      setTimeout(refreshAll, 3000);
    } catch (err) {
      showToast(humanizeError(err));
    }
  }

  /* ============================ reveal / password / lock ============================ */

  function openRevealModal() {
    if (!state.keys) return;
    const html = '<h2>Reveal seed phrase</h2>' +
      '<p class="lead">Enter your password to view your recovery phrase. Never share it with anyone.</p>' +
      '<div class="field" id="revealField"><label>Password</label>' +
      '<input type="password" id="revealPw" autocomplete="current-password" placeholder="Wallet password"></div>' +
      '<div class="status err" id="revealErr" hidden></div>' +
      '<div class="seed-grid" id="revealSeed" hidden></div>' +
      '<button class="primary-button" id="revealGo" type="button">Reveal</button>';

    openModal(html, (root) => {
      root.querySelector('#revealGo').onclick = async () => {
        const password = root.querySelector('#revealPw').value;
        const errEl = root.querySelector('#revealErr');
        const seedEl = root.querySelector('#revealSeed');
        errEl.hidden = true;
        try {
          const phrase = await WalletCore.revealPhrase(password);
          renderSeedGrid(seedEl, phrase);
          seedEl.hidden = false;
          root.querySelector('#revealGo').hidden = true;
          root.querySelector('#revealField').hidden = true;
          const note = document.createElement('p');
          note.className = 'modal-note';
          note.textContent = 'Anyone with these words can control your funds. Keep them offline and never type them into a website.';
          seedEl.after(note);
        } catch (err) {
          errEl.textContent = err.message || 'Incorrect password.';
          errEl.hidden = false;
        }
      };
    });
  }

  function openChangePasswordModal() {
    if (!state.keys) return;
    const html = '<h2>Change password</h2>' +
      '<p class="lead">Your seed phrase will be re-encrypted with the new password.</p>' +
      '<div class="field"><label>Current password</label><input type="password" id="cpOld" autocomplete="current-password"></div>' +
      '<div class="field"><label>New password</label><input type="password" id="cpNew" autocomplete="new-password"></div>' +
      '<div class="field"><label>Confirm new password</label><input type="password" id="cpNew2" autocomplete="new-password"></div>' +
      '<div class="status err" id="cpErr" hidden></div>' +
      '<button class="primary-button" id="cpGo" type="button">Update password</button>';

    openModal(html, (root) => {
      root.querySelector('#cpGo').onclick = async () => {
        const oldPw = root.querySelector('#cpOld').value;
        const n1 = root.querySelector('#cpNew').value;
        const n2 = root.querySelector('#cpNew2').value;
        const errEl = root.querySelector('#cpErr');
        errEl.hidden = true;
        if (n1.length < 8) { errEl.textContent = 'New password must be at least 8 characters.'; errEl.hidden = false; return; }
        if (n1 !== n2) { errEl.textContent = 'New passwords do not match.'; errEl.hidden = false; return; }
        const btn = root.querySelector('#cpGo');
        btn.disabled = true;
        btn.textContent = 'Updating…';
        try {
          state.keys = await WalletCore.changePassword(oldPw, n1);
          closeModal();
          showToast('Password updated.');
        } catch (err) {
          errEl.textContent = err.message || 'Could not update password.';
          errEl.hidden = false;
          btn.disabled = false;
          btn.textContent = 'Update password';
        }
      };
    });
  }

  function lockWallet() {
    state.keys = null;
    state.balances = {};
    state.history = {};
    closeModal();
    el.appShell.hidden = true;
    showGateView(WalletCore.walletExists() ? 'unlock' : 'welcome');
  }

  function openDeleteModal() {
    const html = '<h2>Delete wallet</h2>' +
      '<p class="lead">This erases the encrypted seed phrase and addresses stored on this device. Without a backup you lose access forever.</p>' +
      '<div class="status err">This cannot be undone.</div>' +
      '<div class="actions"><button class="secondary-button" id="delCancel" type="button">Cancel</button>' +
      '<button class="primary-button" id="delGo" type="button" style="background:#ef626c;color:#fff">Delete</button></div>';
    openModal(html, (root) => {
      root.querySelector('#delCancel').onclick = closeModal;
      root.querySelector('#delGo').onclick = () => {
        WalletCore.deleteWallet();
        state.keys = null;
        state.balances = {};
        state.history = {};
        closeModal();
        el.appShell.hidden = true;
        showGateView('welcome');
        showToast('Wallet deleted.');
      };
    });
  }

  /* ============================ history / info ============================ */

  async function openHistoryModal(chain) {
    if (!state.keys) return;
    const conf = Chains.config[chain];
    openModal('<h2>' + conf.name + ' activity</h2>' +
      '<p class="lead">' + conf.network + ' · latest transactions</p>' +
      '<div id="histModalBody"><div class="status info"><span class="spin"></span> Loading…</div></div>');

    let items = state.history[chain];
    if (!items) {
      items = await Chains.getHistory(chain, addressList()[chain]).catch(() => []);
      state.history[chain] = items;
    }
    const body = document.getElementById('histModalBody');
    if (!body) return;
    body.innerHTML = items.length
      ? '<div class="history-list">' + items.map(historyItemHtml).join('') + '</div>'
      : '<div class="empty-state">No ' + conf.name + ' transactions yet.</div>';
  }

  function openNetworksModal() {
    const rows = Chains.order.map((chain) => {
      const conf = Chains.config[chain];
      return '<div class="key-value"><span>' + conf.name + '</span><span>' + conf.network + '</span></div>';
    }).join('');
    openModal('<h2>Networks</h2>' +
      '<p class="lead">This wallet connects to public testnets only. No mainnet funds are at risk.</p>' +
      rows +
      '<div class="key-value"><span>Base RPC</span><span>sepolia.base.org</span></div>' +
      '<div class="key-value"><span>Solana RPC</span><span>api.devnet.solana.com</span></div>' +
      '<div class="key-value"><span>Stellar Horizon</span><span>horizon-testnet.stellar.org</span></div>');
  }

  function openAboutModal() {
    openModal('<h2>About &amp; support</h2>' +
      '<p class="lead">Flash wallet is a non-custodial, client-side wallet. Your keys are generated and encrypted in this browser.</p>' +
      '<div class="key-value"><span>Chains</span><span>Base · Solana · Stellar</span></div>' +
      '<div class="key-value"><span>Network</span><span>Testnet only</span></div>' +
      '<div class="key-value"><span>Storage</span><span>Encrypted on this device</span></div>' +
      '<div class="status info">Someone deserves more than a thank you — but keep your seed phrase private.</div>' +
      '<a class="primary-button" style="display:block;text-align:center;text-decoration:none;margin-top:8px" href="https://www.alchemy.com/faucets/base-sepolia" target="_blank" rel="noopener">Base Sepolia faucet</a>');
  }
})();
