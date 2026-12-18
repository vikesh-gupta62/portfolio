import * as THREE from "three";

const canvas = document.querySelector("#hero-canvas");

if (canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.z = 7.3;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();
  scene.add(group);

  const orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.35, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0x9dbd62,
      roughness: 0.27,
      metalness: 0.58,
      clearcoat: 0.8,
      clearcoatRoughness: 0.22,
      wireframe: true,
      transparent: true,
      opacity: 0.88,
    }),
  );
  group.add(orb);

  const innerOrb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.17, 3),
    new THREE.MeshStandardMaterial({
      color: 0x43583a,
      roughness: 0.4,
      metalness: 0.45,
      flatShading: true,
      transparent: true,
      opacity: 0.22,
      wireframe: true,
    }),
  );
  group.add(innerOrb);

  const orbitMaterial = new THREE.MeshBasicMaterial({
    color: 0xc7f36b,
    transparent: true,
    opacity: 0.48,
  });
  const orbitOne = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.004, 8, 160), orbitMaterial);
  orbitOne.rotation.set(1.05, 0.38, -0.2);
  group.add(orbitOne);
  const orbitTwo = new THREE.Mesh(
    new THREE.TorusGeometry(1.62, 0.003, 8, 160),
    new THREE.MeshBasicMaterial({ color: 0xc7f36b, transparent: true, opacity: 0.26 }),
  );
  orbitTwo.rotation.set(0.35, 1.12, 0.75);
  group.add(orbitTwo);

  const particleCount = 520;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 7.2;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 7.2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({ color: 0xb9c7a2, size: 0.012, transparent: true, opacity: 0.58 }),
  );
  scene.add(particles);

  scene.add(new THREE.AmbientLight(0xffffff, 1.2));
  const keyLight = new THREE.PointLight(0xe5ffc2, 24, 15);
  keyLight.position.set(3, 3, 4);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x638d76, 15, 12);
  fillLight.position.set(-3, -2, 1);
  scene.add(fillLight);

  const pointer = { x: 0, y: 0 };
  const onPointerMove = (event) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.45;
    pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.35;
  };
  canvas.addEventListener("pointermove", onPointerMove);

  let hasCanvasSize = false;
  const resizeObserver = new ResizeObserver(() => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    hasCanvasSize = true;
  });
  resizeObserver.observe(canvas);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();
  let hasRendered = false;
  renderer.setAnimationLoop(() => {
    const elapsed = clock.getElapsedTime();
    if (!reducedMotion) {
      group.rotation.y += (pointer.x - group.rotation.y) * 0.025;
      group.rotation.x += (pointer.y - group.rotation.x) * 0.025;
      orb.rotation.y = elapsed * 0.08;
      innerOrb.rotation.y = -elapsed * 0.04;
      orbitOne.rotation.z = -0.2 + elapsed * 0.035;
      orbitTwo.rotation.x = 0.35 + Math.sin(elapsed * 0.2) * 0.08;
      particles.rotation.y = elapsed * 0.008;
    }
    renderer.render(scene, camera);
    if (!hasRendered && hasCanvasSize) {
      canvas.closest(".hero-art")?.classList.add("is-3d-ready");
      hasRendered = true;
    }
  });
}

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const themeToggle = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');

if (themeToggle) {
  const setTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("portfolio-theme", theme);
    themeToggle.setAttribute(
      "aria-label",
      theme === "light" ? "Switch to dark mode" : "Switch to light mode",
    );
    themeColor?.setAttribute("content", theme === "light" ? "#f5f6f1" : "#090b10");
  };

  setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
  });
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
  navigation?.classList.toggle("is-open", !isOpen);
});

navigation?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open menu");
    navigation.classList.remove("is-open");
  });
});

const revealTargets = document.querySelectorAll(
  ".hero-copy, .hero-art, .project-card, .skills-section, .education-section, .about-grid, .contact-section",
);
const revealMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");

if ("IntersectionObserver" in window && revealMotion.matches) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
  );

  revealTargets.forEach((target) => {
    target.classList.add("reveal-ready");
    revealObserver.observe(target);
  });
}

const projectDialog = document.querySelector(".project-dialog");
const projectDialogTitle = document.querySelector("#project-dialog-title");
const projectDialogPreview = document.querySelector(".project-dialog-preview");
const projectDialogDescription = document.querySelector(".project-dialog-description");

document.querySelectorAll(".project-view").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".project-card");
    const visual = card.querySelector(".project-visual").cloneNode(true);
    visual.setAttribute("aria-hidden", "true");
    visual.querySelector(".visual-corner")?.remove();
    projectDialogTitle.textContent = card.querySelector("h3").textContent;
    projectDialogDescription.textContent = card.querySelector(".project-meta p").textContent;
    projectDialogPreview.replaceChildren(visual);
    projectDialog.showModal();
  });
});
