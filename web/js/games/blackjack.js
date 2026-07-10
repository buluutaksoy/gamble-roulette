// Yirmi Bir (Blackjack) - krupiyeye karşı
const BJ_SUITS = ["♠", "♥", "♦", "♣"];
const BJ_RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
let bjDeck = [];
let bjPlayer = [];
let bjDealer = [];
let bjBet = 0;
let bjActive = false;

function bjFreshDeck() {
  const deck = [];
  for (const s of BJ_SUITS) for (const r of BJ_RANKS) deck.push({ r, s });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function bjHandValue(hand) {
  let total = 0;
  let aces = 0;
  for (const c of hand) {
    if (c.r === "A") {
      aces++;
      total += 11;
    } else if (["J", "Q", "K"].includes(c.r)) {
      total += 10;
    } else {
      total += parseInt(c.r, 10);
    }
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return total;
}

function bjCardHtml(c, hidden) {
  if (hidden) return `<div class="card card-back"></div>`;
  const red = c.s === "♥" || c.s === "♦";
  return `<div class="card ${red ? "card-red" : "card-black"}"><span>${c.r}</span><span>${c.s}</span></div>`;
}

function mountBlackjack() {
  const mount = document.getElementById("mount-blackjack");
  mount.innerHTML = `
    <h2 class="screen-title">Yirmi Bir</h2>
    <div class="bj-table">
      <div class="bj-hand-label">Krupiye <span id="bj-dealer-score"></span></div>
      <div class="hand-row" id="bj-dealer-hand"></div>
      <div class="bj-hand-label">Sen <span id="bj-player-score"></span></div>
      <div class="hand-row" id="bj-player-hand"></div>
    </div>
    <div class="rl-result" id="bj-result">Bahis yap ve dağıt</div>
    <div class="bj-controls">
      <button class="ottoman-btn" id="bj-hit" disabled>Kart Çek</button>
      <button class="ottoman-btn secondary" id="bj-stand" disabled>Dur</button>
    </div>
    <div class="bet-amount-row">
      <input type="number" id="bj-amount" placeholder="Bahis miktarı" min="1" value="50" />
      <button class="ottoman-btn" id="bj-deal">Dağıt</button>
    </div>
  `;
  document.getElementById("bj-deal").addEventListener("click", bjDeal);
  document.getElementById("bj-hit").addEventListener("click", bjHit);
  document.getElementById("bj-stand").addEventListener("click", bjStand);
}

function bjRender(revealDealer) {
  document.getElementById("bj-dealer-hand").innerHTML = bjDealer.map((c, i) => bjCardHtml(c, i === 1 && !revealDealer)).join("");
  document.getElementById("bj-player-hand").innerHTML = bjPlayer.map((c) => bjCardHtml(c, false)).join("");
  document.getElementById("bj-player-score").textContent = `(${bjHandValue(bjPlayer)})`;
  document.getElementById("bj-dealer-score").textContent = revealDealer ? `(${bjHandValue(bjDealer)})` : "";
}

function bjDeal() {
  if (bjActive) return;
  const amount = parseInt(document.getElementById("bj-amount").value, 10);
  if (!amount || amount <= 0) return showToast("Geçerli bir bahis miktarı gir.");
  if (!trySpend(amount, "Yirmi Bir bahsi")) return;

  bjBet = amount;
  bjDeck = bjFreshDeck();
  bjPlayer = [bjDeck.pop(), bjDeck.pop()];
  bjDealer = [bjDeck.pop(), bjDeck.pop()];
  bjActive = true;
  document.getElementById("bj-hit").disabled = false;
  document.getElementById("bj-stand").disabled = false;
  document.getElementById("bj-deal").disabled = true;
  document.getElementById("bj-result").textContent = "";
  bjRender(false);

  if (bjHandValue(bjPlayer) === 21) {
    bjFinish("blackjack");
  }
}

function bjHit() {
  if (!bjActive) return;
  bjPlayer.push(bjDeck.pop());
  bjRender(false);
  if (bjHandValue(bjPlayer) > 21) {
    bjFinish("bust");
  }
}

function bjStand() {
  if (!bjActive) return;
  while (bjHandValue(bjDealer) < 17) {
    bjDealer.push(bjDeck.pop());
  }
  bjFinish("compare");
}

function bjFinish(mode) {
  bjActive = false;
  document.getElementById("bj-hit").disabled = true;
  document.getElementById("bj-stand").disabled = true;
  document.getElementById("bj-deal").disabled = false;
  bjRender(true);

  const resultEl = document.getElementById("bj-result");
  const pv = bjHandValue(bjPlayer);
  const dv = bjHandValue(bjDealer);
  let payout = 0;
  let msg = "";

  if (mode === "bust") {
    msg = `Battın (${pv})! Kaybettin.`;
  } else if (mode === "blackjack") {
    payout = Math.round(bjBet * 2.5);
    msg = `Yirmi Bir! Kazandın! +${fmt(payout)} kredi`;
  } else {
    if (dv > 21 || pv > dv) {
      payout = bjBet * 2;
      msg = `Kazandın! (${pv} - ${dv}) +${fmt(payout)} kredi`;
    } else if (pv === dv) {
      payout = bjBet;
      msg = `Berabere (${pv} - ${dv}). Bahsin iade edildi.`;
    } else {
      msg = `Kaybettin (${pv} - ${dv}).`;
    }
  }

  if (payout > 0) {
    addCredits(payout, "Yirmi Bir sonucu");
    if (payout > bjBet) playWinEffect();
  }
  resultEl.textContent = msg;
  resultEl.className = payout > bjBet ? "rl-result rl-result-kirmizi" : "rl-result";
}
