const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87a8c9);
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffe9cc, 0.65));
const sun = new THREE.DirectionalLight(0xfff0d6, 0.95);
sun.position.set(14, 22, 12); sun.castShadow = true; scene.add(sun);

const { moto } = buildWorld(scene);
const player = createHuman(0xe74c3c, 0x34495e);
player.position.set(0, 0, 0.4);
scene.add(player);

const npc1 = createHuman(0x2980b9, 0x2c3e50); npc1.position.set(-8, 0, -0.5); scene.add(npc1);
const npc2 = createHuman(0x27ae60, 0x5d4037); npc2.position.set(9, 0, 0.8); scene.add(npc2);

const MENU = [
  { id: 'kopi', name: '☕ Kopi Hitam', price: 10000 },
  { id: 'susu', name: '🧋 Es Kopi Susu', price: 18000 },
  { id: 'teh', name: '🍵 Teh Tarik', price: 12000 },
  { id: 'roti', name: '🍞 Roti Bakar', price: 15000 }
];

let state = { money: 50000, energy: 100, lv: 1, upg: 100000, served: 0, min: 480, order: MENU[0], sprint: false };
let joy = { x: 0, y: 0, active: false };

const jz = document.getElementById('joy-zone'), jk = document.getElementById('joy-knob');
function handleJoy(cx, cy) {
  const r = jz.getBoundingClientRect();
  let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
  const dist = Math.min(36, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx);
  jk.style.transform = `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist}px)`;
  joy.x = (Math.cos(ang) * dist) / 36; joy.y = (Math.sin(ang) * dist) / 36;
}
jz.addEventListener('touchstart', e => { joy.active = true; handleJoy(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
jz.addEventListener('touchmove', e => { if (joy.active) { e.preventDefault(); handleJoy(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
jz.addEventListener('touchend', () => { joy.active = false; joy.x = 0; joy.y = 0; jk.style.transform = 'translate(0,0)'; });

function setSprint(v) { state.sprint = v; }
function toggleWarung(open) {
  if (open && player.position.distanceTo(new THREE.Vector3(0, 0, -1)) > 5.5) {
    document.getElementById('mission-txt').innerText = 'Dekati depan Warung dulu!';
    return;
  }
  document.getElementById('warung-modal').classList.toggle('hidden', !open);
  if (open) newOrder();
}
function newOrder() {
  state.order = MENU[Math.floor(Math.random() * MENU.length)];
  document.getElementById('order-name').innerText = state.order.name;
}
function serve(id) {
  if (id === state.order.id && state.energy >= 5) {
    state.money += state.order.price * state.lv;
    state.energy = Math.max(0, state.energy - 5);
    state.served++;
    document.getElementById('mission-txt').innerText = `Terlayani ${state.served} pelanggan!`;
    newOrder(); updateHUD();
  }
}
function upgradeWarung() {
  if (state.money >= state.upg) {
    state.money -= state.upg; state.lv++; state.upg = Math.floor(state.upg * 1.8); updateHUD();
  }
}
function doSideJob(t) {
  if (state.energy < 20) return;
  state.energy -= 20; state.money += (t === 'sembako' ? 25000 : 15000);
  document.getElementById('mission-txt').innerText = 'Kerja sampingan selesai!';
  updateHUD();
}
function restPlayer() { state.energy = Math.min(100, state.energy + 50); updateHUD(); }
function updateHUD() {
  document.getElementById('money').innerText = state.money.toLocaleString('id-ID');
  document.getElementById('energy-txt').innerText = Math.floor(state.energy) + '%';
  document.getElementById('energy-bar').style.width = state.energy + '%';
  document.getElementById('lv').innerText = state.lv;
  document.getElementById('upg-cost').innerText = state.upg.toLocaleString('id-ID');
  document.getElementById('stars').innerText = '★'.repeat(Math.min(5, state.lv + 1)) + '☆'.repeat(Math.max(0, 4 - state.lv));
}

setInterval(() => {
  state.min = (state.min + 1) % 1440;
  const h = String(Math.floor(state.min / 60)).padStart(2, '0'), m = String(state.min % 60).padStart(2, '0');
  document.getElementById('clock').innerText = `${h}.${m}`;
}, 1000);

function animate() {
  requestAnimationFrame(animate);
  const t = Date.now() * 0.01;
  const spd = (state.sprint && state.energy > 5) ? 0.14 : 0.08;
  if (Math.hypot(joy.x, joy.y) > 0.1) {
    player.position.x = Math.max(-18, Math.min(18, player.position.x + joy.x * spd));
    player.position.z = Math.max(-1.4, Math.min(8.5, player.position.z + joy.y * spd));
    player.rotation.y = Math.atan2(joy.x, joy.y);
    const sw = Math.sin(t * (state.sprint ? 1.8 : 1.1)) * 0.5;
    player.userData.legL.rotation.x = sw; player.userData.legR.rotation.x = -sw;
    player.userData.armL.rotation.x = -sw; player.userData.armR.rotation.x = sw;
    if (state.sprint) { state.energy = Math.max(0, state.energy - 0.05); updateHUD(); }
  }
  moto.position.x -= 0.22;
  if (moto.position.x < -28) moto.position.x = 32;
  document.getElementById('warn-banner').style.display = (moto.position.x > 4 && moto.position.x < 18 && player.position.z > 1.8) ? 'block' : 'none';
  if (player.position.distanceTo(moto.position) < 1.5) {
    player.position.z = 0.5; state.energy = Math.max(0, state.energy - 15); updateHUD();
  }
  npc1.position.x += 0.03; if (npc1.position.x > 16) npc1.position.x = -16; npc1.rotation.y = Math.PI / 2;
  npc2.position.x -= 0.025; if (npc2.position.x < -16) npc2.position.x = 16; npc2.rotation.y = -Math.PI / 2;
  camera.position.lerp(new THREE.Vector3(player.position.x - 7, 10.5, player.position.z + 11), 0.08);
  camera.lookAt(player.position.x, 0.8, player.position.z - 1);
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
updateHUD(); animate();
