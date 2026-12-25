setTimeout(() => {
  const sp = document.getElementById('splash');
  sp.classList.add('open');
  setTimeout(() => sp.style.display = 'none', 950);
}, 1800);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x87a8c9, 0.012);
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 130);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);

const amb = new THREE.AmbientLight(0xffe9cc, 0.65); scene.add(amb);
const sun = new THREE.DirectionalLight(0xfff0d6, 1.0);
sun.position.set(14, 24, 12); sun.castShadow = true; scene.add(sun);

const { moto, car, cafeLights, warmLamp } = buildWorld(scene);
const player = createHuman(0xe74c3c, 0x2c3e50, true);
player.position.set(0, 0, 0.4); scene.add(player);

const npc1 = createHuman(0x2980b9, 0x34495e); npc1.position.set(-8, 0, -0.5); scene.add(npc1);
const npc2 = createHuman(0x27ae60, 0x5d4037); npc2.position.set(9, 0, 0.8); scene.add(npc2);

const ITEMS = [
  { id: 'kopi', cat: 'drink', icon: '☕', name: 'Kopi Hitam', price: 10000 },
  { id: 'susu', cat: 'drink', icon: '🧋', name: 'Es Kopi Susu', price: 18000 },
  { id: 'capp', cat: 'drink', icon: '🥛', name: 'Cappuccino', price: 20000 },
  { id: 'matcha', cat: 'drink', icon: '🍵', name: 'Matcha Latte', price: 22000 },
  { id: 'roti', cat: 'food', icon: '🍞', name: 'Roti Bakar', price: 15000 },
  { id: 'crois', cat: 'food', icon: '🥐', name: 'Croissant', price: 18000 },
  { id: 'donat', cat: 'food', icon: '🍩', name: 'Donat Coklat', price: 12000 },
  { id: 'kentang', cat: 'food', icon: '🍟', name: 'Kentang Goreng', price: 16000 }
];

let state = {
  money: 50000, qris: 0, wallets: { neobank: 0, dana: 0, gopay: 0, ovo: 0 },
  energy: 100, lv: 1, upg: 100000, day: 1, min: 420,
  sprint: false, crashed: false, shake: 0, order: [], payMethod: 'QRIS'
};
let joy = { x: 0, y: 0, active: false };

ITEMS.forEach(it => {
  const btn = document.createElement('button');
  btn.className = 'item-btn';
  btn.innerHTML = `<b>${it.icon}</b>${it.name}<br>Rp ${(it.price/1000)}k`;
  btn.onclick = () => serveItem(it.id);
  document.getElementById(it.cat === 'drink' ? 'shelf-drink' : 'shelf-food').appendChild(btn);
});

function newOrder() {
  state.order = [];
  state.payMethod = Math.random() < 0.65 ? 'QRIS' : 'TUNAI';
  document.getElementById('pay-type').innerText = state.payMethod;
  const count = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i++) state.order.push({ ...ITEMS[Math.floor(Math.random() * ITEMS.length)], done: false });
  renderOrder();
}
function renderOrder() {
  document.getElementById('order-list').innerHTML = state.order.map(o =>
    `<div class="note-row ${o.done ? 'done' : ''}"><span>${o.icon} ${o.name}</span><span>${o.done ? '✓' : '0/1'}</span></div>`
  ).join('');
}
function serveItem(id) {
  const target = state.order.find(o => o.id === id && !o.done);
  if (!target || state.energy < 4) return;
  target.done = true; state.energy = Math.max(0, state.energy - 4);
  renderOrder(); updateHUD();
  if (state.order.every(o => o.done)) {
    const total = state.order.reduce((s, o) => s + o.price * state.lv, 0);
    if (state.payMethod === 'QRIS') {
      state.qris += total;
      playQrisSoundbox(total);
      document.getElementById('cust-msg').innerText = `Bayar pakai QRIS Rp ${total.toLocaleString('id-ID')}!`;
    } else {
      state.money += total;
      document.getElementById('cust-msg').innerText = `Bayar Tunai Rp ${total.toLocaleString('id-ID')}! Makasih Kak!`;
    }
    updateHUD();
    setTimeout(() => { document.getElementById('cust-msg').innerText = 'Pelanggan baru datang memesan...'; newOrder(); }, 1200);
  }
}

