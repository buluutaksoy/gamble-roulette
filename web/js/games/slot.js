// Hazine Makinesi - 3 çarklı slot makinesi
const SLOT_SYMBOLS = [
  { s: "🥁", w: 30, x3: 5 },
  { s: "🌷", w: 24, x3: 8 },
  { s: "⭐", w: 18, x3: 10 },
  { s: "🪙", w: 14, x3: 15 },
  { s: "🌙", w: 9, x3: 20 },
  { s: "💎", w: 5, x3: 50 },
];
const SLOT_WEIGHTED = SLOT_SYMBOLS.flatMap((sym) => Array(sym.w).fill(sym));
let slotSpinning = false;

function slotRandomSymbol() {
  return SLOT_WEIGHTED[Math.floor(Math.random() * SLOT_WEIGHTED.length)];
}

function mountSlot() {
  const mount = document.getElementById("mount-slot");
  mount.innerHTML = `
    <h2 class="screen-title">Hazine Makinesi</h2>
    <div class="slot-machine">
      <div class="slot-reel" id="reel-0"><span>🥁</span></div>
      <div class="slot-reel" id="reel-1"><span>🥁</span></div>
      <div class="slot-reel" id="reel-2"><span>🥁</span></div>
    </div>
    <div class="rl-result" id="slot-result">Çevirmek için bahis yap</div>
    <div class="paytable">
      ${SLOT_SYMBOLS.slice()
        .reverse()
        .map((s) => `<span class="paytable-item">${s.s}${s.s}${s.s} = ${s.x3}x</span>`)
        .join("")}
      <span class="paytable-item">İki eşleşme = 2x</span>
    </div>
    <div class="bet-amount-row">
      <input type="number" id="slot-amount" placeholder="Bahis miktarı" min="1" value="50" />
      <button class="ottoman-btn" id="slot-spin">Çevir</button>
    </div>
  `;
  document.getElementById("slot-spin").addEventListener("click", slotSpin);
}

function slotSpin() {
  if (slotSpinning) return;
  const amount = parseInt(document.getElementById("slot-amount").value, 10);
  if (!amount || amount <= 0) return showToast("Geçerli bir bahis miktarı gir.");
  if (!trySpend(amount, "Slot bahsi")) return;

  slotSpinning = true;
  const resultEl = document.getElementById("slot-result");
  resultEl.textContent = "Çarklar dönüyor...";
  const reels = [0, 1, 2].map((i) => document.getElementById(`reel-${i}`));
  reels.forEach((r) => r.classList.add("spinning"));

  const spinIntervals = reels.map((r) =>
    setInterval(() => {
      r.querySelector("span").textContent = slotRandomSymbol().s;
    }, 80)
  );

  const finalSymbols = [slotRandomSymbol(), slotRandomSymbol(), slotRandomSymbol()];
  reels.forEach((r, i) => {
    setTimeout(() => {
      clearInterval(spinIntervals[i]);
      r.querySelector("span").textContent = finalSymbols[i].s;
      r.classList.remove("spinning");
      r.classList.add("landed");
      setTimeout(() => r.classList.remove("landed"), 300);
    }, 900 + i * 400);
  });

  setTimeout(() => {
    const [a, b, c] = finalSymbols;
    let payout = 0;
    if (a.s === b.s && b.s === c.s) {
      payout = amount * a.x3;
    } else if (a.s === b.s || b.s === c.s || a.s === c.s) {
      payout = amount * 2;
    }
    if (payout > 0) {
      addCredits(payout, "Slot kazancı");
      resultEl.textContent = `Kazandın! +${fmt(payout)} kredi`;
      resultEl.className = "rl-result rl-result-kirmizi";
      playWinEffect();
    } else {
      resultEl.textContent = "Kaybettin, bir dahaki sefere!";
      resultEl.className = "rl-result";
    }
    slotSpinning = false;
  }, 900 + 2 * 400 + 200);
}
