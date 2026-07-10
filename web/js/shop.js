// Kapalıçarşı - kredi ile satın alınabilen kozmetik eşyalar (oyun avantajı sağlamaz)
const SHOP_ITEMS = [
  // Unvanlar
  { id: "default", slot: "title", name: "Yolcu", label: "Yolcu", price: 0, emoji: "🧳", desc: "Herkesin başladığı unvan." },
  { id: "title-aga", slot: "title", name: "Şanslı Ağa", label: "Şanslı Ağa", price: 800, emoji: "🎩", desc: "Saray kumarhanesinde tanınırsın." },
  { id: "title-pasha", slot: "title", name: "Kumar Paşası", label: "Kumar Paşası", price: 2000, emoji: "🪖", desc: "Masalarda adın anılır." },
  { id: "title-sultan", slot: "title", name: "Rulet Sultanı", label: "☾ Rulet Sultanı ☾", price: 5000, emoji: "👑", desc: "En yüksek unvan." },

  // Masa örtüleri
  { id: "default", slot: "tableCloth", name: "Klasik Kadife", price: 0, emoji: "🟥", desc: "Standart masa örtüsü.", swatch: "#6b1420" },
  { id: "cloth-emerald", slot: "tableCloth", name: "Zümrüt Örtü", price: 600, emoji: "🟩", desc: "Topkapı yeşili kadife.", swatch: "#0f5132" },
  { id: "cloth-sapphire", slot: "tableCloth", name: "Lacivert Örtü", price: 600, emoji: "🟦", desc: "Gece mavisi ipek.", swatch: "#0d2b4e" },
  { id: "cloth-gold", slot: "tableCloth", name: "Altın Yaldız Örtü", price: 1500, emoji: "🟨", desc: "Saf altın yaldızlı örtü.", swatch: "#b8860b" },

  // Kart sırtları
  { id: "default", slot: "cardBack", name: "Sade Sırt", price: 0, emoji: "🂠", desc: "Standart kart deseni." },
  { id: "back-tugra", slot: "cardBack", name: "Tuğra Deseni", price: 700, emoji: "🀄", desc: "Padişah tuğrası işlemeli." },
  { id: "back-lale", slot: "cardBack", name: "Lale Deseni", price: 700, emoji: "🌷", desc: "Klasik Osmanlı lale motifi." },

  // Çerçeveler
  { id: "default", slot: "frame", name: "Sade Çerçeve", price: 0, emoji: "⬜", desc: "Standart görünüm." },
  { id: "frame-vezir", slot: "frame", name: "Vezir Çerçevesi", price: 1000, emoji: "🟫", desc: "Oymalı ahşap kenarlık." },
  { id: "frame-sultan", slot: "frame", name: "Sultan Çerçevesi", price: 3000, emoji: "🟧", desc: "Altın yaldızlı saray kenarlığı." },

  // Kazanma efektleri
  { id: "default", slot: "winEffect", name: "Altın Sikke", price: 0, emoji: "🪙", desc: "Standart kazanma efekti." },
  { id: "fx-firework", slot: "winEffect", name: "Havai Fişek", price: 900, emoji: "🎆", desc: "Kazandığında gökyüzü aydınlanır." },
  { id: "fx-confetti", slot: "winEffect", name: "Konfeti Yağmuru", price: 900, emoji: "🎉", desc: "Renkli konfetiler saçılır." },
];

function renderShop() {
  const grid = document.getElementById("shop-grid");
  if (!grid) return;

  const slotLabels = {
    title: "Unvanlar",
    tableCloth: "Masa Örtüleri",
    cardBack: "Kart Sırtları",
    frame: "Çerçeveler",
    winEffect: "Kazanma Efektleri",
  };

  const slots = ["title", "tableCloth", "cardBack", "frame", "winEffect"];
  grid.innerHTML = slots
    .map((slot) => {
      const items = SHOP_ITEMS.filter((i) => i.slot === slot);
      const cards = items
        .map((item) => {
          const owned = ownsItem(item.id) || item.price === 0;
          const equipped = state.equipped[item.slot] === item.id;
          let btn;
          if (equipped) {
            btn = `<button class="shop-btn equipped" disabled>Kuşanıldı</button>`;
          } else if (owned) {
            btn = `<button class="shop-btn" data-equip="${item.slot}|${item.id}">Kuşan</button>`;
          } else {
            btn = `<button class="shop-btn buy" data-buy="${item.slot}|${item.id}">${fmt(item.price)} 🪙</button>`;
          }
          const swatch = item.swatch ? `style="background:${item.swatch}"` : "";
          return `
            <div class="shop-card ${equipped ? "is-equipped" : ""}">
              <div class="shop-card-emoji" ${swatch}>${item.emoji}</div>
              <div class="shop-card-name">${item.name}</div>
              <div class="shop-card-desc">${item.desc}</div>
              ${btn}
            </div>`;
        })
        .join("");
      return `<div class="shop-section"><h3 class="section-subtitle">${slotLabels[slot]}</h3><div class="shop-row">${cards}</div></div>`;
    })
    .join("");

  grid.querySelectorAll("[data-buy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [slot, id] = btn.dataset.buy.split("|");
      const item = SHOP_ITEMS.find((i) => i.slot === slot && i.id === id);
      buyItem(item);
      renderShop();
    });
  });
  grid.querySelectorAll("[data-equip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [slot, id] = btn.dataset.equip.split("|");
      const item = SHOP_ITEMS.find((i) => i.slot === slot && i.id === id);
      equipItem(item);
      renderShop();
    });
  });
}

function playWinEffect() {
  const fx = state.equipped.winEffect;
  if (fx === "fx-confetti" || fx === "fx-firework" || fx === "default") {
    spawnConfetti(fx === "default" ? 30 : 70);
  }
  spawnCoinBurst(fx === "default" ? 24 : 40);
}
