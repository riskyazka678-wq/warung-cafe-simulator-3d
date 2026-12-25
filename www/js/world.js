function buildWorld(scene) {
  const mat = (c) => new THREE.MeshStandardMaterial({ color: c });
  const box = (w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    scene.add(m); return m;
  };

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat(0x5a7d4c));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  box(70, 0.06, 7, 0x2f333a, 0, 0.03, 5.5);
  for (let x = -28; x <= 28; x += 4) box(2, 0.08, 0.2, 0xeeeeee, x, 0.05, 5.5);
  for (let z = 2.6; z <= 8.4; z += 1.1) box(3.2, 0.08, 0.55, 0xffffff, -5.5, 0.05, z);

  box(70, 0.18, 4.2, 0xd8c8b4, 0, 0.09, -0.1);
  for (let x = -30; x <= 30; x += 1.2) {
    box(1.18, 0.22, 0.4, Math.floor(x / 1.2) % 2 === 0 ? 0x1a1a1a : 0xf5f5f5, x, 0.11, 1.9);
  }

  box(9, 4.2, 5.5, 0xf2dec2, 0, 2.1, -5.0);
  const awning = box(9.6, 0.25, 2.2, 0xb85d2b, 0, 3.6, -1.6);
  awning.rotation.x = 0.25;
  box(4.8, 1.6, 1.0, 0x8d5524, 0, 0.8, -2.0);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.0, 0.9), new THREE.MeshStandardMaterial({ color: 0xaad8e6, transparent: true, opacity: 0.45 }));
  glass.position.set(0, 1.8, -2.0); scene.add(glass);
  [-1.6, -0.8, 0, 0.8, 1.6].forEach((x, i) => box(0.45, 0.5, 0.45, [0xe74c3c, 0xf1c40f, 0x2ecc71, 0xe67e22, 0x9b59b6][i], x, 1.65, -2.0));
  for (let i = 0; i < 3; i++) {
    const gas = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.7, 10), mat(0x6ab04c));
    gas.position.set(3.8 + i * 0.65, 0.5, -1.8); gas.castShadow = true; scene.add(gas);
  }

  [-6.5, 6.8].forEach(x => {
    box(0.5, 1.8, 0.5, 0x5c3a21, x, 0.9, -2.5);
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4), mat(0x2d6a4f));
    leaf.position.set(x, 2.5, -2.5); leaf.castShadow = true; scene.add(leaf);
  });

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
