
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

gsap.registerPlugin(ScrollTrigger);

// LOADER
window.addEventListener("load", () => {
  gsap.to("#loader", {
    opacity: 0,
    duration: 0.8,
    delay: 1,
    onComplete: () => {
      document.querySelector("#loader").classList.add("hidden");
    }
  });
});

// THREE.JS SCENE
const container = document.querySelector("#canvas-container");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x071b15, 0.035);

const camera = new THREE.PerspectiveCamera(
  38,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.set(0, 0, 11);

const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;

container.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const mainLight = new THREE.PointLight(0xffc5b5, 95, 30);
mainLight.position.set(3, 4, 6);
scene.add(mainLight);

const goldLight = new THREE.PointLight(0xc7a875, 65, 25);
goldLight.position.set(-4, -2, 3);
scene.add(goldLight);

const backLight = new THREE.PointLight(0x8dceaa, 75, 25);
backLight.position.set(0, 4, -5);
scene.add(backLight);

// FLOWER GROUP
const flower = new THREE.Group();
flower.position.set(2.4, 0.5, 0);
scene.add(flower);

// MATERIALS
const petalMaterials = [
  new THREE.MeshPhysicalMaterial({
    color: 0xe9a4ad,
    roughness: 0.42,
    metalness: 0.02,
    side: THREE.DoubleSide,
    clearcoat: 0.35
  }),
  new THREE.MeshPhysicalMaterial({
    color: 0xf4c0c1,
    roughness: 0.35,
    metalness: 0.02,
    side: THREE.DoubleSide,
    clearcoat: 0.4
  }),
  new THREE.MeshPhysicalMaterial({
    color: 0xc87991,
    roughness: 0.5,
    side: THREE.DoubleSide
  })
];

// CURVED PETAL GEOMETRY
function createPetal(length, width, bend) {
  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const indices = [];
  const uSegments = 18;
  const vSegments = 22;

  for (let i = 0; i <= uSegments; i++) {
    const u = i / uSegments;

    for (let j = 0; j <= vSegments; j++) {
      const v = j / vSegments;

      const shape = Math.pow(Math.sin(Math.PI * u), 0.75);
      const petalWidth = width * shape * (0.65 + v * 0.35);

      const x = (v - 0.5) * petalWidth;
      const y = u * length;
      const z = Math.sin(u * Math.PI) * bend + v * v * 0.15;

      positions.push(x, y, z);
    }
  }

  for (let i = 0; i < uSegments; i++) {
    for (let j = 0; j < vSegments; j++) {
      const a = i * (vSegments + 1) + j;
      const b = a + vSegments + 1;

      indices.push(a, b, a + 1);
      indices.push(b, b + 1, a + 1);
    }
  }

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

// PETAL LAYERS
const petalLayers = [];

function addPetalLayer(count, length, width, radius, tilt, materialIndex) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const petal = new THREE.Mesh(
      createPetal(length, width, 0.24),
      petalMaterials[materialIndex]
    );

    petal.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      0
    );

    petal.rotation.z = -angle + Math.PI / 2;
    petal.rotation.x = tilt;
    petal.scale.setScalar(0.92 + Math.random() * 0.16);

    flower.add(petal);
    petalLayers.push(petal);
  }
}

addPetalLayer(13, 3.0, 1.35, 0.08, -0.12, 0);
addPetalLayer(11, 2.35, 1.05, 0.05, -0.32, 1);
addPetalLayer(8, 1.6, 0.72, 0.03, -0.5, 2);

// FLOWER CENTRE
const centerGeometry = new THREE.SphereGeometry(0.48, 40, 40);
const centerMaterial = new THREE.MeshStandardMaterial({
  color: 0xd5a34e,
  roughness: 0.5,
  metalness: 0.45
});

const center = new THREE.Mesh(centerGeometry, centerMaterial);
center.position.z = 0.32;
flower.add(center);

// GOLDEN POLLEN
const pollenMaterial = new THREE.MeshStandardMaterial({
  color: 0xffd77b,
  metalness: 0.5,
  roughness: 0.3
});

for (let i = 0; i < 90; i++) {
  const pollen = new THREE.Mesh(
    new THREE.SphereGeometry(0.025 + Math.random() * 0.025, 8, 8),
    pollenMaterial
  );

  const angle = Math.random() * Math.PI * 2;
  const radius = Math.random() * 0.42;

  pollen.position.set(
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    0.65 + Math.random() * 0.08
  );

  flower.add(pollen);
}

