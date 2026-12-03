
import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./App.css";

gsap.registerPlugin(ScrollTrigger);

function App() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;

    // THREE.JS SCENE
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

    // LIGHTS
    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const light = new THREE.PointLight(0xffc5b5, 95, 30);
    light.position.set(3, 4, 6);
    scene.add(light);

    const goldLight = new THREE.PointLight(0xc7a875, 65, 25);
    goldLight.position.set(-4, -2, 3);
    scene.add(goldLight);

    // FLOWER
    const flower = new THREE.Group();
    flower.position.set(2.4, 0.5, 0);
    scene.add(flower);

    const materials = [
      new THREE.MeshPhysicalMaterial({
        color: 0xe9a4ad,
        roughness: 0.42,
        side: THREE.DoubleSide,
        clearcoat: 0.35
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xf4c0c1,
        roughness: 0.35,
        side: THREE.DoubleSide,
        clearcoat: 0.4
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xc87991,
        roughness: 0.5,
        side: THREE.DoubleSide
      })
    ];

    // CURVED PETAL
    function createPetal(length, width) {
      const geometry = new THREE.BufferGeometry();
      const positions = [];
      const indices = [];
      const rows = 18;
      const columns = 22;

      for (let i = 0; i <= rows; i++) {
        const u = i / rows;

        for (let j = 0; j <= columns; j++) {
          const v = j / columns;
          const shape = Math.pow(Math.sin(Math.PI * u), 0.75);
          const petalWidth = width * shape * (0.65 + v * 0.35);

          positions.push(
            (v - 0.5) * petalWidth,
            u * length,
            Math.sin(u * Math.PI) * 0.24 + v * v * 0.15
          );
        }
      }

      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < columns; j++) {
          const a = i * (columns + 1) + j;
          const b = a + columns + 1;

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
    function addLayer(count, length, width, materialIndex, tilt) {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;

        const petal = new THREE.Mesh(
          createPetal(length, width),
          materials[materialIndex]
        );

        petal.position.set(
          Math.cos(angle) * 0.08,
          Math.sin(angle) * 0.08,
          0
        );

        petal.rotation.z = -angle + Math.PI / 2;
        petal.rotation.x = tilt;
        petal.scale.setScalar(0.92 + Math.random() * 0.16);

        flower.add(petal);
      }
    }

    addLayer(13, 3, 1.35, 0, -0.12);
    addLayer(11, 2.35, 1.05, 1, -0.32);
    addLayer(8, 1.6, 0.72, 2, -0.5);

    // FLOWER CENTER
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 40, 40),
      new THREE.MeshStandardMaterial({
        color: 0xd5a34e,
        roughness: 0.5,
        metalness: 0.45
      })
    );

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
        new THREE.SphereGeometry(0.025, 8, 8),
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
      new THREE.MeshStandardMaterial({ color: 0x315e3b })
    );

    stem.position.set(0, -3.1, -0.15);
    flower.add(stem);

    // LEAVES
    function addLeaf(x, y, rotation) {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 16),
        new THREE.MeshStandardMaterial({
          color: 0x47794c,
          roughness: 0.65
        })
      );

      leaf.scale.set(0.9, 0.25, 0.09);
      leaf.position.set(x, y, 0);
      leaf.rotation.z = rotation;
      flower.add(leaf);
    }

    addLeaf(-0.55, -2.2, 0.55);
    addLeaf(0.55, -3.2, 2.7);

    // FLOATING PETALS
    const floatingPetals = [];

    for (let i = 0; i < 28; i++) {
      const petal = new THREE.Mesh(
        createPetal(0.45 + Math.random() * 0.4, 0.2),
        materials[i % 3]
      );

      petal.position.set(
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 5
      );

      petal.scale.setScalar(0.35 + Math.random() * 0.65);
      scene.add(petal);

      floatingPetals.push({
        mesh: petal,
        speed: 0.003 + Math.random() * 0.008,
        rotationSpeed: 0.002 + Math.random() * 0.008
      });
    }

    // MOUSE MOVEMENT
    let mouseX = 0;
    let mouseY = 0;

    const handleMouse = (event) => {
      mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener("pointermove", handleMouse);

    // GSAP ANIMATIONS
    const context = gsap.context(() => {
      gsap.from(".eyebrow", {
        opacity: 0,
        y: 25,
        duration: 1,
        delay: 0.5
      });

      gsap.from(".hero h1", {
        opacity: 0,
        y: 70,
        duration: 1.4,
        delay: 0.65,
        ease: "power3.out"
      });

      gsap.from(".hero-description, .hero-actions", {
        opacity: 0,
        y: 25,
        duration: 1,
        delay: 1,
        stagger: 0.2
      });

      gsap.utils.toArray(".reveal").forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: element,
              start: "top 85%"
            }
          }
        );
      });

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

    }, container);

    // ANIMATION LOOP
    const clock = new THREE.Clock();
    let animationId;

    function animate() {
      animationId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      flower.rotation.y += (mouseX * 0.16 - flower.rotation.y) * 0.025;
      flower.rotation.x += (-mouseY * 0.1 - flower.rotation.x) * 0.025;
      flower.position.y += Math.sin(elapsed * 0.8) * 0.0018;

      floatingPetals.forEach((item) => {
        item.mesh.position.y -= item.speed;
        item.mesh.rotation.z += item.rotationSpeed;
        item.mesh.position.x += Math.sin(elapsed) * 0.003;

        if (item.mesh.position.y < -6) {
          item.mesh.position.y = 6;
          item.mesh.position.x = (Math.random() - 0.5) * 15;
        }
      });

      renderer.render(scene, camera);
    }

    animate();

    // RESPONSIVE RESIZE
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener("resize", handleResize);

    // CLEANUP
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handleMouse);
      context.revert();

      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });

      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <>
      <header className="navbar">
        <a href="#home" className="logo">BLOOMORA<span>.</span></a>
        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">Our Story</a>
          <a href="#collections">Collections</a>
          <a href="#contact">Contact</a>
        </nav>
        <a href="#contact" className="nav-button">Let's Talk ↗</a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="canvas-container" ref={canvasRef}></div>
          <div className="hero-overlay"></div>

          <div className="hero-content">
            <p className="eyebrow">— THE ART OF FLORAL DESIGN</p>
            <h1>Nature,<br /><em>reimagined.</em></h1>
            <p className="hero-description">
              We transform nature's most beautiful moments into
              extraordinary floral experiences.
            </p>

            <div className="hero-actions">
              <a href="#collections" className="primary-button">
                Explore Collection ↗
              </a>
              <a href="#about" className="secondary-link">
                Discover our story
              </a>
            </div>
          </div>

          <div className="hero-index">01 / 04</div>
          <div className="hero-side-text">
            CRAFTED WITH NATURE · MADE WITH LOVE
          </div>
          <div className="scroll-indicator">— SCROLL TO EXPLORE</div>
        </section>

        <section className="about section" id="about">
          <div className="about-visual reveal">
            <div className="about-flower">✿</div>
            <div className="about-tag">
              A LITTLE MORE BEAUTY<br />IN EVERY MOMENT
            </div>
          </div>

          <div className="about-copy reveal">
            <p className="section-label">01 — OUR PHILOSOPHY</p>
            <h2>Beauty that<br />blooms <em>naturally.</em></h2>
            <p>
              At Bloomora, every flower tells a story. We bring together
              thoughtful design, natural elegance and artistic expression
              to create floral experiences worth remembering.
            </p>

            <div className="stats">
              <div className="stat"><strong>100%</strong><span>Fresh flowers</span></div>
              <div className="stat"><strong>500+</strong><span>Happy moments</span></div>
              <div className="stat"><strong>∞</strong><span>Creative ideas</span></div>
            </div>
          </div>
        </section>

        <section className="collections section" id="collections">
          <div className="collections-intro reveal">
            <p className="section-label">02 — OUR COLLECTIONS</p>
            <h2>Designed to <em>make you feel.</em></h2>
            <p>Thoughtfully arranged. Beautifully remembered.</p>
          </div>

          <div className="collection-grid">
            <article className="collection-card reveal">
              <div className="collection-image image-one"><span>01</span></div>
              <div className="collection-info">
                <div><h3>Everyday Blooms</h3><p>Little moments, beautifully made.</p></div>
                <span className="card-arrow">↗</span>
              </div>
            </article>

            <article className="collection-card reveal">
              <div className="collection-image image-two"><span>02</span></div>
              <div className="collection-info">
                <div><h3>Wedding Stories</h3><p>For the moments that last forever.</p></div>
                <span className="card-arrow">↗</span>
              </div>
            </article>

            <article className="collection-card reveal">
              <div className="collection-image image-three"><span>03</span></div>
              <div className="collection-info">
                <div><h3>Luxury Arrangements</h3><p>Nature with a touch of luxury.</p></div>
                <span className="card-arrow">↗</span>
              </div>
            </article>
          </div>
        </section>

        <section className="contact section" id="contact">
          <p className="section-label reveal">03 — LET'S CREATE SOMETHING BEAUTIFUL</p>
          <h2 className="reveal">Let's make<br /><em>something bloom.</em></h2>
          <a href="mailto:hello@bloomora.com" className="primary-button reveal">
            Start a conversation ↗
          </a>
        </section>
      </main>

      <footer>
        <a href="#home" className="logo">BLOOMORA<span>.</span></a>
        <p>© 2026 BLOOMORA. Crafted with nature.</p>
        <a href="#home">Back to top ↑</a>
      </footer>
    </>
  );
}

export default App;
