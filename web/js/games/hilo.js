// Kervan Kağıdı - sıradaki kağıt yüksek mi alçak mı? Zincir bozulmadan nakit çek
const HILO_SUITS = ["♠", "♥", "♦", "♣"];
const HOUSE_EDGE = 0.85;
let hiloBet = 0;
let hiloMultiplier = 1;
let hiloStreak = 0;
let hiloCurrent = null;
let hiloActive = false;

function hiloDrawCard() {
  const rank = Math.floor(Math.random() * 13) + 2; // 2..14
  const suit = HILO_SUITS[Math.floor(Math.random() * 4)];
  return { rank, suit };
}

function hiloRankLabel(rank) {
  if (rank === 14) return "A";
  if (rank === 13) return "K";
  if (rank === 12) return "Q";
  if (rank === 11) return "J";
  return String(rank);
}

function hiloCardHtml(card) {
  const red = card.suit === "♥" || card.suit === "♦";
  return `<div class="card ${red ? "card-red" : "card-black"} card-large"><span>${hiloRankLabel(card.rank)}</span><span>${card.suit}</span></div>`;
}

function hiloProbability(direction, rank) {
  const favorable = direction === "yuksek" ? 14 - rank : rank - 2;
  return favorable / 12;
}

function mountHilo() {
  const mount = document.getElementById("mount-hilo");
  mount.innerHTML = `
    <h2 class="screen-title">Kervan Kağıdı</h2>
    <div class="hilo-table">
      <div class="hilo-card-slot" id="hilo-card-slot"></div>
    </div>
    <div class="rl-result" id="hilo-result">Bahis yap ve kervanı başlat</div>
    <div class="hilo-stats">
      <span>Zincir: <b id="hilo-streak">0</b></span>
      <span>Çarpan: <b id="hilo-mult">1.00x</b></span>
      <span>Potansiyel: <b id="hilo-potential">0</b></span>
    </div>
    <div class="bj-controls">
      <button class="ottoman-btn" id="hilo-higher" disabled>▲ Yüksek</button>
      <button class="ottoman-btn secondary" id="hilo-lower" disabled>▼ Alçak</button>
    </div>
    <div class="bj-controls">
      <button class="ottoman-btn cashout" id="hilo-cashout" disabled>💰 Nakit Çek</button>
    </div>
    <div class="bet-amount-row">
      <input type="number" id="hilo-amount" placeholder="Bahis miktarı" min="1" value="50" />
      <button class="ottoman-btn" id="hilo-start">Başla</button>
    </div>
  `;
  document.getElementById("hilo-start").addEventListener("click", hiloStart);
  document.getElementById("hilo-higher").addEventListener("click", () => hiloGuess("yuksek"));
  document.getElementById("hilo-lower").addEventListener("click", () => hiloGuess("alcak"));
  document.getElementById("hilo-cashout").addEventListener("click", hiloCashout);
}

function hiloUpdateGuessButtons() {
  document.getElementById("hilo-higher").disabled = hiloCurrent.rank >= 14;
  document.getElementById("hilo-lower").disabled = hiloCurrent.rank <= 2;
}

function hiloStart() {
  if (hiloActive) return;
  const amount = parseInt(document.getElementById("hilo-amount").value, 10);
  if (!amount || amount <= 0) return showToast("Geçerli bir bahis miktarı gir.");
  if (!trySpend(amount, "Kervan Kağıdı bahsi")) return;

  hiloBet = amount;
  hiloMultiplier = 1;
  hiloStreak = 0;
  hiloCurrent = hiloDrawCard();
  hiloActive = true;

  document.getElementById("hilo-card-slot").innerHTML = hiloCardHtml(hiloCurrent);
  document.getElementById("hilo-result").textContent = "Sıradaki kağıt yüksek mi alçak mı?";
  document.getElementById("hilo-result").className = "rl-result";
  document.getElementById("hilo-streak").textContent = "0";
  document.getElementById("hilo-mult").textContent = "1.00x";
  document.getElementById("hilo-potential").textContent = "0";
  document.getElementById("hilo-start").disabled = true;
  document.getElementById("hilo-cashout").disabled = true;
  hiloUpdateGuessButtons();
}

function hiloGuess(direction) {
  if (!hiloActive) return;
  const prob = hiloProbability(direction, hiloCurrent.rank);
  const next = hiloDrawCard();
  const won = direction === "yuksek" ? next.rank > hiloCurrent.rank : next.rank < hiloCurrent.rank;

  document.getElementById("hilo-card-slot").innerHTML = hiloCardHtml(next);

  if (won) {
    const stepMult = prob > 0 ? HOUSE_EDGE / prob : 1;
    hiloMultiplier *= stepMult;
    hiloStreak++;
    hiloCurrent = next;
    document.getElementById("hilo-streak").textContent = String(hiloStreak);
    document.getElementById("hilo-mult").textContent = hiloMultiplier.toFixed(2) + "x";
    document.getElementById("hilo-potential").textContent = fmt(hiloBet * hiloMultiplier);
    document.getElementById("hilo-result").textContent = `Doğru! ${hiloRankLabel(next.rank)}${next.suit} geldi.`;
    document.getElementById("hilo-cashout").disabled = false;
    hiloUpdateGuessButtons();
  } else {
    document.getElementById("hilo-result").textContent = `Kaybettin. ${hiloRankLabel(next.rank)}${next.suit} geldi.`;
    document.getElementById("hilo-result").className = "rl-result";
    hiloEnd();
  }
}

function hiloCashout() {
  if (!hiloActive || hiloStreak === 0) return;
  const total = Math.round(hiloBet * hiloMultiplier);
  addCredits(total, "Kervan Kağıdı nakit çekme");
  showToast(`Nakit çekildi! +${fmt(total)} kredi`);
  document.getElementById("hilo-result").textContent = `Kasaya çektin: +${fmt(total)} kredi`;
  document.getElementById("hilo-result").className = "rl-result rl-result-kirmizi";
  playWinEffect();
  hiloEnd();
}

function hiloEnd() {
  hiloActive = false;
  document.getElementById("hilo-higher").disabled = true;
  document.getElementById("hilo-lower").disabled = true;
  document.getElementById("hilo-cashout").disabled = true;
  document.getElementById("hilo-start").disabled = false;
}