// STEM
const stem = new THREE.Mesh(
  new THREE.CylinderGeometry(0.07, 0.11, 5, 16),
  new THREE.MeshStandardMaterial({
    color: 0x315e3b,
    roughness: 0.7
  })
);

stem.position.set(0, -3.1, -0.15);
flower.add(stem);

// LEAVES
function createLeaf(x, y, rotation) {
  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 16),
    new THREE.MeshStandardMaterial({
      color: 0x47794c,
      roughness: 0.65,
      side: THREE.DoubleSide
    })
  );

  leaf.scale.set(0.9, 0.25, 0.09);
  leaf.position.set(x, y, 0);
  leaf.rotation.z = rotation;
  flower.add(leaf);
}

createLeaf(-0.55, -2.2, 0.55);
createLeaf(0.55, -3.2, 2.7);

// FLOATING PETALS
const floatingPetals = [];

for (let i = 0; i < 28; i++) {
  const material = petalMaterials[i % 3];

  const petal = new THREE.Mesh(
    createPetal(0.45 + Math.random() * 0.4, 0.2, 0.08),
    material
  );

  petal.position.set(
    (Math.random() - 0.5) * 15,
    (Math.random() - 0.5) * 10,
    (Math.random() - 0.5) * 5
  );

  petal.rotation.z = Math.random() * Math.PI;
  petal.scale.setScalar(0.35 + Math.random() * 0.65);

  scene.add(petal);

  floatingPetals.push({
    mesh: petal,
    speed: 0.003 + Math.random() * 0.008,
    rotationSpeed: 0.002 + Math.random() * 0.008,
    offset: Math.random() * 10
  });
}

// MOUSE INTERACTION
let mouseX = 0;
let mouseY = 0;

window.addEventListener("pointermove", (event) => {
  mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
});

// GSAP HERO ANIMATION
gsap.from(".hero-content .eyebrow", {
  opacity: 0,
  y: 25,
  duration: 1,
  delay: 1.2
});

gsap.from(".hero h1", {
  opacity: 0,
  y: 70,
  duration: 1.4,
  delay: 1.35,
  ease: "power3.out"
});

gsap.from(".hero-description, .hero-actions", {
  opacity: 0,
  y: 25,
  duration: 1,
  delay: 1.7,
  stagger: 0.2
});

// SCROLL ANIMATIONS
gsap.utils.toArray(".reveal").forEach((element) => {
  gsap.to(element, {
    opacity: 1,
    y: 0,
    duration: 1.1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: element,
      start: "top 85%",
      toggleActions: "play none none reverse"
    }
  });
});

// FLOWER SCROLL TRANSFORMATION
gsap.to(flower.rotation, {
  y: Math.PI * 1.5,
  x: 0.25,
  ease: "none",
  scrollTrigger: {
    trigger: ".hero",
    start: "top top",
    end: "bottom top",
    scrub: 1.5
  }
});

gsap.to(flower.position, {
  x: 1.2,
  y: -0.5,
  ease: "none",
  scrollTrigger: {
    trigger: ".hero",
    start: "top top",
    end: "bottom top",
    scrub: 1.5
  }
});

// COLLECTION CARD REVEAL
gsap.from(".collection-card", {
  y: 80,
  opacity: 0,
  stagger: 0.2,
  duration: 1,
  ease: "power3.out",
  scrollTrigger: {
    trigger: ".collection-grid",
    start: "top 85%"
  }
});

// ANIMATION LOOP
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  flower.rotation.y += (mouseX * 0.16 - flower.rotation.y) * 0.025;
  flower.rotation.x += (-mouseY * 0.1 - flower.rotation.x) * 0.025;

  flower.position.y += Math.sin(elapsed * 0.8) * 0.0018;

  floatingPetals.forEach((item) => {
    item.mesh.position.y -= item.speed;
    item.mesh.rotation.z += item.rotationSpeed;

    item.mesh.position.x += Math.sin(elapsed + item.offset) * 0.003;

    if (item.mesh.position.y < -6) {
      item.mesh.position.y = 6;
      item.mesh.position.x = (Math.random() - 0.5) * 15;
    }
  });

  renderer.render(scene, camera);
}

animate();

// RESPONSIVE RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
