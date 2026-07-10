// Uygulama girişi: navigasyon, menü, kurulum
const mounted = {};

function showScreen(name) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  const target = document.querySelector(`.screen[data-screen="${name}"]`);
  if (target) target.classList.add("active");

  if (!mounted[name]) {
    const mountFns = {
      roulette: mountRoulette,
      slot: mountSlot,
      blackjack: mountBlackjack,
      dice: mountDice,
      hilo: mountHilo,
      mines: mountMines,
      shop: renderShop,
    };
    if (mountFns[name]) {
      mountFns[name]();
      mounted[name] = true;
    }
  }
  if (name === "shop") renderShop();
  if (name === "wallet") refreshWalletUI();
  window.scrollTo(0, 0);
}

function initMenu() {
  document.querySelectorAll(".game-tile").forEach((btn) => {
    btn.addEventListener("click", () => showScreen(btn.dataset.game));
  });
  document.getElementById("btn-home").addEventListener("click", () => showScreen("menu"));
  document.getElementById("btn-shop").addEventListener("click", () => showScreen("shop"));
  document.getElementById("btn-open-shop-2").addEventListener("click", () => showScreen("shop"));
  document.getElementById("btn-wallet").addEventListener("click", () => showScreen("wallet"));
  document.getElementById("btn-open-wallet").addEventListener("click", () => showScreen("wallet"));
  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => showScreen(btn.dataset.back));
  });
}

function initWallet() {
  document.getElementById("btn-claim-vault").addEventListener("click", claimVault);
  document.getElementById("btn-deposit-bank").addEventListener("click", () => {
    const amt = parseInt(document.getElementById("transfer-amount").value, 10);
    depositToBank(amt);
  });
  document.getElementById("btn-withdraw-bank").addEventListener("click", () => {
    const amt = parseInt(document.getElementById("transfer-amount").value, 10);
    withdrawFromBank(amt);
  });
}

function startVaultTimer() {
  setInterval(() => {
    if (document.querySelector('.screen[data-screen="wallet"]').classList.contains("active")) {
      refreshWalletUI();
    }
  }, 60000);
}

document.addEventListener("DOMContentLoaded", () => {
  initMenu();
  initWallet();
  applyEquipped();
  refreshWalletUI();
  startVaultTimer();
  showScreen("menu");

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
});
