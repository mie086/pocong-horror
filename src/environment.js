import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const HOUSE_POSITIONS = [
  [-13, -15],
  [15, -20],
  [-20, 15],
  [20, 18],
];

export function isBlocked(x, z) {
  for (const [hx, hz] of HOUSE_POSITIONS) {
    if (Math.abs(x - hx) < 3.1 && Math.abs(z - hz) < 2.7) return true;
  }
  return Math.abs(x) > 43 || Math.abs(z) > 43;
}

export function createEnvironment(scene) {
  scene.add(new THREE.HemisphereLight(0x8a9c9b, 0x11150c, 0.38));

  const moonLight = new THREE.DirectionalLight(0x9caeae, 0.7);
  moonLight.position.set(-15, 30, -10);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024);
  scene.add(moonLight);

  // Visible Moon
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xe3e9dc })
  );
  moonMesh.position.set(-30, 38, -45);
  scene.add(moonMesh);

  // Ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    new THREE.MeshStandardMaterial({ color: 0x172019, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const loader = new GLTFLoader();

  // Procedural fallback for trees
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x101c15, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x14251a, roughness: 1 });
  const spawnProceduralTree = (x, z, s = 1) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.38 * s, 5 * s, 7), treeMat);
    trunk.position.y = 2.5 * s;
    trunk.castShadow = true;
    g.add(trunk);
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry((2.1 - i * 0.32) * s, 3.5 * s, 7), leafMat);
      leaf.position.y = (4 + i * 0.85) * s;
      leaf.castShadow = true;
      g.add(leaf);
    }
    g.position.set(x, 0, z);
    scene.add(g);
  };

  loader.load(
    './models/trees.glb',
    (gltf) => {
      for (let i = 0; i < 65; i++) {
        const x = (Math.random() - 0.5) * 90;
        const z = (Math.random() - 0.5) * 90;
        if (Math.abs(x) < 7 && Math.abs(z) < 8) continue;
        const clone = gltf.scene.clone();
        const s = 0.75 + Math.random() * 0.7;
        clone.scale.set(s, s, s);
        clone.position.set(x, 0, z);
        scene.add(clone);
      }
    },
    undefined,
    () => {
      for (let i = 0; i < 110; i++) {
        const x = (Math.random() - 0.5) * 90;
        const z = (Math.random() - 0.5) * 90;
        if (Math.abs(x) < 7 && Math.abs(z) < 8) continue;
        spawnProceduralTree(x, z, 0.7 + Math.random() * 0.8);
      }
    }
  );

  // Houses with GLB fallback
  const spawnProceduralHouse = (x, z) => {
    const g = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, 4), new THREE.MeshStandardMaterial({ color: 0x30291d }));
    wall.position.y = 1.6;
    wall.castShadow = true;
    g.add(wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 2.4, 4), new THREE.MeshStandardMaterial({ color: 0x191510 }));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 4.2;
    g.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.12), new THREE.MeshStandardMaterial({ color: 0x090b08 }));
    door.position.set(0, 1.1, 2.06);
    g.add(door);
    g.position.set(x, 0, z);
    scene.add(g);
  };

  loader.load(
    './models/kampung-house.glb',
    (gltf) => {
      HOUSE_POSITIONS.forEach(([x, z]) => {
        const clone = gltf.scene.clone();
        clone.position.set(x, 0, z);
        scene.add(clone);
      });
    },
    undefined,
    () => {
      HOUSE_POSITIONS.forEach(([x, z]) => spawnProceduralHouse(x, z));
    }
  );

  // Fog particles
  const fogCount = 800;
  const fogGeo = new THREE.BufferGeometry();
  const fogPos = new Float32Array(fogCount * 3);
  for (let i = 0; i < fogCount; i++) {
    fogPos[i * 3] = (Math.random() - 0.5) * 75;
    fogPos[i * 3 + 1] = Math.random() * 3;
    fogPos[i * 3 + 2] = (Math.random() - 0.5) * 75;
  }
  fogGeo.setAttribute('position', new THREE.BufferAttribute(fogPos, 3));
  const fogParticles = new THREE.Points(
    fogGeo,
    new THREE.PointsMaterial({ color: 0x879a91, size: 0.09, transparent: true, opacity: 0.27, depthWrite: false })
  );
  scene.add(fogParticles);

  // Sacred collectibles
  const collectibles = [];
  const itemPositions = [
    [-9, 0, -10],
    [12, 0, 9],
    [-18, 0, 24],
  ];
  itemPositions.forEach((p) => {
    const g = new THREE.Group();
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45),
      new THREE.MeshStandardMaterial({ color: 0xd8bd72, emissive: 0xb58b25, emissiveIntensity: 2 })
    );
    orb.position.y = 1.2;
    g.add(orb);
    const light = new THREE.PointLight(0xffc65a, 12, 6);
    light.position.y = 1.2;
    g.add(light);
    g.position.set(...p);
    scene.add(g);
    collectibles.push(g);
  });

  // Exit gate
  const gate = new THREE.Group();
  const gateMat = new THREE.MeshStandardMaterial({ color: 0x55422d });
  for (const x of [-2, 2]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4, 0.35), gateMat);
    post.position.set(x, 2, 0);
    gate.add(post);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 0.35), gateMat);
  bar.position.y = 4;
  gate.add(bar);
  const gateLight = new THREE.PointLight(0x882222, 6, 12);
  gateLight.position.set(0, 3.2, 0.6);
  gate.add(gateLight);
  gate.position.set(0, 0, -43);
  scene.add(gate);

  return { fogParticles, collectibles, gate, gateLight };
}
