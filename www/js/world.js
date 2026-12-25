function makeTex(bg, fn) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 256);
  fn(ctx); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

function buildWorld(scene) {
  const asphaltTex = makeTex('#2b2f36', ctx => {
    for (let i = 0; i < 400; i++) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(Math.random()*256, Math.random()*256, 3, 3); }
  });
  const woodTex = makeTex('#5d4037', ctx => {
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3;
    for (let y = 0; y < 256; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  });
  const signTex = makeTex('#2b1d17', ctx => {
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WARUNG CAFE', 128, 120); ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif';
    ctx.fillText('KOPI & PASTRY', 128, 165);
  });

  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
  const box = (w, h, d, m, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m);
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
  };

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), mat(0x4b6b3e));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  box(80, 0.06, 7.5, mat(0xffffff, { map: asphaltTex }), 0, 0.03, 5.7);
  for (let x = -32; x <= 32; x += 4.5) box(2.2, 0.08, 0.22, 0xeeeeee, x, 0.05, 5.7);
  for (let z = 2.6; z <= 8.8; z += 1.1) box(3.4, 0.08, 0.55, 0xffffff, -5.5, 0.05, z);
  box(80, 0.18, 4.6, 0xcab8a2, 0, 0.09, -0.3);
  for (let x = -34; x <= 34; x += 1.2) box(1.18, 0.22, 0.4, Math.floor(x / 1.2) % 2 === 0 ? 0x1a1a1a : 0xf5f5f5, x, 0.11, 1.9);

  box(9.6, 4.4, 5.5, mat(0xffffff, { map: woodTex }), 0, 2.2, -5.2);
  box(5.6, 1.1, 0.25, mat(0xffffff, { map: signTex }), 0, 3.9, -2.35);
  const awning = box(10.0, 0.22, 2.3, 0x8d4925, 0, 3.3, -1.5); awning.rotation.x = 0.22;

  const cafeLights = [];
  for (let x = -4; x <= 4; x += 1.6) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mat(0xffe082, { emissive: 0xffb300, emissiveIntensity: 0.4 }));
    b.position.set(x, 3.0, -0.6); scene.add(b); cafeLights.push(b);
  }
  const warmLamp = new THREE.PointLight(0xffb74d, 0.5, 16); warmLamp.position.set(0, 3.2, -0.5); scene.add(warmLamp);

  box(5.4, 1.2, 1.1, 0x4e342e, -0.8, 0.6, -2.1);
  box(0.9, 0.7, 0.6, 0x37474f, -2.2, 1.55, -2.1);
  box(0.5, 0.45, 0.4, 0xb0bec5, -1.1, 1.4, -2.1);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 0.85), mat(0xcceeff, { transparent: true, opacity: 0.4 }));
  glass.position.set(0.5, 1.6, -2.1); scene.add(glass);

  [3.6, 6.2].forEach(tx => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.7, 10), mat(0x3e2723)); pole.position.set(tx, 1.35, -1.4); scene.add(pole);
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 14), mat(0xa1887f)); tbl.position.set(tx, 0.9, -1.4); scene.add(tbl);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.55, 10), mat(0xd87a38)); umb.position.set(tx, 2.75, -1.4); scene.add(umb);
    box(0.45, 0.5, 0.45, 0x5d4037, tx - 0.9, 0.25, -1.4); box(0.45, 0.5, 0.45, 0x5d4037, tx + 0.9, 0.25, -1.4);
  });

  // Rumah untuk tidur malam
  box(6.5, 4.0, 5.2, 0xd7ccc8, -11.5, 2.0, -5.2);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.2, 4), mat(0x8d3b24));
  roof.position.set(-11.5, 5.1, -5.2); roof.rotation.y = Math.PI / 4; scene.add(roof);
  box(1.3, 2.2, 0.2, 0x4e342e, -11.5, 1.1, -2.55);

  const moto = new THREE.Group();
  const mB = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.65, 0.55), mat(0xc0392b)); mB.position.y = 0.55;
  const mR = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.9, 10), mat(0x2c3e50)); mR.position.set(0.1, 1.25, 0);
  const mH = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), mat(0x111111)); mH.position.set(0.1, 1.85, 0);
  moto.add(mB, mR, mH); moto.position.set(28, 0, 4.0); scene.add(moto);

  const car = new THREE.Group();
  const cB = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.7), mat(0x2980b9)); cB.position.y = 0.7;
  const cTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.7, 1.5), mat(0x3498db)); cTop.position.set(0.1, 1.45, 0);
  car.add(cB, cTop); car.position.set(-34, 0, 7.3); scene.add(car);

  return { moto, car, cafeLights, warmLamp };
}

function createHuman(shirtColor, pantsColor, isBarista = false) {
  const g = new THREE.Group();
  const m = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 });
  const skin = m(0xf1c27d), shirt = m(shirtColor), pants = m(pantsColor), shoe = m(0x222222);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), skin); head.position.y = 1.66;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), m(0x1c1c1c)); hair.position.y = 1.70;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), shoe); eyeL.position.set(-0.08, 1.68, 0.21);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.08;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 10), skin); neck.position.y = 1.44;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.62, 14), shirt); torso.position.y = 1.12;
  if (isBarista) {
    const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.23, 0.52, 14, 1, true, -0.9, 1.8), m(0x3e2723));
    apron.position.y = 1.05; g.add(apron);
  }
  const makeLeg = (x) => {
    const lg = new THREE.Group(); lg.position.set(x, 0.80, 0);
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.08, 0.68, 12), pants); limb.position.y = -0.34;
    const ft = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 10), shoe); ft.scale.set(1, 0.65, 1.4); ft.position.set(0, -0.70, 0.05);
    lg.add(limb, ft); return lg;
  };
  const makeArm = (x) => {
    const ag = new THREE.Group(); ag.position.set(x, 1.36, 0);
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), shirt);
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.52, 12), shirt); limb.position.y = -0.26;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), skin); hand.position.y = -0.54;
    ag.add(sh, limb, hand); return ag;
  };
  const legL = makeLeg(-0.12), legR = makeLeg(0.12), armL = makeArm(-0.30), armR = makeArm(0.30);
  g.add(head, hair, eyeL, eyeR, neck, torso, legL, legR, armL, armR);
  g.userData = { legL, legR, armL, armR };
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