const jz = document.getElementById('joy-zone'), jk = document.getElementById('joy-knob');
function handleJoy(cx, cy) {
  const r = jz.getBoundingClientRect();
  let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
  const dist = Math.min(32, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx);
  jk.style.transform = `translate(${Math.cos(ang)*dist}px, ${Math.sin(ang)*dist}px)`;
  joy.x = (Math.cos(ang)*dist)/32; joy.y = (Math.sin(ang)*dist)/32;
}
jz.addEventListener('touchstart', e => { joy.active = true; handleJoy(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
jz.addEventListener('touchmove', e => { if (joy.active) { e.preventDefault(); handleJoy(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
jz.addEventListener('touchend', () => { joy.active = false; joy.x = 0; joy.y = 0; jk.style.transform = 'translate(0,0)'; });

function setSprint(v) { state.sprint = v; }
function toggleCafe(open) {
  if (open && player.position.distanceTo(new THREE.Vector3(0, 0, -1)) > 5.5) {
    document.getElementById('mission-txt').innerText = 'Dekati depan Warung Cafe dulu!'; return;
  }
  document.getElementById('cafe-modal').classList.toggle('hidden', !open);
  if (open && state.order.length === 0) newOrder();
}
function upgradeCafe() {
  if (state.money >= state.upg) { state.money -= state.upg; state.lv++; state.upg = Math.floor(state.upg * 1.8); updateHUD(); }
}
function doSideJob() {
  if (state.energy < 20) return;
  state.energy -= 20; state.money += 20000; updateHUD();
  document.getElementById('mission-txt').innerText = 'Pesanan kopi berhasil diantar!';
}

function triggerCrash() {
  if (state.crashed) return;
  state.crashed = true; state.shake = 25;
  document.getElementById('crash-flash').style.opacity = '1';
  setTimeout(() => document.getElementById('crash-flash').style.opacity = '0', 300);
  setTimeout(() => document.getElementById('rs-modal').classList.remove('hidden'), 1100);
}
function leaveHospital() {
  state.money = Math.max(0, state.money - 15000); state.energy = 60;
  state.min = (state.min + 120) % 1440; state.crashed = false;
  player.position.set(0, 0, 0.4); player.rotation.set(0, 0, 0);
  document.getElementById('rs-modal').classList.add('hidden'); updateHUD();
}

function openSleepModal() {
  if (state.min < 1140 && state.min > 300) {
    document.getElementById('mission-txt').innerText = 'Belum malam! Tunggu jam 19.00 untuk tidur.'; return;
  }
  document.getElementById('sleep-modal').classList.remove('hidden');
}
function sleepNow() {
  state.day++; state.min = 360; state.energy = 100;
  player.position.set(-11.5, 0, -1.2);
  document.getElementById('sleep-modal').classList.add('hidden');
  document.getElementById('mission-txt').innerText = `Selamat pagi Hari ${state.day}! Energi penuh.`;
  updateHUD();
}

function updateHUD() {
  document.getElementById('money').innerText = state.money.toLocaleString('id-ID');
  document.getElementById('qris-hud').innerText = state.qris.toLocaleString('id-ID');
  document.getElementById('energy-txt').innerText = Math.floor(state.energy) + '%';
  document.getElementById('energy-bar').style.width = state.energy + '%';
  document.getElementById('lv').innerText = state.lv;
  document.getElementById('upg-cost').innerText = state.upg.toLocaleString('id-ID');
  document.getElementById('stars').innerText = '★'.repeat(Math.min(5, state.lv + 1)) + '☆'.repeat(Math.max(0, 4 - state.lv));
}

setInterval(() => {
  state.min = (state.min + 2) % 1440;
  const hr = Math.floor(state.min / 60), mn = state.min % 60;
  const phase = hr >= 19 || hr < 5 ? 'MALAM' : hr >= 15 ? 'SORE' : 'PAGI';
  document.getElementById('clock').innerText = `${String(hr).padStart(2,'0')}.${String(mn).padStart(2,'0')}`;
  document.getElementById('day').innerText = `HARI ${state.day} • ${phase}`;

  const isNight = hr >= 19 || hr < 5, isDusk = hr >= 16 && hr < 19;
  const skyCol = isNight ? 0x0d1526 : isDusk ? 0xd98a5f : 0x87a8c9;
  scene.background = new THREE.Color(skyCol); scene.fog.color.setHex(skyCol);
  sun.intensity = isNight ? 0.15 : isDusk ? 0.65 : 1.05;
  amb.intensity = isNight ? 0.28 : 0.65;
  warmLamp.intensity = isNight ? 2.4 : 0.4;
  cafeLights.forEach(b => b.material.emissiveIntensity = isNight ? 2.0 : 0.3);
}, 1000);

function animate() {
  requestAnimationFrame(animate);
  const t = Date.now() * 0.01;
  if (state.crashed) {
    player.rotation.x += 0.18; player.position.y = Math.max(0.3, Math.sin(t) * 1.2);
  } else if (Math.hypot(joy.x, joy.y) > 0.1) {
    const spd = (state.sprint && state.energy > 5) ? 0.14 : 0.08;
    player.position.x = Math.max(-18, Math.min(18, player.position.x + joy.x * spd));
    player.position.z = Math.max(-1.4, Math.min(8.8, player.position.z + joy.y * spd));
    player.rotation.y = Math.atan2(joy.x, joy.y);
    const sw = Math.sin(t * (state.sprint ? 1.8 : 1.1)) * 0.55;
    player.userData.legL.rotation.x = sw; player.userData.legR.rotation.x = -sw;
    player.userData.armL.rotation.x = -sw; player.userData.armR.rotation.x = sw;
    if (state.sprint) { state.energy = Math.max(0, state.energy - 0.04); updateHUD(); }
  }

  moto.position.x -= 0.24; if (moto.position.x < -30) moto.position.x = 34;
  car.position.x += 0.20; if (car.position.x > 34) car.position.x = -34;
  document.getElementById('warn-banner').style.display = ((moto.position.x > 4 && moto.position.x < 18) && player.position.z > 1.8) ? 'block' : 'none';
  if (!state.crashed && (player.position.distanceTo(moto.position) < 1.5 || player.position.distanceTo(car.position) < 2.2)) triggerCrash();

  npc1.position.x += 0.03; if (npc1.position.x > 16) npc1.position.x = -16; npc1.rotation.y = Math.PI / 2;
  npc2.position.x -= 0.025; if (npc2.position.x < -16) npc2.position.x = 16; npc2.rotation.y = -Math.PI / 2;

  const sh = state.shake > 0 ? (Math.random() - 0.5) * 0.6 : 0; if (state.shake > 0) state.shake--;
  camera.position.lerp(new THREE.Vector3(player.position.x - 7 + sh, 10.2 + sh, player.position.z + 11), 0.08);
  camera.lookAt(player.position.x, 0.9, player.position.z - 1);
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
updateHUD(); animate();
