// Define Avı - mayınlardan kaçarak define topla, istediğin an nakit çek
const MINES_GRID_SIZE = 25;
const MINES_HOUSE_EDGE = 0.95;
let minesMineSet = new Set();
let minesRevealed = 0;
let minesBet = 0;
let minesMultiplier = 1;
let minesCount = 5;
let minesActive = false;

function mountMines() {
  const mount = document.getElementById("mount-mines");
  const tiles = Array.from({ length: MINES_GRID_SIZE }, (_, i) => `<button class="mine-tile" data-i="${i}"></button>`).join("");
  mount.innerHTML = `
    <h2 class="screen-title">Define Avı</h2>
    <div class="mines-grid">${tiles}</div>
    <div class="rl-result" id="mines-result">Mayın sayısını seç ve kazmaya başla</div>
    <div class="hilo-stats">
      <span>Açılan: <b id="mines-revealed">0</b></span>
      <span>Çarpan: <b id="mines-mult">1.00x</b></span>
      <span>Potansiyel: <b id="mines-potential">0</b></span>
    </div>
    <div class="mine-count-row" id="mine-count-row">
      <span>Mayın sayısı:</span>
      <button class="choice-btn active" data-mines="3">3</button>
      <button class="choice-btn" data-mines="5">5</button>
      <button class="choice-btn" data-mines="8">8</button>
      <button class="choice-btn" data-mines="12">12</button>
    </div>
    <div class="bj-controls">
      <button class="ottoman-btn cashout" id="mines-cashout" disabled>💰 Nakit Çek</button>
    </div>
    <div class="bet-amount-row">
      <input type="number" id="mines-amount" placeholder="Bahis miktarı" min="1" value="50" />
      <button class="ottoman-btn" id="mines-start">Kazmaya Başla</button>
    </div>
  `;

  mount.querySelectorAll("#mine-count-row .choice-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (minesActive) return;
      mount.querySelectorAll("#mine-count-row .choice-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      minesCount = parseInt(btn.dataset.mines, 10);
    });
  });

  mount.querySelectorAll(".mine-tile").forEach((btn) => {
    btn.addEventListener("click", () => minesReveal(parseInt(btn.dataset.i, 10)));
  });

  document.getElementById("mines-start").addEventListener("click", minesStart);
  document.getElementById("mines-cashout").addEventListener("click", minesCashout);
}

function minesStart() {
  if (minesActive) return;
  const amount = parseInt(document.getElementById("mines-amount").value, 10);
  if (!amount || amount <= 0) return showToast("Geçerli bir bahis miktarı gir.");
  if (!trySpend(amount, "Define Avı bahsi")) return;

  minesBet = amount;
  minesMultiplier = 1;
  minesRevealed = 0;
  minesMineSet = new Set();
  while (minesMineSet.size < minesCount) {
    minesMineSet.add(Math.floor(Math.random() * MINES_GRID_SIZE));
  }
  minesActive = true;

  document.querySelectorAll(".mine-tile").forEach((t) => {
    t.className = "mine-tile";
    t.textContent = "";
  });
  document.getElementById("mines-result").textContent = "Güvenli kareleri aç, dikkatli ol!";
  document.getElementById("mines-result").className = "rl-result";
  document.getElementById("mines-revealed").textContent = "0";
  document.getElementById("mines-mult").textContent = "1.00x";
  document.getElementById("mines-potential").textContent = "0";
  document.getElementById("mines-start").disabled = true;
  document.getElementById("mines-cashout").disabled = true;
}

function minesReveal(i) {
  if (!minesActive) return;
  const tile = document.querySelector(`.mine-tile[data-i="${i}"]`);
  if (tile.classList.contains("revealed")) return;

  if (minesMineSet.has(i)) {
    tile.classList.add("revealed", "is-mine");
    tile.textContent = "💣";
    minesRevealAll();
    document.getElementById("mines-result").textContent = "Mayına bastın! Kaybettin.";
    document.getElementById("mines-result").className = "rl-result";
    minesEnd();
    return;
  }

  const remainingTiles = MINES_GRID_SIZE - minesRevealed;
  const remainingSafe = MINES_GRID_SIZE - minesCount - minesRevealed;
  const prob = remainingSafe / remainingTiles;
  minesMultiplier *= MINES_HOUSE_EDGE / prob;
  minesRevealed++;

  tile.classList.add("revealed", "is-safe");
  tile.textContent = "💎";

  document.getElementById("mines-revealed").textContent = String(minesRevealed);
  document.getElementById("mines-mult").textContent = minesMultiplier.toFixed(2) + "x";
  document.getElementById("mines-potential").textContent = fmt(minesBet * minesMultiplier);
  document.getElementById("mines-cashout").disabled = false;

  if (minesRevealed === MINES_GRID_SIZE - minesCount) {
    document.getElementById("mines-result").textContent = "Tüm defineleri buldun!";
    minesCashout();
  }
}

function minesRevealAll() {
  document.querySelectorAll(".mine-tile").forEach((t) => {
    const i = parseInt(t.dataset.i, 10);
    if (t.classList.contains("revealed")) return;
    if (minesMineSet.has(i)) {
      t.classList.add("revealed", "is-mine", "is-dim");
      t.textContent = "💣";
    }
  });
}

function minesCashout() {
  if (!minesActive || minesRevealed === 0) return;
  const total = Math.round(minesBet * minesMultiplier);
  addCredits(total, "Define Avı nakit çekme");
  showToast(`Nakit çekildi! +${fmt(total)} kredi`);
  document.getElementById("mines-result").textContent = `Kasaya çektin: +${fmt(total)} kredi`;
  document.getElementById("mines-result").className = "rl-result rl-result-kirmizi";
  playWinEffect();
  minesRevealAll();
  minesEnd();
}

function minesEnd() {
  minesActive = false;
  document.getElementById("mines-cashout").disabled = true;
  document.getElementById("mines-start").disabled = false;
}
