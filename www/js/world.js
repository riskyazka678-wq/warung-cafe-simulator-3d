function buildWorld(scene) {
  const mat = (c, opts = {}) => new THREE.MeshStandardMaterial({ color: c, ...opts });
  const box = (w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    scene.add(m); return m;
  };

  // Tanah, Jalan Aspal, Zebra Cross & Trotoar
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat(0x5a7d4c));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  box(70, 0.06, 7, 0x2f333a, 0, 0.03, 5.5);
  for (let x = -28; x <= 28; x += 4) box(2, 0.08, 0.2, 0xeeeeee, x, 0.05, 5.5);
  for (let z = 2.6; z <= 8.4; z += 1.1) box(3.2, 0.08, 0.55, 0xffffff, -5.5, 0.05, z);

  box(70, 0.18, 4.4, 0xcab8a2, 0, 0.09, -0.2);
  for (let x = -30; x <= 30; x += 1.2) {
    box(1.18, 0.22, 0.4, Math.floor(x / 1.2) % 2 === 0 ? 0x1a1a1a : 0xf5f5f5, x, 0.11, 1.9);
  }

  // Bangunan Warung Cafe (Dinding kayu hangat & atap kanopi kopi)
  box(9.6, 4.4, 5.5, 0x4e342e, 0, 2.2, -5.2);
  box(9.8, 0.8, 0.3, 0x2b1d17, 0, 4.0, -2.35); // Papan nama atas cafe
  const awning = box(10.0, 0.22, 2.3, 0x8d4925, 0, 3.45, -1.5);
  awning.rotation.x = 0.22;

  // Lampu hias kafe menyala hangat
  for (let x = -4; x <= 4; x += 1.6) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mat(0xffe082, { emissive: 0xffb300 }));
    bulb.position.set(x, 3.15, -0.6); scene.add(bulb);
  }

  // Barista Counter, Mesin Espresso & Etalase Pastry
  box(5.4, 1.2, 1.1, 0x6d4c41, -0.8, 0.6, -2.1);
  box(0.9, 0.7, 0.6, 0x37474f, -2.2, 1.55, -2.1); // Mesin Espresso
  box(0.5, 0.4, 0.4, 0xb0bec5, -1.1, 1.4, -2.1);  // Grinder Kopi
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 0.85), mat(0xcceeff, { transparent: true, opacity: 0.4 }));
  glass.position.set(0.5, 1.6, -2.1); scene.add(glass);
  box(0.45, 0.22, 0.35, 0xd4a373, 0.1, 1.35, -2.1); // Roti Bakar
  box(0.45, 0.22, 0.35, 0xe67e22, 0.9, 1.35, -2.1); // Croissant

  // Area Nongkrong Outdoor (2 Meja Bundar + Kursi + Payung Cafe)
  [3.6, 6.2].forEach(tx => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 8), mat(0x3e2723));
    pole.position.set(tx, 1.35, -1.4); scene.add(pole);
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 12), mat(0xa1887f));
    tbl.position.set(tx, 0.9, -1.4); tbl.castShadow = true; scene.add(tbl);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.55, 8), mat(0xd87a38));
    umb.position.set(tx, 2.75, -1.4); umb.castShadow = true; scene.add(umb);
    // Kursi kiri & kanan meja
    box(0.45, 0.5, 0.45, 0x5d4037, tx - 0.9, 0.25, -1.4);
    box(0.45, 0.5, 0.45, 0x5d4037, tx + 0.9, 0.25, -1.4);
  });

  // Tanaman Hias Pot Samping Cafe
  [-6.2, 8.2].forEach(x => {
    box(0.8, 0.7, 0.8, 0x8d5524, x, 0.35, -2.2);
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95), mat(0x2d6a4f));
    leaf.position.set(x, 1.3, -2.2); leaf.castShadow = true; scene.add(leaf);
  });

  // Motor lewat di jalan
  const moto = new THREE.Group();
  const mBody = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 0.6), mat(0xc0392b)); mBody.position.y = 0.6;
  const mRider = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.6), mat(0x2c3e50)); mRider.position.set(0.1, 1.3, 0);
  const mHelm = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), mat(0x111111)); mHelm.position.set(0.1, 2.0, 0);
  moto.add(mBody, mRider, mHelm);
  moto.position.set(26, 0, 4.2);
  scene.add(moto);

  return { moto };
}

function createHuman(shirtColor, pantsColor) {
  const g = new THREE.Group();
  const m = (c) => new THREE.MeshStandardMaterial({ color: c });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), m(0xffdbac)); head.position.y = 1.65;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2), m(0x222222)); hair.position.y = 1.72;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.75, 0.38), m(shirtColor)); torso.position.y = 1.05;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.26), m(pantsColor)); legL.position.set(-0.17, 0.34, 0);
  const legR = legL.clone(); legR.position.x = 0.17;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 0.22), m(shirtColor)); armL.position.set(-0.44, 1.05, 0);
  const armR = armL.clone(); armR.position.x = 0.44;
  g.add(head, hair, torso, legL, legR, armL, armR);
  g.userData = { legL, legR, armL, armR };
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
