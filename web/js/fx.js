// Görsel efektler: toast bildirimleri ve konfeti/altın patlaması
function showToast(msg) {
  const layer = document.getElementById("toast-layer");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  layer.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 300);
  }, 2200);
}

const fxCanvas = document.getElementById("fx-canvas");
const fxCtx = fxCanvas.getContext("2d");
let fxParticles = [];
let fxRunning = false;

function resizeFxCanvas() {
  fxCanvas.width = window.innerWidth;
  fxCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeFxCanvas);
resizeFxCanvas();

const CONFETTI_COLORS = ["#d4af37", "#f0d878", "#6b1420", "#0f5132", "#f4e9d8"];

function spawnConfetti(count = 60) {
  const w = fxCanvas.width;
  for (let i = 0; i < count; i++) {
    fxParticles.push({
      x: w / 2 + (Math.random() - 0.5) * 200,
      y: -20,
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 3 + 2,
      size: Math.random() * 6 + 4,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.3,
      life: 0,
      kind: "confetti",
    });
  }
  runFx();
}

function spawnCoinBurst(count = 24) {
  const w = fxCanvas.width;
  const h = fxCanvas.height;
  for (let i = 0; i < count; i++) {
    fxParticles.push({
      x: w / 2,
      y: h / 2,
      vx: (Math.random() - 0.5) * 10,
      vy: -Math.random() * 8 - 4,
      size: 14,
      color: "#d4af37",
      rot: 0,
      vrot: (Math.random() - 0.5) * 0.4,
      life: 0,
      kind: "coin",
      gravity: 0.4,
    });
  }
  runFx();
}

function runFx() {
  if (fxRunning) return;
  fxRunning = true;
  requestAnimationFrame(stepFx);
}

function stepFx() {
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  fxParticles.forEach((p) => {
    p.life++;
    p.x += p.vx;
    p.vy += p.kind === "coin" ? p.gravity : 0.12;
    p.y += p.vy;
    p.rot += p.vrot;
    fxCtx.save();
    fxCtx.translate(p.x, p.y);
    fxCtx.rotate(p.rot);
    if (p.kind === "coin") {
      fxCtx.fillStyle = "#d4af37";
      fxCtx.strokeStyle = "#8a6d1d";
      fxCtx.beginPath();
      fxCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.stroke();
      fxCtx.fillStyle = "#8a6d1d";
      fxCtx.font = "10px serif";
      fxCtx.textAlign = "center";
      fxCtx.fillText("☾", 0, 4);
    } else {
      fxCtx.fillStyle = p.color;
      fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    }
    fxCtx.restore();
  });
  fxParticles = fxParticles.filter((p) => p.y < fxCanvas.height + 40 && p.life < 260);
  if (fxParticles.length > 0) {
    requestAnimationFrame(stepFx);
  } else {
    fxRunning = false;
  }
}
