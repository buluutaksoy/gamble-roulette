// Sultan Zarı - iki zar toplamına bahis
const DICE_FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
const DICE_EXACT_ODDS = { 2: 30, 3: 15, 4: 8, 5: 6, 6: 5, 7: 4, 8: 5, 9: 6, 10: 8, 11: 15, 12: 30 };
let diceBet = { kind: "kucuk", value: null, odds: 1 };
let diceRolling = false;

function mountDice() {
  const mount = document.getElementById("mount-dice");
  const exactGrid = Array.from({ length: 11 }, (_, i) => i + 2)
    .map((n) => `<button class="choice-btn dice-exact-btn" data-val="${n}">${n} (${DICE_EXACT_ODDS[n]}:1)</button>`)
    .join("");

  mount.innerHTML = `
    <h2 class="screen-title">Sultan Zarı</h2>
    <div class="dice-tray">
      <div class="die" id="die-0">⚀</div>
      <div class="die" id="die-1">⚀</div>
    </div>
    <div class="rl-result" id="dice-result">Bahsini seç ve zarları at</div>

    <div class="bet-type-row">
      <button class="bet-type-btn active" data-kind="kucuk">Küçük 2-6 (1:1)</button>
      <button class="bet-type-btn" data-kind="buyuk">Büyük 8-12 (1:1)</button>
      <button class="bet-type-btn" data-kind="parity">Çift/Tek (1:1)</button>
      <button class="bet-type-btn" data-kind="exact">Tam Sayı</button>
    </div>
    <div id="dice-options">
      <div class="rl-choice-row hidden" data-for="parity">
        <button class="choice-btn" data-val="cift">Çift</button>
        <button class="choice-btn" data-val="tek">Tek</button>
      </div>
      <div class="rl-choice-row hidden" data-for="exact">
        <div class="rl-num-grid">${exactGrid}</div>
      </div>
    </div>

    <div class="bet-amount-row">
      <input type="number" id="dice-amount" placeholder="Bahis miktarı" min="1" value="50" />
      <button class="ottoman-btn" id="dice-roll">Zarları At</button>
    </div>
  `;

  mount.querySelectorAll(".bet-type-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      mount.querySelectorAll(".bet-type-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const kind = btn.dataset.kind;
      mount.querySelectorAll("[data-for]").forEach((row) => row.classList.toggle("hidden", row.dataset.for !== kind));
      if (kind === "kucuk") diceBet = { kind, value: null, odds: 1 };
      if (kind === "buyuk") diceBet = { kind, value: null, odds: 1 };
      if (kind === "parity") diceBet = { kind, value: "cift", odds: 1 };
      if (kind === "exact") diceBet = { kind, value: 7, odds: DICE_EXACT_ODDS[7] };
    });
  });

  mount.querySelectorAll(".rl-choice-row .choice-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = btn.closest(".rl-choice-row");
      row.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const val = btn.dataset.val;
      diceBet.value = isNaN(val) ? val : parseInt(val, 10);
      if (diceBet.kind === "exact") diceBet.odds = DICE_EXACT_ODDS[diceBet.value];
    });
  });

  document.getElementById("dice-roll").addEventListener("click", diceRoll);
}

function diceCheckWin(bet, sum) {
  if (bet.kind === "kucuk") return sum >= 2 && sum <= 6;
  if (bet.kind === "buyuk") return sum >= 8 && sum <= 12;
  if (bet.kind === "parity") return (bet.value === "cift") === (sum % 2 === 0);
  if (bet.kind === "exact") return bet.value === sum;
  return false;
}

function diceRoll() {
  if (diceRolling) return;
  const amount = parseInt(document.getElementById("dice-amount").value, 10);
  if (!amount || amount <= 0) return showToast("Geçerli bir bahis miktarı gir.");
  if (!trySpend(amount, "Zar bahsi")) return;

  diceRolling = true;
  const resultEl = document.getElementById("dice-result");
  resultEl.textContent = "Zarlar atılıyor...";
  const dieEls = [document.getElementById("die-0"), document.getElementById("die-1")];
  dieEls.forEach((d) => d.classList.add("rolling"));

  const spinInterval = setInterval(() => {
    dieEls.forEach((d) => (d.textContent = DICE_FACES[Math.floor(Math.random() * 6)]));
  }, 80);

  setTimeout(() => {
    clearInterval(spinInterval);
    const a = Math.floor(Math.random() * 6) + 1;
    const b = Math.floor(Math.random() * 6) + 1;
    dieEls[0].textContent = DICE_FACES[a - 1];
    dieEls[1].textContent = DICE_FACES[b - 1];
    dieEls.forEach((d) => d.classList.remove("rolling"));
    const sum = a + b;

    if (diceCheckWin(diceBet, sum)) {
      const total = amount * (diceBet.odds + 1);
      addCredits(total, "Zar kazancı");
      resultEl.textContent = `Toplam: ${sum} — Kazandın! +${fmt(total)} kredi`;
      resultEl.className = "rl-result rl-result-kirmizi";
      playWinEffect();
    } else {
      resultEl.textContent = `Toplam: ${sum} — Kaybettin.`;
      resultEl.className = "rl-result";
    }
    diceRolling = false;
  }, 900);
}
