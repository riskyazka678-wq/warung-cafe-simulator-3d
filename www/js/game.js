const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2c1e16);
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 4.5, 6.5);
camera.lookAt(0, 0.8, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const dirLight = new THREE.DirectionalLight(0xffe0b2, 0.9);
dirLight.position.set(4, 8, 5);
scene.add(dirLight);

// Lantai & Meja Kasir
const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ color: 0x4a3525 }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const counter = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 1.2), new THREE.MeshStandardMaterial({ color: 0x8d5524 }));
counter.position.set(0, 0.6, 1.5);
scene.add(counter);

// Pelanggan 3D
const customer = new THREE.Group();
const body = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 1.2, 12), new THREE.MeshStandardMaterial({ color: 0x3498db }));
body.position.y = 0.6;
const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffdbac }));
head.position.y = 1.45;
customer.add(body, head);
customer.position.set(0, 0, -0.5);
scene.add(customer);

function initUI() {
  const box = document.getElementById('menu-buttons');
  MENU.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'menu-btn';
    btn.innerText = `${item.name}\nRp ${item.price.toLocaleString()}`;
    btn.onclick = () => serveOrder(item.id);
    box.appendChild(btn);
  });
  nextCustomer();
}

function nextCustomer() {
  state.currentOrder = MENU[Math.floor(Math.random() * MENU.length)];
  state.timer = 100;
  body.material.color.setHex(Math.random() * 0xffffff);
  document.getElementById('order-text').innerText = `Pesan: ${state.currentOrder.name}`;
  updateHUD();
}

function serveOrder(id) {
  if (!state.currentOrder) return;
  if (id === state.currentOrder.id) {
    state.money += state.currentOrder.price * state.level;
    state.served++;
    nextCustomer();
  } else {
    state.timer = Math.max(0, state.timer - 20);
  }
}

function upgradeCafe() {
  if (state.money >= state.upgradeCost) {
    state.money -= state.upgradeCost;
    state.level++;
    state.upgradeCost = Math.floor(state.upgradeCost * 1.8);
    updateHUD();
  }
}

function updateHUD() {
  document.getElementById('money').innerText = state.money.toLocaleString();
  document.getElementById('level').innerText = state.level;
  document.getElementById('served').innerText = state.served;
  document.getElementById('upg-cost').innerText = state.upgradeCost.toLocaleString();
}

setInterval(() => {
  if (state.currentOrder) {
    state.timer -= 2;
    document.getElementById('order-timer').style.width = state.timer + '%';
    if (state.timer <= 0) nextCustomer();
  }
}, 250);

function animate() {
  requestAnimationFrame(animate);
  customer.position.y = Math.sin(Date.now() * 0.004) * 0.08;
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

initUI();
animate();
