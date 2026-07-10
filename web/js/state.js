// Saray Kumarhanesi - sanal kredi ve durum yönetimi (gerçek para değildir)
const STORAGE_KEY = "sarayKumarhanesiState_v1";
const VAULT_COOLDOWN_MS = 4 * 60 * 60 * 1000; // 4 saat
const VAULT_AMOUNT = 500;
const STARTING_BALANCE = 1000;

function defaultState() {
  return {
    balance: STARTING_BALANCE,
    bank: 0,
    lastVaultClaim: 0,
    history: [],
    inventory: [],
    equipped: { tableCloth: "default", cardBack: "default", title: "default", frame: "default", winEffect: "default" },
    stats: { gamesPlayed: 0, totalWon: 0, totalLost: 0 },
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return Object.assign(defaultState(), parsed);
  } catch (e) {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  refreshWalletUI();
}

function fmt(n) {
  return Math.round(n).toLocaleString("tr-TR");
}

function logHistory(note, delta) {
  state.history.unshift({ note, delta, ts: Date.now() });
  state.history = state.history.slice(0, 30);
}

function addCredits(amount, note) {
  state.balance += amount;
  if (amount > 0) state.stats.totalWon += amount;
  logHistory(note, amount);
  saveState();
}

function trySpend(amount, note) {
  if (amount <= 0) return false;
  if (state.balance < amount) {
    showToast("Yetersiz kredi!");
    return false;
  }
  state.balance -= amount;
  state.stats.totalLost += amount;
  logHistory(note, -amount);
  saveState();
  return true;
}

function canClaimVault() {
  return Date.now() - state.lastVaultClaim >= VAULT_COOLDOWN_MS;
}

function claimVault() {
  if (!canClaimVault()) {
    showToast("Kasa henüz dolmadı, biraz bekle.");
    return;
  }
  state.lastVaultClaim = Date.now();
  addCredits(VAULT_AMOUNT, "Kasadan kredi çekildi");
  showToast(`+${VAULT_AMOUNT} kredi kasadan çekildi!`);
  spawnCoinBurst();
}

function depositToBank(amount) {
  if (amount <= 0 || isNaN(amount)) return showToast("Geçersiz miktar.");
  if (state.balance < amount) return showToast("Kesende yeterli kredi yok.");
  state.balance -= amount;
  state.bank += amount;
  logHistory("Bankaya yatırıldı", -amount);
  saveState();
  showToast(`${fmt(amount)} kredi bankaya yatırıldı.`);
}

function withdrawFromBank(amount) {
  if (amount <= 0 || isNaN(amount)) return showToast("Geçersiz miktar.");
  if (state.bank < amount) return showToast("Bankada yeterli kredi yok.");
  state.bank -= amount;
  state.balance += amount;
  logHistory("Bankadan çekildi", amount);
  saveState();
  showToast(`${fmt(amount)} kredi bankadan çekildi.`);
}

function ownsItem(id) {
  return state.inventory.includes(id);
}

function buyItem(item) {
  if (ownsItem(item.id)) return showToast("Bu eşyaya zaten sahipsin.");
  if (!trySpend(item.price, `Dükkan: ${item.name}`)) return;
  state.inventory.push(item.id);
  saveState();
  showToast(`${item.name} satın alındı!`);
}

function equipItem(item) {
  state.equipped[item.slot] = item.id;
  saveState();
  applyEquipped();
  showToast(`${item.name} kuşanıldı.`);
}

function applyEquipped() {
  document.body.setAttribute("data-cloth", state.equipped.tableCloth);
  document.body.setAttribute("data-cardback", state.equipped.cardBack);
  document.body.setAttribute("data-frame", state.equipped.frame);
  const titleEl = document.getElementById("player-title");
  if (titleEl) {
    const t = SHOP_ITEMS.find((i) => i.id === state.equipped.title);
    titleEl.textContent = t && t.label ? t.label : "Yolcu";
  }
}

function refreshWalletUI() {
  const bal = document.getElementById("balance-display");
  if (bal) bal.textContent = fmt(state.balance);
  const wb = document.getElementById("wallet-balance");
  if (wb) wb.textContent = fmt(state.balance);
  const wk = document.getElementById("wallet-bank");
  if (wk) wk.textContent = fmt(state.bank);

  const cooldownEl = document.getElementById("vault-cooldown");
  if (cooldownEl) {
    if (canClaimVault()) {
      cooldownEl.textContent = "Kasa dolu, çekebilirsin!";
    } else {
      const remain = VAULT_COOLDOWN_MS - (Date.now() - state.lastVaultClaim);
      const h = Math.floor(remain / 3600000);
      const m = Math.floor((remain % 3600000) / 60000);
      cooldownEl.textContent = `Sonraki kasa: ${h}s ${m}dk`;
    }
  }

  const histEl = document.getElementById("history-list");
  if (histEl) {
    histEl.innerHTML = state.history
      .map((h) => {
        const sign = h.delta > 0 ? "+" : "";
        const cls = h.delta > 0 ? "hist-pos" : "hist-neg";
        const date = new Date(h.ts).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
        return `<li class="hist-item"><span>${h.note}</span><span class="${cls}">${sign}${fmt(h.delta)}</span><span class="hist-time">${date}</span></li>`;
      })
      .join("");
  }
}
