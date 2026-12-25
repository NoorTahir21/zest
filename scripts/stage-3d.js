/**
 * ZEST — Sparkling Drinks | Shared WebGL Studio Stage & Scroll Choreography
 * Uses a single WebGLRenderer with scissor-rendered views synced to DOM containers,
 * PMREM studio softbox lighting, GSAP ScrollTrigger, and Lenis smooth scroll.
 */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { FLAVOUR_CONFIG } from "./can-textures.js";
import {
  createBubbleField,
  createLiquidRibbon,
  createZestCan,
} from "./can-model.js";

gsap.registerPlugin(ScrollTrigger);

export function initZest3DExperience({
  onFizzStepChange,
  onFlavourSelect,
} = {}) {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const isMobile = window.innerWidth < 768;

  // Check WebGL availability
  const testCanvas = document.createElement("canvas");
  const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
  if (!gl) {
    return null;
  }

  document.documentElement.classList.add("has-webgl");

  // Shared single WebGLRenderer
  const canvas = document.createElement("canvas");
  canvas.id = "zest-webgl-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setScissorTest(true);

  // Custom Commercial Beverage Studio Softbox Environment (vertical specular streaks + dark negative fill)
  function createCommercialStudioEnv() {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x090b12);

    const addPanel = (w, h, color, intensity, pos, rotY = 0) => {
      const geo = new THREE.PlaneGeometry(w, h);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.rotation.y = rotY;
      envScene.add(mesh);
    };

    // Tall vertical softbox key strips (creates authentic brushed-aluminium vertical streaks)
    addPanel(2.4, 14, "#ffffff", 3.4, [-6.5, 0, 5], Math.PI * 0.25);
    addPanel(1.2, 14, "#f7f9ff", 4.0, [5.5, 0, 5.5], -Math.PI * 0.25);
    addPanel(1.8, 12, "#ff8e53", 2.2, [-7.5, 1, -4], Math.PI * 0.7);
    addPanel(1.5, 12, "#b9f36b", 1.9, [7.5, -1, -4], -Math.PI * 0.7);
    addPanel(12, 6, "#ffffff", 1.6, [0, 8.5, 0], 0);
    envScene.children[envScene.children.length - 1].rotation.x = Math.PI * 0.5;

    return envScene;
  }

  let pmrem = new THREE.PMREMGenerator(renderer);
  const studioEnvScene = createCommercialStudioEnv();
  let envTex = pmrem.fromScene(studioEnvScene, 0.025).texture;
  pmrem.dispose();

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    const nextPmrem = new THREE.PMREMGenerator(renderer);
    envTex = nextPmrem.fromScene(studioEnvScene, 0.025).texture;
    nextPmrem.dispose();
    views.forEach((v) => {
      v.scene.environment = envTex;
      v.scene.traverse((obj) => {
        if (obj.material) {
          const mats = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          mats.forEach((m) => {
            if (m.map) m.map.needsUpdate = true;
            if (m.roughnessMap) m.roughnessMap.needsUpdate = true;
            if (m.metalnessMap) m.metalnessMap.needsUpdate = true;
            if (m.bumpMap) m.bumpMap.needsUpdate = true;
            m.needsUpdate = true;
          });
        }
      });
    });
  });

  // Lenis Smooth Scroll (disabled if reduced motion)
  let lenis = null;
  if (!prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // Cursor state for subtle desktop parallax
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  if (!isMobile && !prefersReducedMotion) {
    window.addEventListener(
      "pointermove",
      (e) => {
        pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
      },
      { passive: true },
    );
  }

  const views = [];

  function addStudioLights(scene, accentHex = "#FF7438", limeHex = "#B9F36B") {
    const key = new THREE.DirectionalLight(0xffffff, 2.8);
    key.position.set(3.5, 4.5, 5);
    scene.add(key);

    const rimWarm = new THREE.DirectionalLight(new THREE.Color(accentHex), 3.6);
    rimWarm.position.set(-4, 2, -2.5);
    scene.add(rimWarm);

    const rimLime = new THREE.DirectionalLight(new THREE.Color(limeHex), 2.4);
    rimLime.position.set(4.2, -1.5, -2);
    scene.add(rimLime);

    const fill = new THREE.AmbientLight(0xfff5e8, 0.72);
    scene.add(fill);

    return { key, rimWarm, rimLime };
  }

  // -------------------------------------------------------------------------
  // 1. HERO -> STATEMENT TRAVELLING CAN VIEW
  //    (Hover-responsive 3D can + Real water splash + Scroll travel to #statement)
  // -------------------------------------------------------------------------
  const heroEl = document.querySelector('[data-three-view="hero"]');
  const statementTargetEl = document.getElementById("statement-can-target");
  const heroHotspot = document.getElementById("hero-can-hotspot");
  const heroSplashImg = document.getElementById("hero-splash-img");
  const heroBaseSplashImg = document.getElementById("hero-base-splash-img");
  const statementPhoto = document.getElementById("statement-photo");

  let heroState = null;
  if (heroEl) {
    const scene = new THREE.Scene();
    scene.environment = envTex;
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
    camera.position.set(0, 0.04, 6.0);
    camera.lookAt(0, 0.02, 0);

    const lights = addStudioLights(scene, "#FF7438", "#B9F36B");

    const can = createZestCan("sunburst", {
      dropletCount: isMobile ? 90 : 220,
    });

    scene.add(can);

    heroState = {
      can,
      camera,
      lights,
      travelProgress: 0,
      hoverActive: false,
      hoverX: 0,
      hoverY: 0,
      hoverSpin: 0,
      currentScale: 1,
    };

    // Hover & keyboard focus interaction strictly on the can (not the entire hero scene)
    if (heroHotspot && !isMobile) {
      heroHotspot.addEventListener("pointerenter", () => {
        heroState.hoverActive = true;
      });
      heroHotspot.addEventListener("focus", () => {
        heroState.hoverActive = true;
      });
      heroHotspot.addEventListener("pointermove", (e) => {
        const r = heroHotspot.getBoundingClientRect();
        heroState.hoverX = ((e.clientX - r.left) / r.width) * 2 - 1;
        heroState.hoverY = -(((e.clientY - r.top) / r.height) * 2 - 1);
      });
      heroHotspot.addEventListener("pointerleave", () => {
        heroState.hoverActive = false;
        heroState.hoverX = 0;
        heroState.hoverY = 0;
      });
      heroHotspot.addEventListener("blur", () => {
        heroState.hoverActive = false;
      });
    }

    if (!prefersReducedMotion) {
      // Initial camera approach (full unclipped hero product with generous top & bottom headroom)
      gsap.to(camera.position, {
        z: 5.55,
        duration: 1.8,
        ease: "power3.out",
      });
      gsap.from(can.rotation, {
        y: -Math.PI * 0.5,
        duration: 1.6,
        ease: "power3.out",
      });

      // Scroll-driven travel of the SAME 3D can from #hero into #statement
      if (statementTargetEl) {
        gsap.to(heroState, {
          travelProgress: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            endTrigger: "#statement",
            end: "center center",
            scrub: 0.9,
          },
        });
      }

      // Water splash expands & fades out as user scrolls away from Hero
      [heroSplashImg, heroBaseSplashImg].forEach((img) => {
        if (!img) return;
        gsap.to(img, {
          scale: 1.24,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            end: "bottom 35%",
            scrub: true,
          },
        });
      });

      // Subtle parallax on Brand Statement macro droplets photo
      if (statementPhoto) {
        gsap.to(statementPhoto, {
          yPercent: -10,
          ease: "none",
          scrollTrigger: {
            trigger: "#statement",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }

    views.push({
      el: heroEl,
      getRect: () => {
        const r1 = heroEl.getBoundingClientRect();
        if (!statementTargetEl || heroState.travelProgress <= 0.001) {
          return r1;
        }
        const r2 = statementTargetEl.getBoundingClientRect();
        const t = heroState.travelProgress;
        const left = THREE.MathUtils.lerp(r1.left, r2.left, t);
        const top = THREE.MathUtils.lerp(r1.top, r2.top, t);
        const width = THREE.MathUtils.lerp(r1.width, r2.width, t);
        const height = THREE.MathUtils.lerp(r1.height, r2.height, t);
        return {
          left,
          top,
          width,
          height,
          right: left + width,
          bottom: top + height,
        };
      },
      scene,
      camera,
      update: (elapsed) => {
        if (!prefersReducedMotion) {
          // Smooth hover spin, tilt, scale, and lighting response on the can only
          const targetSpin = heroState.hoverActive ? 0.65 : 0;
          heroState.hoverSpin += (targetSpin - heroState.hoverSpin) * 0.08;

          const targetScale = heroState.hoverActive
            ? 1.08
            : THREE.MathUtils.lerp(1.0, 0.88, heroState.travelProgress);
          heroState.currentScale +=
            (targetScale - heroState.currentScale) * 0.08;
          can.scale.setScalar(heroState.currentScale);

          const targetRimWarm = heroState.hoverActive ? 5.2 : 3.4;
          const targetRimLime = heroState.hoverActive ? 3.5 : 2.1;
          lights.rimWarm.intensity +=
            (targetRimWarm - lights.rimWarm.intensity) * 0.08;
          lights.rimLime.intensity +=
            (targetRimLime - lights.rimLime.intensity) * 0.08;

          can.position.y = Math.sin(elapsed * 1.15) * 0.045;
          can.rotation.y =
            (1 - heroState.travelProgress) * (elapsed * 0.14) +
            heroState.travelProgress * Math.PI * 2.0 +
            heroState.hoverSpin +
            heroState.hoverX * 0.42;
          can.rotation.x = heroState.hoverY * 0.2 - 0.04;
          can.rotation.z =
            -0.05 * (1 - heroState.travelProgress) + heroState.hoverX * -0.06;
        }
      },
    });
  }

  // -------------------------------------------------------------------------
  // 3. FLAVOUR UNIVERSE VIEWS (4 distinct interactive cans)
  // -------------------------------------------------------------------------
  Object.keys(FLAVOUR_CONFIG).forEach((flavourId, idx) => {
    const el = document.querySelector(
      `[data-three-view="flavour-${flavourId}"]`,
    );
    if (!el) return;

    const cfg = FLAVOUR_CONFIG[flavourId];
    const scene = new THREE.Scene();
    scene.environment = envTex;
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    camera.position.set(0, 0, 5.25);

    addStudioLights(scene, cfg.color, cfg.accent);
    const can = createZestCan(flavourId, { dropletCount: isMobile ? 40 : 75 });
    scene.add(can);

    let hoverSpin = 0;
    const card = el.closest(".flavour-card");
    if (card) {
      card.addEventListener("mouseenter", () => {
        hoverSpin = 1;
        if (onFlavourSelect) onFlavourSelect(flavourId, false);
      });
      card.addEventListener("mouseleave", () => {
        hoverSpin = 0;
      });
    }

    views.push({
      el,
      scene,
      camera,
      update: (elapsed) => {
        if (!prefersReducedMotion) {
          const targetScale = hoverSpin ? 1.07 : 1.0;
          can.scale.lerp(
            new THREE.Vector3(targetScale, targetScale, targetScale),
            0.08,
          );
          can.rotation.y =
            Math.sin(elapsed * 0.7 + idx) * 0.28 +
            (hoverSpin ? Math.sin(elapsed * 2.2) * 0.45 : 0);
          can.position.y = Math.sin(elapsed * 1.1 + idx * 1.3) * 0.05;
        }
      },
    });
  });

  // -------------------------------------------------------------------------
  // 4. THE FIZZ — Pinned 7-Beat ScrollTrigger Sequence
  // -------------------------------------------------------------------------
  const fizzEl = document.querySelector('[data-three-view="fizz"]');
  const fizzSplashImg = document.getElementById("fizz-splash-img");
  let fizzController = null;
  if (fizzEl) {
    const scene = new THREE.Scene();
    scene.environment = envTex;
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 25);
    camera.position.set(0, 0.1, 4.9);

    addStudioLights(scene, "#FF7438", "#B9F36B");

    const can = createZestCan("sunburst", {
      dropletCount: isMobile ? 60 : 120,
    });
    const burstRibbon = createLiquidRibbon("sunburst", "burst");
    burstRibbon.scale.setScalar(0.001);
    const bubbles = createBubbleField(isMobile ? 32 : 70);

    scene.add(can);
    scene.add(burstRibbon);
    scene.add(bubbles);

    const fizzAnim = {
      progress: 0,
      burstBoost: 0,
    };

    const applyFizzProgress = (p) => {
      // Beat 1: Can enters prominently (0.00 - 0.16)
      const enterT = Math.min(1, p / 0.16);
      can.position.y = THREE.MathUtils.lerp(-0.35, 0.0, enterT);

      // Beat 2: Can rotates slowly (0.12 - 0.42)
      const rotT = THREE.MathUtils.clamp((p - 0.12) / 0.3, 0, 1);
      can.rotation.y = rotT * Math.PI * 0.85;

      // Beat 3: Camera moves closer & elevates to look down onto the top lid (0.28 - 0.56)
      const zoomT = THREE.MathUtils.clamp((p - 0.28) / 0.28, 0, 1);
      camera.position.z = THREE.MathUtils.lerp(5.2, 3.45, zoomT);
      camera.position.y = THREE.MathUtils.lerp(0.1, 1.85, zoomT);
      camera.lookAt(0, THREE.MathUtils.lerp(0, 0.88, zoomT), 0);

      // Beat 4: Pull tab opens clearly (0.46 - 0.68)
      const tabT = THREE.MathUtils.clamp((p - 0.46) / 0.22, 0, 1);
      can.userData.tabGroup.rotation.x = -tabT * 0.85;

      // Beat 5 & 6: Real water splash burst + 3D liquid & bubbles expand (0.58 - 0.88)
      const burstT = THREE.MathUtils.clamp((p - 0.58) / 0.3, 0, 1);
      burstRibbon.scale.setScalar(Math.max(0.001, burstT));
      fizzAnim.burstBoost = burstT;
      if (fizzSplashImg) {
        fizzSplashImg.style.opacity = String(0.08 + burstT * 0.78);
        fizzSplashImg.style.transform = `scale(${0.85 + burstT * 0.35})`;
      }

      // Beat 7: Transition settle (0.85 - 1.0)
      const exitT = THREE.MathUtils.clamp((p - 0.85) / 0.15, 0, 1);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, 4.9, exitT);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.25, exitT);

      if (onFizzStepChange) {
        const stepIndex = Math.min(5, Math.floor(p * 5.99));
        onFizzStepChange(stepIndex);
      }
    };

    let fizzTimeline = null;
    if (!prefersReducedMotion) {
      fizzTimeline = gsap.to(fizzAnim, {
        progress: 1,
        ease: "none",
        onUpdate: () => applyFizzProgress(fizzAnim.progress),
        scrollTrigger: {
          trigger: "#the-fizz",
          start: "top top",
          end: isMobile ? "+=650" : "+=950",
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
        },
      });
    }

    fizzController = {
      jumpToStep(stepIdx) {
        const targetP = (stepIdx + 0.5) / 6;
        if (fizzTimeline && fizzTimeline.scrollTrigger) {
          const st = fizzTimeline.scrollTrigger;
          const scrollTarget = st.start + (st.end - st.start) * targetP;
          if (lenis) {
            lenis.scrollTo(scrollTarget, { immediate: false });
          } else {
            window.scrollTo({ top: scrollTarget, behavior: "smooth" });
          }
        } else {
          gsap.to(fizzAnim, {
            progress: targetP,
            duration: 0.65,
            ease: "power2.out",
            onUpdate: () => applyFizzProgress(fizzAnim.progress),
          });
        }
      },
    };

    views.push({
      el: fizzEl,
      scene,
      camera,
      update: (elapsed) => {
        if (!prefersReducedMotion) {
          bubbles.userData.update(elapsed, fizzAnim.burstBoost);
          burstRibbon.rotation.y = elapsed * 0.25;
        }
      },
    });
  }

  // -------------------------------------------------------------------------
  // 5. COLOUR & CHARACTER (Interactive flavour switcher)
  // -------------------------------------------------------------------------
  const ingredientsEl = document.querySelector(
    '[data-three-view="ingredients"]',
  );
  let ingredientsController = null;
  if (ingredientsEl) {
    const scene = new THREE.Scene();
    scene.environment = envTex;
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    camera.position.set(0, 0, 5.85);

    const lights = addStudioLights(scene, "#FF7438", "#B9F36B");
    const can = createZestCan("sunburst", { dropletCount: isMobile ? 50 : 95 });
    scene.add(can);

    let spinOffset = 0;

    ingredientsController = {
      setFlavour(flavourId) {
        const cfg = FLAVOUR_CONFIG[flavourId] || FLAVOUR_CONFIG.sunburst;
        can.userData.setFlavour(flavourId);
        lights.rimWarm.color.set(cfg.color);
        lights.rimLime.color.set(cfg.accent);
        if (!prefersReducedMotion) {
          gsap.to(
            { val: spinOffset },
            {
              val: spinOffset + Math.PI * 2,
              duration: 0.9,
              ease: "power3.out",
              onUpdate() {
                spinOffset = this.targets()[0].val;
              },
            },
          );
        }
      },
    };

    views.push({
      el: ingredientsEl,
      scene,
      camera,
      update: (elapsed) => {
        if (!prefersReducedMotion) {
          can.rotation.y = elapsed * 0.3 + spinOffset + pointer.x * 0.2;
          can.position.y = Math.sin(elapsed * 1.1) * 0.06;
        }
      },
    });
  }

  // -------------------------------------------------------------------------
  // 6. THE COLLECTION (4 cans together on reflective studio floor)
  // -------------------------------------------------------------------------
  const collectionEl = document.querySelector('[data-three-view="collection"]');
  if (collectionEl) {
    const scene = new THREE.Scene();
    scene.environment = envTex;
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 0.35, isMobile ? 8.2 : 6.4);
    camera.lookAt(0, -0.05, 0);

    addStudioLights(scene, "#FF7438", "#B9F36B");

    const ids = ["sunburst", "berry-blast", "citrus-kick", "berry-pop"];
    const cans = [];
    const spacing = isMobile ? 1.15 : 1.48;

    ids.forEach((id, i) => {
      const can = createZestCan(id, { dropletCount: isMobile ? 25 : 55 });
      const x = (i - 1.5) * spacing;
      can.position.set(x, -0.1, 0);
      can.rotation.y = (i - 1.5) * -0.14;
      scene.add(can);
      cans.push({ can, baseX: x, idx: i });
    });

    // Soft radial-faded reflective studio disc (no hard rectangle edges)
    const floorCanvas = document.createElement("canvas");
    floorCanvas.width = 512;
    floorCanvas.height = 512;
    const fCtx = floorCanvas.getContext("2d");
    const fGrad = fCtx.createRadialGradient(256, 256, 40, 256, 256, 250);
    fGrad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
    fGrad.addColorStop(0.65, "rgba(255, 255, 255, 0.35)");
    fGrad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
    fCtx.fillStyle = fGrad;
    fCtx.fillRect(0, 0, 512, 512);
    const floorAlpha = new THREE.CanvasTexture(floorCanvas);

    const floorGeo = new THREE.CircleGeometry(3.6, 64);
    const floorMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0d16,
      metalness: 0.65,
      roughness: 0.32,
      clearcoat: 0.5,
      transparent: true,
      opacity: 0.72,
      alphaMap: floorAlpha,
      envMapIntensity: 0.28,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.36;
    scene.add(floor);

    if (!prefersReducedMotion) {
      gsap.from(
        cans.map((c) => c.can.position),
        {
          y: -1.4,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "#collection",
            start: "top 72%",
            once: true,
          },
        },
      );
    }

    views.push({
      el: collectionEl,
      scene,
      camera,
      update: (elapsed) => {
        if (!prefersReducedMotion) {
          cans.forEach(({ can, idx }) => {
            can.rotation.y =
              (idx - 1.5) * -0.14 +
              Math.sin(elapsed * 0.6 + idx * 0.9) * 0.18 +
              pointer.x * 0.12;
          });
        }
      },
    });
  }

  // -------------------------------------------------------------------------
  // Render Loop (Single Shared WebGLRenderer with Scissor Viewporting)
  // -------------------------------------------------------------------------
  function onResize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    ScrollTrigger.refresh();
  }
  window.addEventListener("resize", onResize, { passive: true });

  const startTime = performance.now();
  let rafId = null;

  function renderFrame(now = performance.now()) {
    rafId = requestAnimationFrame(renderFrame);
    const elapsed = (now - startTime) * 0.001;

    pointer.x += (pointer.targetX - pointer.x) * 0.06;
    pointer.y += (pointer.targetY - pointer.y) * 0.06;

    const canvasHeight = window.innerHeight;
    const canvasWidth = window.innerWidth;

    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);

    for (let i = 0; i < views.length; i++) {
      const view = views[i];
      const rect = view.getRect
        ? view.getRect()
        : view.el.getBoundingClientRect();

      // Skip offscreen views for performance
      if (
        rect.bottom < 0 ||
        rect.top > canvasHeight ||
        rect.right < 0 ||
        rect.left > canvasWidth ||
        rect.width <= 0 ||
        rect.height <= 0
      ) {
        continue;
      }

      view.update(elapsed);

      const width = rect.width;
      const height = rect.height;
      const left = rect.left;
      const bottom = canvasHeight - rect.bottom;

      view.camera.aspect = width / height;
      view.camera.updateProjectionMatrix();

      renderer.setViewport(left, bottom, width, height);
      renderer.setScissor(left, bottom, width, height);
      renderer.render(view.scene, view.camera);
    }
  }

  renderFrame();

  return {
    fizzController,
    ingredientsController,
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    },
  };
}
