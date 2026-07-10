// Sultan Ruleti - Avrupa ruleti (0-36)
const ROULETTE_RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
let rouletteBet = { kind: "color", value: "kirmizi", odds: 1 };
let rouletteSpinning = false;

function rouletteColorOf(n) {
  if (n === 0) return "yesil";
  return ROULETTE_RED.has(n) ? "kirmizi" : "siyah";
}

function rouletteCheckWin(bet, result) {
  if (bet.kind === "number") return bet.value === result;
  if (bet.kind === "color") return rouletteColorOf(result) === bet.value;
  if (bet.kind === "parity") {
    if (result === 0) return false;
    const isEven = result % 2 === 0;
    return (bet.value === "cift") === isEven;
  }
  if (bet.kind === "half") {
    if (result === 0) return false;
    return (bet.value === "1" && result <= 18) || (bet.value === "2" && result >= 19);
  }
  return false;
}

function mountRoulette() {
  const mount = document.getElementById("mount-roulette");
  const numberGrid = Array.from({ length: 37 }, (_, n) => {
    const cls = rouletteColorOf(n);
    return `<button class="rl-num rl-${cls}" data-num="${n}">${n}</button>`;
  }).join("");

  mount.innerHTML = `
    <h2 class="screen-title">Sultan Ruleti</h2>
    <div class="rl-wheel-wrap">
      <div class="rl-wheel" id="rl-wheel">🎡</div>
      <div class="rl-pointer">▼</div>
    </div>
    <div class="rl-result" id="rl-result">Bahsini seç ve çevir</div>

    <div class="bet-type-row">
      <button class="bet-type-btn active" data-kind="color">Renk</button>
      <button class="bet-type-btn" data-kind="parity">Çift/Tek</button>
      <button class="bet-type-btn" data-kind="half">Yarım</button>
      <button class="bet-type-btn" data-kind="number">Tek Sayı</button>
    </div>

    <div id="rl-options">
      <div class="rl-choice-row" data-for="color">
        <button class="choice-btn rl-kirmizi-btn" data-val="kirmizi">Kırmızı (1:1)</button>
        <button class="choice-btn rl-siyah-btn" data-val="siyah">Siyah (1:1)</button>
      </div>
      <div class="rl-choice-row hidden" data-for="parity">
        <button class="choice-btn" data-val="cift">Çift (1:1)</button>
        <button class="choice-btn" data-val="tek">Tek (1:1)</button>
      </div>
      <div class="rl-choice-row hidden" data-for="half">
        <button class="choice-btn" data-val="1">1-18 (1:1)</button>
        <button class="choice-btn" data-val="2">19-36 (1:1)</button>
      </div>
      <div class="rl-choice-row hidden" data-for="number">
        <div class="rl-num-grid">${numberGrid}</div>
        <div class="rl-num-hint">Seçili sayı: <span id="rl-selected-num">-</span> (35:1)</div>
      </div>
    </div>

    <div class="bet-amount-row">
      <input type="number" id="rl-amount" placeholder="Bahis miktarı" min="1" value="50" />
      <button class="ottoman-btn" id="rl-spin">Çevir</button>
    </div>
  `;

  mount.querySelectorAll(".bet-type-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      mount.querySelectorAll(".bet-type-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const kind = btn.dataset.kind;
      mount.querySelectorAll("[data-for]").forEach((row) => row.classList.toggle("hidden", row.dataset.for !== kind));
      if (kind === "color") rouletteBet = { kind, value: "kirmizi", odds: 1 };
      if (kind === "parity") rouletteBet = { kind, value: "cift", odds: 1 };
      if (kind === "half") rouletteBet = { kind, value: "1", odds: 1 };
      if (kind === "number") rouletteBet = { kind, value: 0, odds: 35 };
    });
  });

  mount.querySelectorAll(".choice-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = btn.closest(".rl-choice-row");
      row.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      rouletteBet.value = btn.dataset.val;
    });
  });

  mount.querySelectorAll(".rl-num").forEach((btn) => {
    btn.addEventListener("click", () => {
      mount.querySelectorAll(".rl-num").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      rouletteBet.value = parseInt(btn.dataset.num, 10);
      document.getElementById("rl-selected-num").textContent = btn.dataset.num;
    });
  });

  document.getElementById("rl-spin").addEventListener("click", rouletteSpin);
}

function rouletteSpin() {
  if (rouletteSpinning) return;
  const amount = parseInt(document.getElementById("rl-amount").value, 10);
  if (!amount || amount <= 0) return showToast("Geçerli bir bahis miktarı gir.");
  if (!trySpend(amount, "Rulet bahsi")) return;

  rouletteSpinning = true;
  const wheel = document.getElementById("rl-wheel");
  const resultEl = document.getElementById("rl-result");
  resultEl.textContent = "Çark dönüyor...";
  const spins = 4 + Math.random() * 3;
  wheel.style.transition = "transform 2.2s cubic-bezier(0.2, 0.8, 0.2, 1)";
  wheel.style.transform = `rotate(${spins * 360}deg)`;

  setTimeout(() => {
    const result = Math.floor(Math.random() * 37);
    const color = rouletteColorOf(result);
    const colorLabel = color === "kirmizi" ? "Kırmızı" : color === "siyah" ? "Siyah" : "Yeşil";
    resultEl.textContent = `Sonuç: ${result} (${colorLabel})`;
    resultEl.className = `rl-result rl-result-${color}`;

    if (rouletteCheckWin(rouletteBet, result)) {
      const total = amount * (rouletteBet.odds + 1);
      addCredits(total, "Rulet kazancı");
      showToast(`Kazandın! +${fmt(total)} kredi`);
      playWinEffect();
    } else {
      showToast("Kaybettin, bir dahaki sefere!");
    }
    wheel.style.transition = "none";
    wheel.style.transform = "rotate(0deg)";
    rouletteSpinning = false;
  }, 2200);
}
